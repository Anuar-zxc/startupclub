import { NextResponse, type NextRequest } from "next/server";
import { createIcsEvent } from "@/lib/ics";
import { readSessionFromRequest } from "@/lib/auth";
import {
  sendFeedbackReadyEmail,
  sendMeetingScheduledEmail,
  sendStartupInvestedEmail,
  sendStartupRejectedEmail,
} from "@/lib/email/send";
import { prisma } from "@/lib/prisma";
import { statusUpdateSchema } from "@/lib/validations/startup";

type Params = {
  params: { id: string };
};

export async function POST(request: NextRequest, { params }: Params) {
  const session = await readSessionFromRequest(request);
  if (!session || !["REVIEWER", "ADMIN"].includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = statusUpdateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid status update" }, { status: 400 });
  }

  const startup = await prisma.startup.findUnique({ where: { id: params.id }, include: { founder: true } });
  if (!startup || startup.universitySlug !== session.universitySlug) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const meetingData = parsed.data.meeting
    ? {
        create: {
          scheduledAt: new Date(parsed.data.meeting.scheduledAt),
          format: parsed.data.meeting.format,
          meetUrl: parsed.data.meeting.meetUrl || null,
          location: parsed.data.meeting.location,
          notes: parsed.data.meeting.notes,
          ics: createIcsEvent({
            title: `SDU SC: ${startup.name}`,
            startsAt: new Date(parsed.data.meeting.scheduledAt),
            durationMinutes: 45,
            description: parsed.data.meeting.notes,
            location: parsed.data.meeting.location || parsed.data.meeting.meetUrl,
          }),
        },
      }
    : undefined;

  const updated = await prisma.startup.update({
    where: { id: params.id },
    data: {
      status: parsed.data.status,
      reviewerId: session.userId,
      feedbacks:
        parsed.data.feedback && parsed.data.status === "FEEDBACK_SENT"
          ? { create: { content: parsed.data.feedback, reviewerId: session.userId } }
          : undefined,
      meetings: meetingData,
      statusLogs: { create: { status: parsed.data.status, actorId: session.userId, note: parsed.data.feedback } },
    },
    include: { founder: true },
  });

  await prisma.notification.create({
    data: {
      userId: startup.founderId,
      type: `startup.${parsed.data.status.toLowerCase()}`,
      title: "Статус заявки обновлен",
      body: `«${startup.name}» теперь в статусе ${parsed.data.status}.`,
    },
  });

  if (parsed.data.status === "FEEDBACK_SENT") await sendFeedbackReadyEmail(startup.founder.email, startup.name);
  if (parsed.data.status === "MEETING_SCHEDULED") {
    await sendMeetingScheduledEmail(startup.founder.email, startup.name, parsed.data.meeting?.scheduledAt ?? "");
  }
  if (parsed.data.status === "REJECTED") await sendStartupRejectedEmail(startup.founder.email, startup.name, parsed.data.feedback);
  if (parsed.data.status === "INVESTED") await sendStartupInvestedEmail(startup.founder.email, startup.name);

  return NextResponse.json({ startup: updated });
}
