import { addMinutes } from "date-fns";
import { NextResponse, type NextRequest } from "next/server";
import { isAdminEmail } from "@/config/admins";
import { getUniversityByEmail } from "@/config/universities";
import { canUseDevOtpStore, upsertDevOtp } from "@/lib/auth/dev-otp-store";
import {
  createOtpChallengeToken,
  generateOtpCode,
  hashOtp,
  otpChallengeCookieName,
  otpChallengeCookieOptions,
} from "@/lib/auth";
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
  if (!university) {
    if (!adminEmail) {
      return NextResponse.json({ error: "Доступ только для студентов и сотрудников SDU" }, { status: 403 });
    }
  }

  const ip = getClientIp(request);
  const emailLimit = checkRateLimit(`send-otp:email:${body.data.email}`, 3, 60 * 60 * 1000);
  const ipLimit = checkRateLimit(`send-otp:ip:${ip}`, 10, 60 * 60 * 1000);
  if (!emailLimit.allowed || !ipLimit.allowed) {
    return NextResponse.json({ error: "Слишком много запросов. Попробуйте позже." }, { status: 429 });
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

    const response = NextResponse.json({
      ok: true,
      next: `/auth/verify?email=${encodeURIComponent(body.data.email)}`,
    });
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
      sendCount: { increment: 1 },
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

  return NextResponse.json({ ok: true, next: `/auth/verify?email=${encodeURIComponent(body.data.email)}` });
}
