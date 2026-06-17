import { NextResponse, type NextRequest } from "next/server";
import { isAdminEmail } from "@/config/admins";
import { readSessionFromRequest } from "@/lib/auth";
import { serializeLearningMaterial } from "@/lib/materials/serialize";
import { prisma } from "@/lib/prisma";
import { learningMaterialUpdateSchema } from "@/lib/validations/material";

type RouteContext = {
  params: {
    id: string;
  };
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown error";
}

async function requireAdmin(request: NextRequest) {
  const session = await readSessionFromRequest(request);
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return null;
  }

  return session;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const session = await requireAdmin(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = learningMaterialUpdateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Проверьте материал" }, { status: 400 });
  }

  try {
    const existingMaterial = await prisma.learningMaterial.findUnique({ where: { id: params.id } });
    if (!existingMaterial) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (existingMaterial.universitySlug !== session.universitySlug) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const material = await prisma.learningMaterial.update({
      where: { id: params.id },
      data: {
        ...parsed.data,
        sourceUrl: parsed.data.sourceUrl === undefined ? undefined : parsed.data.sourceUrl || null,
        coverUrl: parsed.data.coverUrl === undefined ? undefined : parsed.data.coverUrl || null,
        author: parsed.data.author === undefined ? undefined : parsed.data.author || null,
        duration: parsed.data.duration === undefined ? undefined : parsed.data.duration || null,
      },
    });

    return NextResponse.json({ material: serializeLearningMaterial(material) });
  } catch (error) {
    return NextResponse.json({ error: `Не удалось обновить материал: ${getErrorMessage(error)}` }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const session = await requireAdmin(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const material = await prisma.learningMaterial.findUnique({ where: { id: params.id } });
    if (!material) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (material.universitySlug !== session.universitySlug) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.learningMaterial.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: `Не удалось удалить материал: ${getErrorMessage(error)}` }, { status: 500 });
  }
}
