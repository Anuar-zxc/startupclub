"use client";

import { useEffect, useState } from "react";
import { MeetingRequestCalendar } from "@/components/site/meeting-request-calendar";
import { NoiseBg } from "@/components/site/noise-bg";
import { PublicNav } from "@/components/site/nav";

type Locale = "ru" | "kz" | "en";
type PublicTheme = "light" | "dark";

export default function MeetPage() {
  const [locale, setLocale] = useState<Locale>("ru");
  const [theme, setTheme] = useState<PublicTheme>("light");
  const isDark = theme === "dark";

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
        <MeetingRequestCalendar locale={locale} />
      </section>
    </main>
  );
}
