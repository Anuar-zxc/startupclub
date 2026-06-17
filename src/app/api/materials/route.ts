import { NextResponse, type NextRequest } from "next/server";
import { isAdminEmail } from "@/config/admins";
import { readSessionFromRequest } from "@/lib/auth";
import { defaultLearningMaterials } from "@/lib/materials/default-materials";
import { serializeLearningMaterial } from "@/lib/materials/serialize";
import { prisma } from "@/lib/prisma";
import { learningMaterialCreateSchema, materialCategorySchema } from "@/lib/validations/material";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown error";
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const includeDrafts = searchParams.get("includeDrafts") === "true";
  const parsedCategory = category ? materialCategorySchema.safeParse(category) : null;
  const session = await readSessionFromRequest(request);
  const canSeeDrafts = Boolean(includeDrafts && session?.role === "ADMIN" && isAdminEmail(session.email));

  try {
    const materials = await prisma.learningMaterial.findMany({
      where: {
        universitySlug: session?.universitySlug ?? "sdu",
        ...(canSeeDrafts ? {} : { isPublished: true }),
        ...(parsedCategory?.success ? { category: parsedCategory.data } : {}),
      },
      orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
    });

    return NextResponse.json({ materials: materials.map(serializeLearningMaterial), source: "database" });
  } catch (error) {
    const filtered = defaultLearningMaterials.filter((material) => {
      const categoryMatches = parsedCategory?.success ? material.category === parsedCategory.data : true;
      return categoryMatches && (canSeeDrafts || material.isPublished);
    });

    return NextResponse.json({ materials: filtered, source: "fallback", warning: getErrorMessage(error) });
  }
}

export async function POST(request: NextRequest) {
  const session = await readSessionFromRequest(request);
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = learningMaterialCreateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Проверьте материал" }, { status: 400 });
  }

  try {
    const material = await prisma.learningMaterial.create({
      data: {
        ...parsed.data,
        sourceUrl: parsed.data.sourceUrl || null,
        coverUrl: parsed.data.coverUrl || null,
        author: parsed.data.author || null,
        duration: parsed.data.duration || null,
        universitySlug: session.universitySlug,
        createdByEmail: session.email,
      },
    });

    return NextResponse.json({ material: serializeLearningMaterial(material) }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: `Не удалось сохранить материал: ${getErrorMessage(error)}` }, { status: 500 });
  }
}
