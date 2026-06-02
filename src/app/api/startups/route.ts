import { NextResponse, type NextRequest } from "next/server";
import { readSessionFromRequest } from "@/lib/auth";
import { sendStartupReceivedEmail } from "@/lib/email/send";
import { prisma } from "@/lib/prisma";
import { startupSubmissionSchema } from "@/lib/validations/startup";

export async function GET(request: NextRequest) {
  const session = await readSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startups = await prisma.startup.findMany({
    where: session.role === "STUDENT" ? { founderId: session.userId } : { universitySlug: session.universitySlug },
    include: { feedbacks: true, meetings: true, founder: true, statusLogs: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ startups });
}

export async function POST(request: NextRequest) {
  const session = await readSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = startupSubmissionSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Проверьте форму" }, { status: 400 });
  }

  const startup = await prisma.startup.create({
    data: {
      ...parsed.data,
      mvpUrl: parsed.data.mvpUrl || null,
      pitchDeckUrl: parsed.data.pitchDeckUrl || null,
      founderId: session.userId,
      universitySlug: session.universitySlug,
      statusLogs: { create: { status: "PENDING", actorId: session.userId, note: "Application submitted" } },
    },
  });

  await prisma.notification.create({
    data: {
      userId: session.userId,
      type: "startup.received",
      title: "Заявка принята",
      body: `Получили вашу заявку «${startup.name}».`,
    },
  });
  await sendStartupReceivedEmail(session.email, startup.name);

  return NextResponse.json({ startup }, { status: 201 });
}
