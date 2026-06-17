import type {
  MeetFormat,
  MeetingRequest as PrismaMeetingRequest,
  MeetingRequestStage,
  MeetingRequestStatus,
} from "@prisma/client";
import type { MeetingRequest } from "@/lib/meetings/meeting-requests";

const stageToView: Record<MeetingRequestStage, MeetingRequest["stage"]> = {
  IDEA: "idea",
  MVP: "mvp",
  BETA: "beta",
  REVENUE: "revenue",
};

const formatToView: Record<MeetFormat, MeetingRequest["format"]> = {
  ONLINE: "online",
  OFFLINE: "offline",
};

const statusToView: Record<MeetingRequestStatus, MeetingRequest["status"]> = {
  NEW: "new",
  CONFIRMED: "confirmed",
  DECLINED: "declined",
};

export const stageToDb: Record<MeetingRequest["stage"], MeetingRequestStage> = {
  idea: "IDEA",
  mvp: "MVP",
  beta: "BETA",
  revenue: "REVENUE",
};

export const formatToDb: Record<MeetingRequest["format"], MeetFormat> = {
  online: "ONLINE",
  offline: "OFFLINE",
};

export const statusToDb: Record<MeetingRequest["status"], MeetingRequestStatus> = {
  new: "NEW",
  confirmed: "CONFIRMED",
  declined: "DECLINED",
};

export function serializeMeetingRequest(request: PrismaMeetingRequest): MeetingRequest {
  return {
    id: request.id,
    founderName: request.founderName,
    email: request.email,
    startupName: request.startupName,
    stage: stageToView[request.stage],
    format: formatToView[request.format],
    slot: request.slot.toISOString(),
    contact: request.contact,
    note: request.note,
    status: statusToView[request.status],
    createdAt: request.createdAt.toISOString(),
  };
}
