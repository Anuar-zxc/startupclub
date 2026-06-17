import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isAdminEmail } from "@/config/admins";
import { readSessionFromRequest } from "@/lib/auth";
import { env } from "@/lib/env";
import { serializeMeetingRequest, statusToDb } from "@/lib/meetings/serialize";
import { prisma } from "@/lib/prisma";

const statusSchema = z.object({
  status: z.enum(["new", "confirmed", "declined"]),
});

async function requireAdmin(request: NextRequest) {
  const session = await readSessionFromRequest(request);
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return null;
  }

  return session;
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdmin(request);
  if (!session) {
    return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 });
  }

  if (!env.DATABASE_URL) {
    return NextResponse.json({ error: "База встреч еще не подключена." }, { status: 503 });
  }

  const body = statusSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Некорректный статус" }, { status: 400 });
  }

  await prisma.meetingRequest.updateMany({
    where: { id: params.id, universitySlug: session.universitySlug },
    data: { status: statusToDb[body.data.status] },
  });
  const updated = await prisma.meetingRequest.findFirst({
    where: { id: params.id, universitySlug: session.universitySlug },
  });
  if (!updated) {
    return NextResponse.json({ error: "Запрос не найден" }, { status: 404 });
  }

  return NextResponse.json({ request: serializeMeetingRequest(updated) });
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAdmin(request);
  if (!session) {
    return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 });
  }

  if (!env.DATABASE_URL) {
    return NextResponse.json({ error: "База встреч еще не подключена." }, { status: 503 });
  }

  await prisma.meetingRequest.deleteMany({
    where: { id: params.id, universitySlug: session.universitySlug },
  });

  return NextResponse.json({ ok: true });
}
