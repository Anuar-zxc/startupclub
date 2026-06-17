import { z } from "zod";

export const materialCategorySchema = z.enum(["MARKETING", "IT", "FINANCE", "PRODUCT", "SALES", "LEGAL", "FUNDRAISING", "OPERATIONS", "OTHER"]);
export const materialFormatSchema = z.enum(["ARTICLE", "VIDEO", "SLIDES", "TOOLKIT", "COURSE", "CHECKLIST"]);
export const materialLevelSchema = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]);

const urlOrEmptySchema = z.string().trim().url("Введите корректную ссылку").or(z.literal(""));

export const learningMaterialInputSchema = z.object({
  title: z.string().trim().min(3, "Название слишком короткое").max(120, "Название слишком длинное"),
  description: z.string().trim().min(20, "Описание должно быть подробнее").max(1200, "Описание слишком длинное"),
  category: materialCategorySchema,
  format: materialFormatSchema,
  level: materialLevelSchema,
  sourceUrl: urlOrEmptySchema,
  coverUrl: urlOrEmptySchema,
  author: z.string().trim().max(80, "Автор слишком длинный"),
  duration: z.string().trim().max(40, "Длительность слишком длинная"),
  tags: z.array(z.string().trim().min(1).max(32)).max(8, "Максимум 8 тегов"),
  isPublished: z.boolean(),
  featured: z.boolean(),
});

export const learningMaterialCreateSchema = learningMaterialInputSchema;
export const learningMaterialUpdateSchema = learningMaterialInputSchema.partial().refine((value) => Object.keys(value).length > 0, "Нет данных для обновления");

export type LearningMaterialInput = z.infer<typeof learningMaterialInputSchema>;
