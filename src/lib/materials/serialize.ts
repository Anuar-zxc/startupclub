import type { LearningMaterial } from "@prisma/client";
import type { LearningMaterialView } from "@/lib/materials/default-materials";

export function serializeLearningMaterial(material: LearningMaterial): LearningMaterialView {
  return {
    ...material,
    createdAt: material.createdAt.toISOString(),
    updatedAt: material.updatedAt.toISOString(),
  };
}
