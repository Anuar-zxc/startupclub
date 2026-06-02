import { z } from "zod";

export const categorySchema = z.enum(["EDTECH", "FINTECH", "HEALTHTECH", "GREENTECH", "B2B_SAAS", "SOCIAL", "OTHER"]);
export const stageSchema = z.enum(["IDEA", "MVP_READY", "BETA", "REVENUE"]);
export const startupStatusSchema = z.enum([
  "PENDING",
  "REVIEWING",
  "FEEDBACK_SENT",
  "MEETING_SCHEDULED",
  "IN_PROGRESS",
  "REJECTED",
  "INVESTED",
]);

export const startupSubmissionSchema = z.object({
  name: z.string().min(2).max(90),
  category: categorySchema,
  shortDesc: z.string().min(20).max(300),
  fullDesc: z.string().min(80).max(2000),
  targetAudience: z.string().max(600).optional(),
  revenueModel: z.string().max(600).optional(),
  marketSize: z.enum(["<$1M", "$1M-$10M", "$10M-$100M", "$100M+"]).optional(),
  competitors: z.string().max(1200).optional(),
  currentStage: stageSchema,
  teamSize: z.coerce.number().int().min(1).max(40).optional(),
  neededRoles: z.array(z.string().min(2).max(40)).max(8),
  mvpUrl: z.string().url().optional().or(z.literal("")),
  pitchDeckUrl: z.string().url().optional().or(z.literal("")),
  contactType: z.enum(["Telegram", "WhatsApp", "Email"]),
  contact: z.string().min(2).max(120),
  needsFrom: z.array(z.string().min(2).max(60)).min(1).max(8),
});

export const statusUpdateSchema = z.object({
  status: startupStatusSchema,
  feedback: z.string().max(4000).optional(),
  meeting: z
    .object({
      scheduledAt: z.string().datetime(),
      format: z.enum(["ONLINE", "OFFLINE"]),
      meetUrl: z.string().url().optional().or(z.literal("")),
      location: z.string().max(160).optional(),
      notes: z.string().max(1000).optional(),
    })
    .optional(),
});
