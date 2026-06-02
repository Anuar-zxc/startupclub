import { redirect } from "next/navigation";
import { isAdminEmail } from "@/config/admins";
import { AdminMeetingRequests } from "@/components/admin/admin-meeting-requests";
import { DashboardNav } from "@/components/site/nav";
import { AdminEventsConsole } from "@/components/admin/admin-events-console";
import { AdminMembersConsole } from "@/components/admin/admin-members-console";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { readSessionFromCookies } from "@/lib/auth";

export default async function AdminPage() {
  const session = await readSessionFromCookies();

  if (!session) {
    return (
      <main data-theme="dashboard" className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-5 text-[var(--text)]">
        <Card className="w-full max-w-md p-6">
          <p className="section-label mb-4">Admin access</p>
          <h1 className="font-serif-display text-5xl">Вход владельца</h1>
          <p className="mt-4 text-sm leading-6 text-[var(--text2)]">Админка доступна только для alimzhananuar69@gmail.com. Войдите через OTP, как обычный пользователь.</p>
          <ButtonLink href="/auth" className="mt-8 w-full">Войти через email</ButtonLink>
        </Card>
      </main>
    );
  }

  if (session.role !== "ADMIN" || !isAdminEmail(session.email)) redirect("/dashboard");

  return (
    <main data-theme="dashboard" className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <DashboardNav />
      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <p className="section-label mb-4">SDU Startup Club</p>
          <h1 className="font-serif-display text-6xl">Управление клубом</h1>
          <p className="mt-4 max-w-2xl text-[var(--text2)]">Добавляйте события, обрабатывайте запросы на встречи и редактируйте страницу мемберов. Изменения сохраняются локально в браузере для быстрого демо-flow.</p>
        </div>
        <div className="grid gap-5">
          <AdminMeetingRequests />
          <AdminMembersConsole />
          <AdminEventsConsole />
        </div>
      </section>
    </main>
  );
}
