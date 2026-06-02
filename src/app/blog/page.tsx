"use client";

import { motion } from "framer-motion";
import { ArrowRight, BookOpenText } from "lucide-react";
import { useEffect, useState } from "react";
import { PublicNav } from "@/components/site/nav";
import { NoiseBg } from "@/components/site/noise-bg";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type Locale = "ru" | "kz" | "en";
type PublicTheme = "light" | "dark";

const copy = {
  ru: {
    eyebrow: "Блог",
    title: <>Кейсы, заметки и честные <em>разборы</em>.</>,
    body: "Редакционная зона клуба: короткие материалы о питче, рынке, проверке идей и студенческих стартах.",
    read: "Читать",
    posts: [
      ["Как написать питч в одно предложение", "Практичный шаблон для заявки, который не звучит как презентация ради презентации."],
      ["Что ищут ревьюеры", "Как команда клуба смотрит на проблему, рынок, команду и следующий шаг."],
      ["От campus-боли к рыночному сигналу", "Как понять, что проблема шире одного разговора в коридоре."],
    ],
  },
  kz: {
    eyebrow: "Блог",
    title: <>Кейстер, жазбалар және нақты <em>талдаулар</em>.</>,
    body: "Клубтың редакциялық аймағы: питч, нарық, идея тексеру және студенттік стартаптар туралы қысқа материалдар.",
    read: "Оқу",
    posts: [
      ["Бір сөйлемдік питч қалай жазылады", "Өтінімге арналған практикалық үлгі: презентация үшін презентация емес."],
      ["Сарапшылар не іздейді", "Клуб командасы проблемаға, нарыққа, командаға және келесі қадамға қалай қарайды."],
      ["Campus мәселесінен нарық сигналына", "Мәселенің бір дәліздегі әңгімеден кең екенін қалай түсінуге болады."],
    ],
  },
  en: {
    eyebrow: "Blog",
    title: <>Cases, notes and honest <em>breakdowns</em>.</>,
    body: "The club editorial surface: short reads about pitching, market checks, idea validation and student beginnings.",
    read: "Read",
    posts: [
      ["How to write a one-sentence pitch", "A practical application pattern that does not sound like presentation theater."],
      ["What reviewers look for", "How the club team reads problem, market, team and next step."],
      ["From campus pain to market signal", "How to know when a problem is bigger than one hallway conversation."],
    ],
  },
} as const;

export default function BlogPage() {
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
      <section className="mx-auto max-w-5xl px-5 py-[104px]">
        <p className="section-label mb-5">{t.eyebrow}</p>
        <h1 className="hero-title text-balance">{t.title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--text2)]">{t.body}</p>
        <div className="mt-12 grid gap-4">
          {t.posts.map(([title, text], index) => (
            <motion.article key={title} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30, delay: index * 0.05 }}>
              <Card className="grid gap-5 p-6 sm:grid-cols-[1fr_auto] sm:items-end">
                <div>
                  <Badge><BookOpenText size={13} /> MDX</Badge>
                  <h2 className="mt-8 font-serif-display text-4xl">{title}</h2>
                  <p className="mt-3 leading-7 text-[var(--text2)]">{text}</p>
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)]">{t.read} <ArrowRight size={15} /></span>
              </Card>
            </motion.article>
          ))}
        </div>
      </section>
    </main>
  );
}
