import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { readSessionFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function OnboardingPage() {
  const session = await readSessionFromCookies();
  if (!session) redirect("/auth");

  async function onboard(formData: FormData) {
    "use server";
    const activeSession = await readSessionFromCookies();
    if (!activeSession) redirect("/auth");

    await prisma.user.update({
      where: { id: activeSession.userId },
      data: {
        name: String(formData.get("name") ?? ""),
        faculty: String(formData.get("faculty") ?? ""),
        year: Number(formData.get("year") ?? 1),
        avatar: String(formData.get("avatar") ?? ""),
        bio: String(formData.get("bio") ?? ""),
        telegram: String(formData.get("telegram") ?? ""),
        linkedin: String(formData.get("linkedin") ?? ""),
        isOnboarded: true,
      },
    });

    redirect("/dashboard");
  }

  return (
    <main className="paper-grain flex min-h-screen items-center justify-center px-5 py-16">
      <Card className="w-full max-w-2xl p-6">
        <p className="section-label mb-4">Onboarding</p>
        <h1 className="font-serif-display text-5xl">Расскажите о себе</h1>
        <form action={onboard} className="mt-8 grid gap-4">
          <Input name="name" placeholder="Имя" required />
          <div className="grid gap-4 md:grid-cols-2">
            <Input name="faculty" placeholder="Факультет" required />
            <Input name="year" type="number" min={1} max={6} placeholder="Курс" required />
          </div>
          <Input name="avatar" type="url" placeholder="Ссылка на аватар" />
          <Textarea name="bio" placeholder="Коротко о вас" />
          <div className="grid gap-4 md:grid-cols-2">
            <Input name="telegram" placeholder="Telegram" />
            <Input name="linkedin" placeholder="LinkedIn" />
          </div>
          <Button type="submit">Завершить</Button>
        </form>
      </Card>
    </main>
  );
}
