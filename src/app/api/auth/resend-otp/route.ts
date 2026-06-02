import { addMinutes, differenceInSeconds } from "date-fns";
import { NextResponse, type NextRequest } from "next/server";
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

  const existing = await prisma.otpCode.findUnique({ where: { email: body.data.email } });
  if (existing) {
    const seconds = differenceInSeconds(new Date(), existing.lastSentAt);
    if (seconds < 60) {
      return NextResponse.json({ error: `Отправить снова можно через ${60 - seconds} секунд` }, { status: 429 });
    }
  }

  const university = getUniversityByEmail(body.data.email);
  if (!university) {
    return NextResponse.json({ error: "Доступ только для студентов и сотрудников SDU" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`resend-otp:${body.data.email}:${ip}`, 3, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Слишком много повторных запросов." }, { status: 429 });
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
      ipAddress: ip,
      universitySlug: university.slug,
    },
    create: {
      email: body.data.email,
      codeHash: await hashOtp(code),
      expiresAt: addMinutes(new Date(), 10),
      ipAddress: ip,
      universitySlug: university.slug,
    },
  });

  await sendOtpEmail(body.data.email, code);
  return NextResponse.json({ ok: true });
}
