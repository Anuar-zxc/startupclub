import type { LearningMaterialCategory, LearningMaterialFormat, LearningMaterialLevel } from "@prisma/client";

export type LearningMaterialView = {
  id: string;
  title: string;
  description: string;
  category: LearningMaterialCategory;
  format: LearningMaterialFormat;
  level: LearningMaterialLevel;
  sourceUrl: string | null;
  coverUrl: string | null;
  author: string | null;
  duration: string | null;
  tags: string[];
  isPublished: boolean;
  featured: boolean;
  universitySlug: string;
  createdByEmail: string | null;
  createdAt: string;
  updatedAt: string;
};

export const materialCategoryLabels: Record<LearningMaterialCategory, string> = {
  MARKETING: "Маркетинг",
  IT: "IT",
  FINANCE: "Финансовая грамотность",
  PRODUCT: "Продукт",
  SALES: "Продажи",
  LEGAL: "Право",
  FUNDRAISING: "Инвестиции",
  OPERATIONS: "Операции",
  OTHER: "Другое",
};

export const materialFormatLabels: Record<LearningMaterialFormat, string> = {
  ARTICLE: "Статья",
  VIDEO: "Видео",
  SLIDES: "Слайды",
  TOOLKIT: "Toolkit",
  COURSE: "Курс",
  CHECKLIST: "Чеклист",
};

export const materialLevelLabels: Record<LearningMaterialLevel, string> = {
  BEGINNER: "Start",
  INTERMEDIATE: "Grow",
  ADVANCED: "Deep",
};

export const defaultLearningMaterials: LearningMaterialView[] = [
  {
    id: "marketing-positioning-01",
    title: "Как описать стартап так, чтобы вас поняли за 30 секунд",
    description: "Короткая рамка для positioning: проблема, аудитория, обещание, доказательство и следующий шаг. Полезно перед заявкой, Demo Day и первой встречей с ментором.",
    category: "MARKETING",
    format: "CHECKLIST",
    level: "BEGINNER",
    sourceUrl: "https://www.ycombinator.com/library",
    coverUrl: null,
    author: "SDU Startup Club",
    duration: "18 min",
    tags: ["positioning", "pitch", "customer"],
    isPublished: true,
    featured: true,
    universitySlug: "sdu",
    createdByEmail: null,
    createdAt: new Date("2026-06-01T09:00:00.000Z").toISOString(),
    updatedAt: new Date("2026-06-01T09:00:00.000Z").toISOString(),
  },
  {
    id: "finance-unit-economics-01",
    title: "Финансовая грамотность для фаундера: юнит-экономика без паники",
    description: "Разбор CAC, LTV, gross margin, payback и простого P&L для студенческих проектов. Без сложного финансового языка, но с формулами, которые нужны инвестору.",
    category: "FINANCE",
    format: "ARTICLE",
    level: "BEGINNER",
    sourceUrl: "https://www.investopedia.com",
    coverUrl: null,
    author: "Finance track",
    duration: "25 min",
    tags: ["unit economics", "pricing", "p&l"],
    isPublished: true,
    featured: true,
    universitySlug: "sdu",
    createdByEmail: null,
    createdAt: new Date("2026-06-02T09:00:00.000Z").toISOString(),
    updatedAt: new Date("2026-06-02T09:00:00.000Z").toISOString(),
  },
  {
    id: "it-mvp-stack-01",
    title: "MVP на современном стеке: что собрать за первую неделю",
    description: "Практичная карта для технической команды: landing, auth, database, analytics, feedback loop и что точно не надо строить в первой версии.",
    category: "IT",
    format: "TOOLKIT",
    level: "INTERMEDIATE",
    sourceUrl: "https://nextjs.org/docs",
    coverUrl: null,
    author: "IT track",
    duration: "35 min",
    tags: ["mvp", "next.js", "supabase"],
    isPublished: true,
    featured: false,
    universitySlug: "sdu",
    createdByEmail: null,
    createdAt: new Date("2026-06-03T09:00:00.000Z").toISOString(),
    updatedAt: new Date("2026-06-03T09:00:00.000Z").toISOString(),
  },
];
