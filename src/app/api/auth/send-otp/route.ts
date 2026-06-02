import { addMinutes } from "date-fns";
import { NextResponse, type NextRequest } from "next/server";
import { isAdminEmail } from "@/config/admins";
import { getUniversityByEmail } from "@/config/universities";
import { generateOtpCode, hashOtp } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/email/send";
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
  await prisma.otpCode.upsert({
    where: { email: body.data.email },
    update: {
      codeHash: await hashOtp(code),
      expiresAt: addMinutes(new Date(), 10),
      attempts: 0,
      blockedUntil: null,
      lastSentAt: new Date(),
      sendCount: { increment: 1 },
      ipAddress: ip,
      universitySlug: university?.slug ?? "sdu",
    },
    create: {
      email: body.data.email,
      codeHash: await hashOtp(code),
      expiresAt: addMinutes(new Date(), 10),
      ipAddress: ip,
      universitySlug: university?.slug ?? "sdu",
    },
  });

  await sendOtpEmail(body.data.email, code);

  return NextResponse.json({ ok: true, next: `/auth/verify?email=${encodeURIComponent(body.data.email)}` });
}
