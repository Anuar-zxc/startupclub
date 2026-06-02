"use client";

import { ArrowRight, CheckCircle2, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NoiseBg } from "@/components/site/noise-bg";

type Locale = "ru" | "kz" | "en";

const locales = ["ru", "kz", "en"] as const;

const authCopy = {
  ru: {
    eyebrow: "Безопасный доступ",
    hero: <>Вход для тех, кто строит <em>следующий проект</em></>,
    intro: "Авторизация без паролей: введите корпоративную почту SDU, получите код и продолжайте работу с заявкой.",
    points: ["Только корпоративная почта SDU", "OTP код действует 10 минут", "Новая заявка сразу попадает в кабинет"],
    label: "OTP вход",
    title: "Вход через SDU email",
    description: "Код придет на корпоративную почту. Доступ открыт для студентов и сотрудников SDU.",
    email: "Почта",
    placeholder: "name@sdu.edu.kz",
    submit: "Получить код",
    loading: "Отправляем...",
    safety: "Мы не используем пароль и не храним код в открытом виде.",
    error: "Не удалось отправить код",
  },
  kz: {
    eyebrow: "Қауіпсіз кіру",
    hero: <>Келесі жобаны құратын <em>студенттерге кіру</em></>,
    intro: "Құпиясөзсіз кіру: SDU корпоративтік поштасын енгізіңіз, код алыңыз және өтініммен жұмысты жалғастырыңыз.",
    points: ["Тек SDU корпоративтік поштасы", "OTP код 10 минут жарамды", "Жаңа өтінім бірден кабинетке түседі"],
    label: "OTP кіру",
    title: "SDU email арқылы кіру",
    description: "Код корпоративтік поштаға келеді. Қолжетімділік SDU студенттері мен қызметкерлеріне ашық.",
    email: "Пошта",
    placeholder: "name@sdu.edu.kz",
    submit: "Код алу",
    loading: "Жіберілуде...",
    safety: "Біз құпиясөз қолданбаймыз және кодты ашық түрде сақтамаймыз.",
    error: "Код жіберілмеді",
  },
  en: {
    eyebrow: "Secure founder access",
    hero: <>Sign in for student <em>founders</em></>,
    intro: "Passwordless access: enter your SDU email, receive a code, and continue your startup application.",
    points: ["SDU university email only", "OTP code expires in 10 minutes", "New applications appear in your dashboard"],
    label: "OTP Auth",
    title: "Sign in with SDU email",
    description: "The code arrives in your university mailbox. Access is open to SDU students and staff.",
    email: "Email",
    placeholder: "name@sdu.edu.kz",
    submit: "Get code",
    loading: "Sending...",
    safety: "We do not use passwords and never store the code in plain text.",
    error: "Could not send the code",
  },
} as const;

export default function AuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [locale, setLocale] = useState<Locale>("ru");
  const t = authCopy[locale];

  useEffect(() => {
    const savedLocale = window.localStorage.getItem("sdu-locale");
    if (savedLocale === "ru" || savedLocale === "kz" || savedLocale === "en") {
      setLocale(savedLocale);
    }
  }, []);

  function changeLocale(nextLocale: Locale) {
    setLocale(nextLocale);
    window.localStorage.setItem("sdu-locale", nextLocale);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const payload = (await response.json()) as { error?: string; next?: string };
    setLoading(false);

    if (!response.ok) {
      setError(payload.error ?? t.error);
      return;
    }

    router.push(payload.next ?? `/auth/verify?email=${encodeURIComponent(email)}`);
  }

  return (
    <main className="paper-grain min-h-screen overflow-x-hidden bg-[var(--bg)] px-5 py-8 text-[var(--text)]">
      <NoiseBg />
      <section className="mx-auto grid min-h-[calc(100vh-64px)] max-w-7xl items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="relative hidden min-h-[620px] overflow-hidden rounded-[10px] border border-[var(--border)] bg-[#BDE7FF] p-8 shadow-[0_28px_90px_rgba(37,99,235,0.16)] lg:flex lg:flex-col"
        >
          <div className="absolute -bottom-10 -left-10 h-48 w-[68%] bg-[#86A7F4]" style={{ clipPath: "polygon(0 50%, 24% 38%, 45% 48%, 70% 26%, 100% 46%, 100% 100%, 0 100%)" }} />
          <div className="absolute -right-10 bottom-0 h-56 w-[42%] bg-[#FFE98A]" style={{ clipPath: "polygon(18% 28%, 100% 0, 100% 100%, 0 100%)" }} />
          <div className="relative z-10 max-w-xl">
            <div className="mb-9 inline-flex h-12 w-12 items-center justify-center rounded-[10px] border border-slate-900/10 bg-white/70 text-[#1D4ED8] shadow-[0_16px_36px_rgba(15,23,42,0.08)] backdrop-blur-xl">
              <Sparkles size={22} />
            </div>
            <p className="section-label mb-5 text-slate-600">{t.eyebrow}</p>
            <h1 className="font-serif-display max-w-[620px] text-[clamp(40px,3.7vw,58px)] font-medium leading-[1.02] tracking-[-0.02em] text-slate-950">
              {t.hero}
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-slate-700">
              {t.intro}
            </p>
          </div>
          <div className="relative z-10 mt-auto grid gap-3 pt-10">
            {t.points.map((point) => (
              <motion.div
                key={point}
                whileHover={{ y: -3 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="flex items-center gap-3 rounded-[10px] border border-white/55 bg-white/62 p-4 text-sm font-medium text-slate-800 shadow-[0_18px_44px_rgba(15,23,42,0.08)] backdrop-blur-xl"
              >
                <CheckCircle2 size={18} className="shrink-0 text-[#059669]" />
                {point}
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="flex justify-center lg:justify-end">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30, delay: 0.05 }}
            className="w-full max-w-[520px]"
          >
            <div className="mb-4 flex justify-end">
              <div className="flex items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-1" aria-label="Language selector">
                {locales.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={locale === item}
                    onClick={() => changeLocale(item)}
                    className={`h-8 rounded-[6px] px-3 font-mono-label text-[10px] uppercase tracking-[0.12em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${locale === item ? "bg-[var(--accent)] text-white" : "text-[var(--text2)] hover:text-[var(--text)]"}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <Card className="p-5 shadow-[0_28px_90px_rgba(15,23,42,0.10)] sm:p-7">
              <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-[10px] bg-[var(--surface2)] text-[var(--text)]">
                <Mail size={22} />
              </div>
              <p className="section-label mb-4">{t.label}</p>
              <h2 className="font-serif-display text-[clamp(42px,4vw,56px)] font-semibold leading-[1.02] tracking-[-0.02em]">{t.title}</h2>
              <p className="mt-4 text-sm leading-6 text-[var(--text2)]">
                {t.description}
              </p>
              <form className="mt-8 space-y-4" onSubmit={submit}>
                <label className="grid gap-2">
                  <span className="font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">{t.email}</span>
                  <Input
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    type="email"
                    placeholder={t.placeholder}
                    autoComplete="email"
                    required
                    className="h-12"
                  />
                </label>
                {error ? <p className="text-sm text-red-600">{error}</p> : null}
                <Button className="h-12 w-full" disabled={loading}>
                  {loading ? t.loading : t.submit} <ArrowRight size={16} />
                </Button>
              </form>
              <div className="mt-6 flex items-center gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text2)]">
                <ShieldCheck size={16} className="shrink-0 text-[var(--accent2)]" />
                {t.safety}
              </div>
            </Card>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
