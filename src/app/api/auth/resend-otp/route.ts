import { addMinutes, differenceInSeconds } from "date-fns";
import { NextResponse, type NextRequest } from "next/server";
import { isAdminEmail } from "@/config/admins";
import { getUniversityByEmail } from "@/config/universities";
import {
  createOtpChallengeToken,
  generateOtpCode,
  hashOtp,
  otpChallengeCookieName,
  otpChallengeCookieOptions,
  readOtpChallengeToken,
} from "@/lib/auth";
import { canUseDevOtpStore, findDevOtp, upsertDevOtp } from "@/lib/auth/dev-otp-store";
import { sendOtpEmail } from "@/lib/email/send";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendOtpSchema } from "@/lib/validations/auth";

export async function POST(request: NextRequest) {
  const body = sendOtpSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: body.error.issues[0]?.message ?? "Некорректный email" }, { status: 400 });
  }

  const adminEmail = isAdminEmail(body.data.email);
  const university = getUniversityByEmail(body.data.email);
  if (!university && !adminEmail) {
    return NextResponse.json({ error: "Доступ только для студентов и сотрудников SDU" }, { status: 403 });
  }

  const cookieChallenge = request.cookies.get(otpChallengeCookieName)?.value;
  const parsedChallenge = cookieChallenge ? await readOtpChallengeToken(cookieChallenge) : null;
  const existing = env.DATABASE_URL
    ? await prisma.otpCode.findUnique({ where: { email: body.data.email } })
    : parsedChallenge?.email === body.data.email
      ? { lastSentAt: new Date(parsedChallenge.lastSentAt) }
      : findDevOtp(body.data.email);
  if (existing) {
    const seconds = differenceInSeconds(new Date(), existing.lastSentAt);
    if (seconds < 60) {
      return NextResponse.json({ error: `Отправить снова можно через ${60 - seconds} секунд` }, { status: 429 });
    }
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`resend-otp:${body.data.email}:${ip}`, 3, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Слишком много повторных запросов." }, { status: 429 });
  }

  const code = generateOtpCode();
  const codeHash = await hashOtp(code);
  const universitySlug = university?.slug ?? "sdu";

  if (!env.DATABASE_URL) {
    try {
      await sendOtpEmail(body.data.email, code);
    } catch {
      return NextResponse.json({ error: "Почтовый сервис еще не настроен. Добавьте RESEND_API_KEY и EMAIL_FROM." }, { status: 503 });
    }

    if (canUseDevOtpStore()) {
      upsertDevOtp({
        email: body.data.email,
        codeHash,
        ipAddress: ip,
        universitySlug,
      });
    }

    const response = NextResponse.json({ ok: true });
    const challengeToken = await createOtpChallengeToken({
      email: body.data.email,
      codeHash,
      expiresAt: addMinutes(new Date(), 10).toISOString(),
      attempts: 0,
      blockedUntil: null,
      lastSentAt: new Date().toISOString(),
      universitySlug,
    });
    response.cookies.set(otpChallengeCookieName, challengeToken, otpChallengeCookieOptions());
    return response;
  }

  await prisma.otpCode.upsert({
    where: { email: body.data.email },
    update: {
      codeHash,
      expiresAt: addMinutes(new Date(), 10),
      attempts: 0,
      blockedUntil: null,
      lastSentAt: new Date(),
      ipAddress: ip,
      universitySlug,
    },
    create: {
      email: body.data.email,
      codeHash,
      expiresAt: addMinutes(new Date(), 10),
      ipAddress: ip,
      universitySlug,
    },
  });

  try {
    await sendOtpEmail(body.data.email, code);
  } catch {
    return NextResponse.json({ error: "Почтовый сервис еще не настроен. Добавьте RESEND_API_KEY и EMAIL_FROM." }, { status: 503 });
  }

  return NextResponse.json({ ok: true });
}
