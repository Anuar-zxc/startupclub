import { randomInt } from "crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { env } from "@/lib/env";

export const sessionCookieName = "sdu_sc_session";
export const otpChallengeCookieName = "sdu_otp_challenge";

export type SessionPayload = {
  userId: string;
  email: string;
  role: "STUDENT" | "REVIEWER" | "ADMIN";
  universitySlug: string;
  isOnboarded: boolean;
};

export type OtpChallengePayload = {
  email: string;
  codeHash: string;
  expiresAt: string;
  attempts: number;
  blockedUntil: string | null;
  lastSentAt: string;
  universitySlug: string;
};

const jwtPayloadSchema = z.object({
  userId: z.string(),
  email: z.string().email(),
  role: z.enum(["STUDENT", "REVIEWER", "ADMIN"]),
  universitySlug: z.string(),
  isOnboarded: z.boolean(),
});

const otpChallengePayloadSchema = z.object({
  email: z.string().email(),
  codeHash: z.string(),
  expiresAt: z.string().datetime(),
  attempts: z.number().int().min(0),
  blockedUntil: z.string().datetime().nullable(),
  lastSentAt: z.string().datetime(),
  universitySlug: z.string(),
});

function getJwtSecret() {
  const secret = env.JWT_SECRET ?? "development-secret-change-me-please-32";
  return new TextEncoder().encode(secret);
}

export function generateOtpCode() {
  return randomInt(100000, 1000000).toString();
}

export async function hashOtp(code: string) {
  return bcrypt.hash(code, 12);
}

export async function verifyOtpHash(code: string, hash: string) {
  return bcrypt.compare(code, hash);
}

export async function createSessionToken(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getJwtSecret());
}

export async function createOtpChallengeToken(payload: OtpChallengePayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getJwtSecret());
}

export async function readOtpChallengeToken(token: string): Promise<OtpChallengePayload | null> {
  try {
    const verified = await jwtVerify(token, getJwtSecret());
    return otpChallengePayloadSchema.parse(verified.payload);
  } catch {
    return null;
  }
}

export async function readSessionFromRequest(request: NextRequest): Promise<SessionPayload | null> {
  const token = request.cookies.get(sessionCookieName)?.value;
  if (!token) {
    return null;
  }

  try {
    const verified = await jwtVerify(token, getJwtSecret());
    return jwtPayloadSchema.parse(verified.payload);
  } catch {
    return null;
  }
}

export async function readSessionFromCookies(): Promise<SessionPayload | null> {
  const token = cookies().get(sessionCookieName)?.value;
  if (!token) {
    return null;
  }

  try {
    const verified = await jwtVerify(token, getJwtSecret());
    return jwtPayloadSchema.parse(verified.payload);
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  };
}

export function otpChallengeCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 15,
  };
}
