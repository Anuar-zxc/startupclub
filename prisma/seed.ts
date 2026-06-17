import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.allowedDomain.upsert({
    where: { domain: "sdu.edu.kz" },
    update: { universityName: "SDU University", universitySlug: "sdu" },
    create: { domain: "sdu.edu.kz", universityName: "SDU University", universitySlug: "sdu" },
  });
  await prisma.allowedDomain.upsert({
    where: { domain: "stu.sdu.edu.kz" },
    update: { universityName: "SDU University", universitySlug: "sdu-student" },
    create: { domain: "stu.sdu.edu.kz", universityName: "SDU University", universitySlug: "sdu-student" },
  });

  const materials = [
    {
      id: "marketing-positioning-01",
      title: "Как описать стартап так, чтобы вас поняли за 30 секунд",
      description: "Короткая рамка для positioning: проблема, аудитория, обещание, доказательство и следующий шаг. Полезно перед заявкой, Demo Day и первой встречей с ментором.",
      category: "MARKETING" as const,
      format: "CHECKLIST" as const,
      level: "BEGINNER" as const,
      sourceUrl: "https://www.ycombinator.com/library",
      author: "SDU Startup Club",
      duration: "18 min",
      tags: ["positioning", "pitch", "customer"],
      isPublished: true,
      featured: true,
      universitySlug: "sdu",
    },
    {
      id: "finance-unit-economics-01",
      title: "Финансовая грамотность для фаундера: юнит-экономика без паники",
      description: "Разбор CAC, LTV, gross margin, payback и простого P&L для студенческих проектов. Без сложного финансового языка, но с формулами, которые нужны инвестору.",
      category: "FINANCE" as const,
      format: "ARTICLE" as const,
      level: "BEGINNER" as const,
      sourceUrl: "https://www.investopedia.com",
      author: "Finance track",
      duration: "25 min",
      tags: ["unit economics", "pricing", "p&l"],
      isPublished: true,
      featured: true,
      universitySlug: "sdu",
    },
    {
      id: "it-mvp-stack-01",
      title: "MVP на современном стеке: что собрать за первую неделю",
      description: "Практичная карта для технической команды: landing, auth, database, analytics, feedback loop и что точно не надо строить в первой версии.",
      category: "IT" as const,
      format: "TOOLKIT" as const,
      level: "INTERMEDIATE" as const,
      sourceUrl: "https://nextjs.org/docs",
      author: "IT track",
      duration: "35 min",
      tags: ["mvp", "next.js", "supabase"],
      isPublished: true,
      featured: false,
      universitySlug: "sdu",
    },
  ];

  await Promise.all(
    materials.map((material) =>
      prisma.learningMaterial.upsert({
        where: { id: material.id },
        update: material,
        create: material,
      }),
    ),
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
