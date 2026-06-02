import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DashboardNav } from "@/components/site/nav";
import { ReviewerActions } from "@/components/reviewer/reviewer-actions";
import { readSessionFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ReviewerPage() {
  const session = await readSessionFromCookies();
  if (!session) redirect("/auth");
  if (!["REVIEWER", "ADMIN"].includes(session.role)) redirect("/dashboard");

  const startups = await prisma.startup.findMany({
    where: { universitySlug: session.universitySlug },
    include: { founder: true, feedbacks: true, meetings: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main data-theme="dashboard" className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <DashboardNav />
      <section className="mx-auto max-w-7xl px-5 py-10">
        <p className="section-label mb-4">Reviewer panel</p>
        <h1 className="font-serif-display text-6xl">Заявки клуба</h1>
        <div className="mt-8 overflow-hidden rounded-[10px] border border-[var(--border)]">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[var(--surface)] text-[var(--text2)]">
              <tr>
                <th className="p-4">Проект</th>
                <th className="p-4">Основатель</th>
                <th className="p-4">Категория</th>
                <th className="p-4">Статус</th>
                <th className="p-4">Дата</th>
              </tr>
            </thead>
            <tbody>
              {startups.map((startup) => (
                <tr key={startup.id} className="border-t border-[var(--border)]">
                  <td className="p-4 font-medium">{startup.name}</td>
                  <td className="p-4 text-[var(--text2)]">{startup.founder.name ?? startup.founder.email}</td>
                  <td className="p-4"><Badge>{startup.category}</Badge></td>
                  <td className="p-4"><Badge>{startup.status}</Badge></td>
                  <td className="p-4 text-[var(--text2)]">{startup.createdAt.toLocaleDateString("ru-RU")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 grid gap-5">
          {startups.map((startup) => (
            <Card key={startup.id} className="p-6">
              <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <div>
                  <Badge>{startup.status}</Badge>
                  <h2 className="mt-4 font-serif-display text-4xl">{startup.name}</h2>
                  <p className="mt-3 leading-7 text-[var(--text2)]">{startup.fullDesc}</p>
                  {startup.pitchDeckUrl ? <iframe title={`${startup.name} pitch deck`} src={startup.pitchDeckUrl} className="mt-5 h-80 w-full rounded-[8px] border border-[var(--border)]" /> : null}
                </div>
                <ReviewerActions startupId={startup.id} />
              </div>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
