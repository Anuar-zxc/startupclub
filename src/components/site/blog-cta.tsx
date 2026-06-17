import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export function BlogCTA() {
  return (
    <section className="mt-14 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[0_24px_70px_rgba(16,24,39,0.09),inset_0_1px_0_rgba(255,255,255,0.62)]">
      <h2 className="font-serif-display text-4xl leading-tight text-[var(--text)]">Готов проверить свою идею?</h2>
      <p className="mt-3 max-w-2xl leading-7 text-[var(--text2)]">Подай заявку в клуб — ревьюер даст фидбек за 72 часа.</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <ButtonLink href="/auth" className="gap-2">Подать заявку <ArrowRight size={16} /></ButtonLink>
        <ButtonLink href="/meet" variant="secondary">Запросить встречу</ButtonLink>
      </div>
    </section>
  );
}
