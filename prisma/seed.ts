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
