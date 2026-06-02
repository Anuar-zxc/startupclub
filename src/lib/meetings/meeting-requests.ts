import { z } from "zod";

export const meetingRequestStorageKey = "sdu-meeting-requests";

export const meetingRequestSchema = z.object({
  founderName: z.string().min(2, "Введите имя").max(80),
  email: z.string().email("Введите email").max(160).transform((value) => value.toLowerCase().trim()),
  startupName: z.string().min(2, "Введите название").max(90),
  stage: z.enum(["idea", "mvp", "beta", "revenue"]),
  format: z.enum(["online", "offline"]),
  slot: z.string().datetime("Выберите слот"),
  contact: z.string().min(2, "Оставьте контакт").max(120),
  note: z.string().min(20, "Опишите идею чуть подробнее").max(900),
});

export type MeetingRequestInput = z.input<typeof meetingRequestSchema>;
export type MeetingRequestStatus = "new" | "confirmed" | "declined";

export type MeetingRequest = z.output<typeof meetingRequestSchema> & {
  id: string;
  status: MeetingRequestStatus;
  createdAt: string;
};

export function parseMeetingRequests(raw: string | null): MeetingRequest[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isMeetingRequest);
  } catch {
    return [];
  }
}

function isMeetingRequest(value: unknown): value is MeetingRequest {
  const result = meetingRequestSchema.safeParse(value);
  return (
    result.success &&
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "status" in value &&
    "createdAt" in value
  );
}
