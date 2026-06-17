import { redirect } from "next/navigation";
import { isAdminEmail } from "@/config/admins";
import { AdminMeetingRequests } from "@/components/admin/admin-meeting-requests";
import { DashboardNav } from "@/components/site/nav";
import { AdminEventsConsole } from "@/components/admin/admin-events-console";
import { AdminMaterialsConsole } from "@/components/admin/admin-materials-console";
import { AdminMembersConsole } from "@/components/admin/admin-members-console";
import { readSessionFromCookies } from "@/lib/auth";

export default async function AdminPage() {
  const session = await readSessionFromCookies();

  if (!session) {
    redirect("/auth");
  }

  if (session.role !== "ADMIN" || !isAdminEmail(session.email)) redirect("/dashboard");

  return (
    <main data-theme="dashboard" className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <DashboardNav />
      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <p className="section-label mb-4">SDU Startup Club</p>
          <h1 className="font-serif-display text-6xl">Управление клубом</h1>
          <p className="mt-4 max-w-2xl text-[var(--text2)]">Добавляйте материалы, события, обрабатывайте запросы на встречи и редактируйте страницу мемберов. Учебная библиотека уже работает через API и Prisma.</p>
        </div>
        <div className="grid gap-5">
          <AdminMaterialsConsole />
          <AdminMeetingRequests />
          <AdminMembersConsole />
          <AdminEventsConsole />
        </div>
      </section>
    </main>
  );
}
