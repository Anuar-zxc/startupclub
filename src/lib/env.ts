import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
  JWT_SECRET: z.string().min(32).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.string().email().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  SUPABASE_STARTUP_BUCKET: z.string().min(1).optional(),
});

export const env = envSchema.parse(process.env);

export const appUrl = env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
