import { CheckCircle2 } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export default function SubmitSuccessPage() {
  return (
    <main data-theme="dashboard" className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-5 text-[var(--text)]">
      <section className="max-w-xl text-center">
        <CheckCircle2 className="mx-auto text-[var(--accent2)]" size={56} />
        <h1 className="mt-6 font-serif-display text-6xl">Заявка принята</h1>
        <p className="mt-4 text-[var(--text2)]">Мы отправили подтверждение на почту и добавили заявку в ваш кабинет.</p>
        <ButtonLink href="/dashboard" className="mt-8">Открыть кабинет</ButtonLink>
      </section>
    </main>
  );
}
