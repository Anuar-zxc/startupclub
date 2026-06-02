"use client";

import { motion } from "framer-motion";
import { Globe2, Handshake, Layers3, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { PublicNav } from "@/components/site/nav";
import { NoiseBg } from "@/components/site/noise-bg";
import { Card } from "@/components/ui/card";

type Locale = "ru" | "kz" | "en";
type PublicTheme = "light" | "dark";

const copy = {
  ru: {
    eyebrow: "О клубе",
    title: <>Клуб для серьезного <em>студенческого старта</em>.</>,
    body: "SDU Startup Club помогает студентам пройти путь от сырой идеи к понятной заявке, честному фидбеку, встречам с менторами и инвестиционной готовности.",
    cards: [
      ["Инклюзивно", "Без национальной символики и закрытых кругов: платформа открыта для студентов и сотрудников SDU."],
      ["Практично", "Каждая заявка получает контекст, статус, фидбек и следующий шаг вместо расплывчатого ожидания."],
      ["Масштабируемо", "Архитектура готовится к другим университетам: домены, universitySlug и отдельные пространства."],
    ],
  },
  kz: {
    eyebrow: "Клуб туралы",
    title: <>Маңызды <em>студенттік бастауға</em> арналған клуб.</>,
    body: "SDU Startup Club студенттерге бастапқы идеядан түсінікті өтінімге, нақты пікірге, ментор кездесулеріне және инвестицияға дайындыққа дейін көмектеседі.",
    cards: [
      ["Инклюзивті", "Ұлттық символикасыз және жабық ортасыз: платформа SDU студенттері мен қызметкерлеріне ашық."],
      ["Практикалық", "Әр өтінім контекст, статус, пікір және нақты келесі қадам алады."],
      ["Масштабталатын", "Архитектура басқа университеттерге дайындалады: домендер, universitySlug және бөлек кеңістіктер."],
    ],
  },
  en: {
    eyebrow: "About",
    title: <>A club for serious <em>student beginnings</em>.</>,
    body: "SDU Startup Club helps students move from raw ideas to clear applications, honest feedback, mentor meetings and investment readiness.",
    cards: [
      ["Inclusive", "No national-symbolic framing or closed circles: the platform is open to SDU students and staff."],
      ["Practical", "Every application gets context, status, feedback and a concrete next step."],
      ["Scalable", "The architecture is ready for other universities: domains, universitySlug and separate spaces."],
    ],
  },
} as const;

const icons = [Handshake, Sparkles, Globe2] as const;

export default function AboutPage() {
  const [locale, setLocale] = useState<Locale>("ru");
  const [theme, setTheme] = useState<PublicTheme>("light");
  const isDark = theme === "dark";
  const t = copy[locale];

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("sdu-public-theme");
    const savedLocale = window.localStorage.getItem("sdu-locale");
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
    if (savedLocale === "ru" || savedLocale === "kz" || savedLocale === "en") setLocale(savedLocale);
  }, []);

  return (
    <main data-theme={isDark ? "public-dark" : undefined} className="paper-grain min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-300">
      <NoiseBg />
      <PublicNav theme={theme} locale={locale} onThemeChange={setTheme} onLocaleChange={setLocale} />
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-[104px] lg:grid-cols-[0.85fr_1.15fr]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
          <p className="section-label mb-5">{t.eyebrow}</p>
          <h1 className="hero-title text-balance">{t.title}</h1>
        </motion.div>
        <div>
          <p className="max-w-3xl text-lg leading-8 text-[var(--text2)]">{t.body}</p>
          <div className="mt-10 grid gap-4">
            {t.cards.map(([title, text], index) => {
              const Icon = icons[index] ?? Layers3;
              return (
                <motion.div key={title} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30, delay: index * 0.05 }}>
                  <Card className="grid gap-5 p-6 sm:grid-cols-[48px_1fr]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface2)] text-[var(--accent)]">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h2 className="font-serif-display text-4xl">{title}</h2>
                      <p className="mt-3 leading-7 text-[var(--text2)]">{text}</p>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
