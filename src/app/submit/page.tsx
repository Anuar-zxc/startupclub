"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { DashboardNav } from "@/components/site/nav";

const categories = ["EDTECH", "FINTECH", "HEALTHTECH", "GREENTECH", "B2B_SAAS", "SOCIAL", "OTHER"] as const;
const stages = ["IDEA", "MVP_READY", "BETA", "REVENUE"] as const;
const roles = ["Разработчик", "Дизайнер", "Маркетолог", "Финансист"];
const needs = ["Менторство", "Инвестиции", "Поиск команды", "Юридическая помощь", "Медиа и PR"];

type FormState = {
  name: string;
  category: (typeof categories)[number];
  shortDesc: string;
  fullDesc: string;
  targetAudience: string;
  revenueModel: string;
  marketSize: "<$1M" | "$1M-$10M" | "$10M-$100M" | "$100M+";
  competitors: string;
  currentStage: (typeof stages)[number];
  teamSize: string;
  neededRoles: string[];
  mvpUrl: string;
  pitchDeckUrl: string;
  contactType: "Telegram" | "WhatsApp" | "Email";
  contact: string;
  needsFrom: string[];
};

const initial: FormState = {
  name: "",
  category: "EDTECH",
  shortDesc: "",
  fullDesc: "",
  targetAudience: "",
  revenueModel: "",
  marketSize: "$1M-$10M",
  competitors: "",
  currentStage: "IDEA",
  teamSize: "1",
  neededRoles: [],
  mvpUrl: "",
  pitchDeckUrl: "",
  contactType: "Telegram",
  contact: "",
  needsFrom: [],
};

export default function SubmitPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initial);
  const [error, setError] = useState("");
  const progress = useMemo(() => ((step + 1) / 4) * 100, [step]);

  function toggle(key: "neededRoles" | "needsFrom", value: string) {
    setForm((current) => ({
      ...current,
      [key]: current[key].includes(value) ? current[key].filter((item) => item !== value) : [...current[key], value],
    }));
  }

  async function submit() {
    setError("");
    const response = await fetch("/api/startups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, teamSize: Number(form.teamSize) }),
    });
    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(payload.error ?? "Проверьте форму");
      return;
    }
    router.push("/submit/success");
  }

  return (
    <main data-theme="dashboard" className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <DashboardNav />
      <section className="mx-auto max-w-4xl px-5 py-10">
        <p className="section-label mb-4">Startup application</p>
        <h1 className="font-serif-display text-5xl">Подайте идею</h1>
        <div className="mt-8 h-1 overflow-hidden rounded-full bg-[var(--surface2)]">
          <motion.div layoutId="submit-progress" className="h-full bg-[var(--accent2)]" animate={{ width: `${progress}%` }} />
        </div>
        <Card className="mt-6 p-6">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.25 }}>
              {step === 0 ? (
                <div className="space-y-4">
                  <Input placeholder="Название стартапа" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <select className="h-11 w-full rounded-[8px] bg-[var(--surface)] px-3" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as FormState["category"] })}>
                    {categories.map((category) => <option key={category}>{category}</option>)}
                  </select>
                  <Input maxLength={300} placeholder="Питч в одном предложении" value={form.shortDesc} onChange={(e) => setForm({ ...form, shortDesc: e.target.value })} />
                  <p className="text-right font-mono-label text-xs text-[var(--text3)]">{form.shortDesc.length}/300</p>
                  <Textarea maxLength={2000} placeholder="Проблема и решение" value={form.fullDesc} onChange={(e) => setForm({ ...form, fullDesc: e.target.value })} />
                </div>
              ) : null}
              {step === 1 ? (
                <div className="space-y-4">
                  <Input placeholder="Целевая аудитория" value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} />
                  <Input placeholder="Как планируете зарабатывать" value={form.revenueModel} onChange={(e) => setForm({ ...form, revenueModel: e.target.value })} />
                  <select className="h-11 w-full rounded-[8px] bg-[var(--surface)] px-3" value={form.marketSize} onChange={(e) => setForm({ ...form, marketSize: e.target.value as FormState["marketSize"] })}>
                    {["<$1M", "$1M-$10M", "$10M-$100M", "$100M+"].map((size) => <option key={size}>{size}</option>)}
                  </select>
                  <Textarea placeholder="Конкуренты" value={form.competitors} onChange={(e) => setForm({ ...form, competitors: e.target.value })} />
                </div>
              ) : null}
              {step === 2 ? (
                <div className="space-y-5">
                  <Pills values={stages} selected={[form.currentStage]} onToggle={(value) => setForm({ ...form, currentStage: value as FormState["currentStage"] })} />
                  <Input type="number" min={1} max={40} placeholder="Размер команды" value={form.teamSize} onChange={(e) => setForm({ ...form, teamSize: e.target.value })} />
                  <Pills values={roles} selected={form.neededRoles} onToggle={(value) => toggle("neededRoles", value)} />
                  <Input placeholder="Ссылка на MVP" value={form.mvpUrl} onChange={(e) => setForm({ ...form, mvpUrl: e.target.value })} />
                  <label className="flex cursor-pointer items-center gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--text2)]">
                    <FileText size={18} /> Pitch Deck PDF до 10MB
                    <input className="hidden" type="file" accept="application/pdf" />
                  </label>
                </div>
              ) : null}
              {step === 3 ? (
                <div className="space-y-5">
                  <Pills values={["Telegram", "WhatsApp", "Email"]} selected={[form.contactType]} onToggle={(value) => setForm({ ...form, contactType: value as FormState["contactType"] })} />
                  <Input placeholder="Контакт" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
                  <Pills values={needs} selected={form.needsFrom} onToggle={(value) => toggle("needsFrom", value)} />
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
          {error ? <p className="mt-5 text-sm text-red-400">{error}</p> : null}
          <div className="mt-8 flex justify-between">
            <Button variant="secondary" disabled={step === 0} onClick={() => setStep((value) => value - 1)}><ArrowLeft size={16} /> Назад</Button>
            {step < 3 ? <Button onClick={() => setStep((value) => value + 1)}>Дальше <ArrowRight size={16} /></Button> : <Button variant="success" onClick={submit}><Check size={16} /> Отправить</Button>}
          </div>
        </Card>
      </section>
    </main>
  );
}

function Pills({ values, selected, onToggle }: { values: readonly string[]; selected: string[]; onToggle: (value: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {values.map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onToggle(value)}
          className={`rounded-[8px] border px-3 py-2 text-sm transition ${selected.includes(value) ? "border-[var(--accent2)] bg-[var(--accent2)] text-black" : "border-[var(--border)] bg-[var(--surface)] text-[var(--text2)]"}`}
        >
          {value}
        </button>
      ))}
    </div>
  );
}
