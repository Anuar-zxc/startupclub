import { NextResponse, type NextRequest } from "next/server";
import { isAdminEmail } from "@/config/admins";
import { getUniversityByHost } from "@/config/universities";
import { readSessionFromRequest } from "@/lib/auth";
import { env } from "@/lib/env";
import { meetingRequestSchema } from "@/lib/meetings/meeting-requests";
import { formatToDb, serializeMeetingRequest, stageToDb } from "@/lib/meetings/serialize";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await readSessionFromRequest(request);
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 });
  }

  if (!env.DATABASE_URL) {
    return NextResponse.json({ requests: [], source: "fallback" });
  }

  const requests = await prisma.meetingRequest.findMany({
    where: { universitySlug: session.universitySlug },
    orderBy: [{ status: "asc" }, { slot: "asc" }],
  });

  return NextResponse.json({ requests: requests.map(serializeMeetingRequest), source: "database" });
}

export async function POST(request: NextRequest) {
  const body = meetingRequestSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: body.error.issues[0]?.message ?? "Проверьте форму встречи" }, { status: 400 });
  }

  if (!env.DATABASE_URL) {
    return NextResponse.json({ error: "База встреч еще не подключена. Запрос сохранится локально в браузере." }, { status: 503 });
  }

  const university = getUniversityByHost(request.headers.get("host"));
  const requestRecord = await prisma.meetingRequest.create({
    data: {
      founderName: body.data.founderName,
      email: body.data.email,
      startupName: body.data.startupName,
      stage: stageToDb[body.data.stage],
      format: formatToDb[body.data.format],
      slot: new Date(body.data.slot),
      contact: body.data.contact,
      note: body.data.note,
      universitySlug: university.slug,
    },
  });

  return NextResponse.json({ request: serializeMeetingRequest(requestRecord) }, { status: 201 });
}
