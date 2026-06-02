"use client";

import { useEffect, useState } from "react";
import { PublicNav } from "@/components/site/nav";
import { NoiseBg } from "@/components/site/noise-bg";
import { PublicEventsList } from "@/components/site/public-events-list";

type Locale = "ru" | "kz" | "en";
type PublicTheme = "light" | "dark";

const copy = {
  ru: {
    eyebrow: "События",
    title: <>Комнаты для <em>ускорения</em>.</>,
    body: "Demo Day, воркшопы, office hours и встречи, которые помогают идеям выйти из черновика.",
  },
  kz: {
    eyebrow: "Іс-шаралар",
    title: <>Жобаны <em>жылдамдататын</em> кездесулер.</>,
    body: "Demo Day, воркшоптар, office hours және идеяны черновиктен шығаруға көмектесетін кездесулер.",
  },
  en: {
    eyebrow: "Events",
    title: <>Rooms for <em>momentum</em>.</>,
    body: "Demo Day, workshops, office hours and meetings that help ideas leave the draft stage.",
  },
} as const;

export default function EventsPage() {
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
      <section className="mx-auto max-w-7xl px-5 py-[104px]">
        <p className="section-label mb-5">{t.eyebrow}</p>
        <h1 className="hero-title max-w-4xl text-balance">{t.title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--text2)]">{t.body}</p>
        <PublicEventsList locale={locale} />
      </section>
    </main>
  );
}
