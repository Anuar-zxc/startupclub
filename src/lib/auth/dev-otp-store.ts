import { addMinutes } from "date-fns";

export type DevOtpCode = {
  email: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  blockedUntil: Date | null;
  lastSentAt: Date;
  ipAddress: string | null;
  universitySlug: string;
};

const globalForDevOtp = globalThis as unknown as {
  sduDevOtpStore?: Map<string, DevOtpCode>;
};

const store = globalForDevOtp.sduDevOtpStore ?? new Map<string, DevOtpCode>();

if (process.env.NODE_ENV !== "production") {
  globalForDevOtp.sduDevOtpStore = store;
}

export function canUseDevOtpStore() {
  return process.env.NODE_ENV !== "production" && !process.env.DATABASE_URL;
}

export function findDevOtp(email: string) {
  return store.get(email.toLowerCase().trim()) ?? null;
}

export function upsertDevOtp(input: {
  email: string;
  codeHash: string;
  ipAddress: string;
  universitySlug: string;
}) {
  const email = input.email.toLowerCase().trim();
  const next: DevOtpCode = {
    email,
    codeHash: input.codeHash,
    expiresAt: addMinutes(new Date(), 10),
    attempts: 0,
    blockedUntil: null,
    lastSentAt: new Date(),
    ipAddress: input.ipAddress,
    universitySlug: input.universitySlug,
  };
  store.set(email, next);
  return next;
}

export function updateDevOtpAttempts(email: string, attempts: number, blockedUntil: Date | null) {
  const current = findDevOtp(email);
  if (!current) {
    return;
  }
  store.set(current.email, { ...current, attempts, blockedUntil });
}

export function deleteDevOtp(email: string) {
  store.delete(email.toLowerCase().trim());
}
