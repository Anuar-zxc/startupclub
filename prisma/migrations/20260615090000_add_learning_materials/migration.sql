CREATE TYPE "LearningMaterialCategory" AS ENUM ('MARKETING', 'IT', 'FINANCE', 'PRODUCT', 'SALES', 'LEGAL', 'FUNDRAISING', 'OPERATIONS', 'OTHER');

CREATE TYPE "LearningMaterialFormat" AS ENUM ('ARTICLE', 'VIDEO', 'SLIDES', 'TOOLKIT', 'COURSE', 'CHECKLIST');

CREATE TYPE "LearningMaterialLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

CREATE TABLE "LearningMaterial" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "category" "LearningMaterialCategory" NOT NULL,
  "format" "LearningMaterialFormat" NOT NULL,
  "level" "LearningMaterialLevel" NOT NULL DEFAULT 'BEGINNER',
  "sourceUrl" TEXT,
  "coverUrl" TEXT,
  "author" TEXT,
  "duration" TEXT,
  "tags" TEXT[],
  "isPublished" BOOLEAN NOT NULL DEFAULT false,
  "featured" BOOLEAN NOT NULL DEFAULT false,
  "universitySlug" TEXT NOT NULL DEFAULT 'sdu',
  "createdByEmail" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "LearningMaterial_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "LearningMaterial_universitySlug_isPublished_category_idx" ON "LearningMaterial"("universitySlug", "isPublished", "category");

CREATE INDEX "LearningMaterial_featured_idx" ON "LearningMaterial"("featured");
