import { addMinutes } from "date-fns";
import { NextResponse, type NextRequest } from "next/server";
import { isAdminEmail } from "@/config/admins";
import {
  createOtpChallengeToken,
  createSessionToken,
  otpChallengeCookieName,
  otpChallengeCookieOptions,
  readOtpChallengeToken,
  sessionCookieName,
  sessionCookieOptions,
  verifyOtpHash,
} from "@/lib/auth";
import { canUseDevOtpStore, deleteDevOtp, findDevOtp, updateDevOtpAttempts } from "@/lib/auth/dev-otp-store";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { verifyOtpSchema } from "@/lib/validations/auth";

export async function POST(request: NextRequest) {
  const body = verifyOtpSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: body.error.issues[0]?.message ?? "Некорректный код" }, { status: 400 });
  }

  if (!env.DATABASE_URL) {
    const cookieChallenge = request.cookies.get(otpChallengeCookieName)?.value;
    const parsedChallenge = cookieChallenge ? await readOtpChallengeToken(cookieChallenge) : null;
    const devOtp = canUseDevOtpStore() ? findDevOtp(body.data.email) : null;
    const otp = parsedChallenge?.email === body.data.email ? parsedChallenge : devOtp;
    if (!otp) {
      return NextResponse.json({ error: "Код не найден. Запросите новый." }, { status: 404 });
    }

    const blockedUntil = otp.blockedUntil ? new Date(otp.blockedUntil) : null;
    if (blockedUntil && blockedUntil > new Date()) {
      return NextResponse.json({ error: "Слишком много попыток. Попробуйте через 15 минут." }, { status: 423 });
    }

    if (new Date(otp.expiresAt) < new Date()) {
      return NextResponse.json({ error: "Код истек. Запросите новый." }, { status: 410 });
    }

    const valid = await verifyOtpHash(body.data.code, otp.codeHash);
    if (!valid) {
      const attempts = otp.attempts + 1;
      const nextBlockedUntil = attempts >= 5 ? addMinutes(new Date(), 15) : null;
      if (canUseDevOtpStore()) {
        updateDevOtpAttempts(body.data.email, attempts, nextBlockedUntil);
      }
      const response = NextResponse.json({ error: attempts >= 5 ? "Вход временно заблокирован." : "Неверный код" }, { status: 401 });
      const challengeToken = await createOtpChallengeToken({
        email: otp.email,
        codeHash: otp.codeHash,
        expiresAt: otp.expiresAt instanceof Date ? otp.expiresAt.toISOString() : otp.expiresAt,
        attempts,
        blockedUntil: nextBlockedUntil ? nextBlockedUntil.toISOString() : null,
        lastSentAt: otp.lastSentAt instanceof Date ? otp.lastSentAt.toISOString() : otp.lastSentAt,
        universitySlug: otp.universitySlug,
      });
      response.cookies.set(otpChallengeCookieName, challengeToken, otpChallengeCookieOptions());
      return response;
    }

    const shouldBeAdmin = isAdminEmail(body.data.email);
    if (canUseDevOtpStore()) {
      deleteDevOtp(body.data.email);
    }

    const token = await createSessionToken({
      userId: `dev-${body.data.email}`,
      email: body.data.email,
      role: shouldBeAdmin ? "ADMIN" : "STUDENT",
      universitySlug: otp.universitySlug,
      isOnboarded: shouldBeAdmin,
    });

    const response = NextResponse.json({ ok: true, next: shouldBeAdmin ? "/admin" : "/onboarding" });
    response.cookies.set(sessionCookieName, token, sessionCookieOptions());
    response.cookies.delete(otpChallengeCookieName);
    return response;
  }

  const otp = await prisma.otpCode.findUnique({ where: { email: body.data.email } });
  if (!otp) {
    return NextResponse.json({ error: "Код не найден. Запросите новый." }, { status: 404 });
  }

  if (otp.blockedUntil && otp.blockedUntil > new Date()) {
    return NextResponse.json({ error: "Слишком много попыток. Попробуйте через 15 минут." }, { status: 423 });
  }

  if (otp.expiresAt < new Date()) {
    return NextResponse.json({ error: "Код истек. Запросите новый." }, { status: 410 });
  }

  const valid = await verifyOtpHash(body.data.code, otp.codeHash);
  if (!valid) {
    const attempts = otp.attempts + 1;
    await prisma.otpCode.update({
      where: { email: body.data.email },
      data: {
        attempts,
        blockedUntil: attempts >= 5 ? addMinutes(new Date(), 15) : null,
      },
    });
    return NextResponse.json({ error: attempts >= 5 ? "Вход временно заблокирован." : "Неверный код" }, { status: 401 });
  }

  const shouldBeAdmin = isAdminEmail(body.data.email);
  const user = await prisma.user.upsert({
    where: { email: body.data.email },
    update: shouldBeAdmin ? { role: "ADMIN", universitySlug: otp.universitySlug, isOnboarded: true } : {},
    create: {
      email: body.data.email,
      universitySlug: otp.universitySlug,
      role: shouldBeAdmin ? "ADMIN" : "STUDENT",
      isOnboarded: shouldBeAdmin,
    },
  });

  await prisma.otpCode.delete({ where: { email: body.data.email } });

  const token = await createSessionToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    universitySlug: user.universitySlug,
    isOnboarded: user.isOnboarded,
  });

  const response = NextResponse.json({ ok: true, next: user.role === "ADMIN" ? "/admin" : user.isOnboarded ? "/dashboard" : "/onboarding" });
  response.cookies.set(sessionCookieName, token, sessionCookieOptions());
  return response;
}
