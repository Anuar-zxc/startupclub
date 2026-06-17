CREATE TYPE "MeetingRequestStage" AS ENUM ('IDEA', 'MVP', 'BETA', 'REVENUE');

CREATE TYPE "MeetingRequestStatus" AS ENUM ('NEW', 'CONFIRMED', 'DECLINED');

CREATE TABLE "MeetingRequest" (
    "id" TEXT NOT NULL,
    "founderName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "startupName" TEXT NOT NULL,
    "stage" "MeetingRequestStage" NOT NULL,
    "format" "MeetFormat" NOT NULL,
    "slot" TIMESTAMP(3) NOT NULL,
    "contact" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "status" "MeetingRequestStatus" NOT NULL DEFAULT 'NEW',
    "universitySlug" TEXT NOT NULL DEFAULT 'sdu',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MeetingRequest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "MeetingRequest_universitySlug_status_slot_idx" ON "MeetingRequest"("universitySlug", "status", "slot");
CREATE INDEX "MeetingRequest_email_idx" ON "MeetingRequest"("email");
