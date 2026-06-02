import { z } from "zod";

export const emailSchema = z
  .string()
  .email("Введите корпоративную почту")
  .max(160)
  .transform((email) => email.toLowerCase().trim());

export const sendOtpSchema = z.object({
  email: emailSchema,
});

export const verifyOtpSchema = z.object({
  email: emailSchema,
  code: z.string().regex(/^\d{6}$/, "Введите 6 цифр"),
});
