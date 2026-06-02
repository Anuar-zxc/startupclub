import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { DashboardNav } from "@/components/site/nav";
import { readSessionFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const timeline = ["PENDING", "REVIEWING", "FEEDBACK_SENT", "MEETING_SCHEDULED", "IN_PROGRESS", "INVESTED"];

export default async function DashboardPage() {
  const session = await readSessionFromCookies();
  if (!session) redirect("/auth");

  const startups = await prisma.startup.findMany({
    where: { founderId: session.userId },
    include: { feedbacks: true, meetings: true, statusLogs: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main data-theme="dashboard" className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <DashboardNav />
      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="section-label mb-4">Student dashboard</p>
            <h1 className="font-serif-display text-6xl">Мои заявки</h1>
          </div>
          <ButtonLink href="/submit" variant="success">Новая идея</ButtonLink>
        </div>
        <div className="mt-8 grid gap-5">
          {startups.length === 0 ? (
            <Card className="p-8">
              <h2 className="font-serif-display text-4xl">Пока пусто</h2>
              <p className="mt-3 text-[var(--text2)]">Подайте первую идею, и здесь появится живой статус.</p>
            </Card>
          ) : null}
          {startups.map((startup) => (
            <Card key={startup.id} className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Badge>{startup.status}</Badge>
                  <h2 className="mt-4 font-serif-display text-4xl">{startup.name}</h2>
                  <p className="mt-2 max-w-2xl text-[var(--text2)]">{startup.shortDesc}</p>
                </div>
                <Badge>{startup.category}</Badge>
              </div>
              <div className="mt-8 grid gap-4 md:grid-cols-6">
                {timeline.map((item, index) => {
                  const active = timeline.indexOf(startup.status) >= index;
                  return (
                    <div key={item} className="relative">
                      <div className={`h-3 w-3 rounded-full ${active ? "bg-[var(--accent2)]" : "bg-[var(--surface2)]"}`} />
                      <p className="mt-3 font-mono-label text-[10px] uppercase tracking-[0.12em] text-[var(--text2)]">{item}</p>
                    </div>
                  );
                })}
              </div>
              {startup.feedbacks[0] ? <div className="mt-6 rounded-[8px] bg-[var(--surface2)] p-4 text-sm leading-6">{startup.feedbacks[0].content}</div> : null}
              {startup.meetings[0] ? <div className="mt-4 text-sm text-[var(--text2)]">Встреча: {startup.meetings[0].scheduledAt.toLocaleString("ru-RU")}</div> : null}
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
