"use client";

import { Bell, CalendarDays, LogOut, Moon, Sparkles, Sun } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SearchOverlay } from "@/components/site/search-overlay";
import { ButtonLink } from "@/components/ui/button";

type PublicNavProps = {
  theme?: "light" | "dark";
  locale?: "ru" | "kz" | "en";
  onThemeChange?: (theme: "light" | "dark") => void;
  onLocaleChange?: (locale: "ru" | "kz" | "en") => void;
};

const navLabels = {
  ru: { projects: "Проекты", events: "События", meet: "Встреча", materials: "Материалы", members: "Участники", about: "О клубе", blog: "Блог", login: "Войти" },
  kz: { projects: "Жобалар", events: "Іс-шаралар", meet: "Кездесу", materials: "Материалдар", members: "Мүшелер", about: "Клуб", blog: "Блог", login: "Кіру" },
  en: { projects: "Projects", events: "Events", meet: "Meeting", materials: "Materials", members: "Members", about: "About", blog: "Blog", login: "Sign in" },
} as const;

const locales = ["ru", "kz", "en"] as const;
const navItems = [
  ["projects", "/projects"],
  ["events", "/events"],
  ["meet", "/meet"],
  ["materials", "/materials"],
  ["members", "/members"],
  ["about", "/about"],
  ["blog", "/blog"],
] as const;

export function PublicNav({ theme = "light", locale = "ru", onThemeChange, onLocaleChange }: PublicNavProps) {
  const [activeTheme, setActiveTheme] = useState<"light" | "dark">(theme);
  const [activeLocale, setActiveLocale] = useState<"ru" | "kz" | "en">(locale);
  const nextTheme = activeTheme === "light" ? "dark" : "light";
  const labels = navLabels[activeLocale];

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("sdu-public-theme");
    const savedLocale = window.localStorage.getItem("sdu-locale");
    const resolvedTheme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : theme;
    const resolvedLocale = savedLocale === "ru" || savedLocale === "kz" || savedLocale === "en" ? savedLocale : locale;
    setActiveTheme(resolvedTheme);
    setActiveLocale(resolvedLocale);
    if (resolvedTheme === "dark") {
      document.documentElement.dataset.theme = "public-dark";
    } else {
      delete document.documentElement.dataset.theme;
    }
  }, [locale, theme]);

  function changeTheme(nextValue: "light" | "dark") {
    setActiveTheme(nextValue);
    window.localStorage.setItem("sdu-public-theme", nextValue);
    if (nextValue === "dark") {
      document.documentElement.dataset.theme = "public-dark";
    } else {
      delete document.documentElement.dataset.theme;
    }
    onThemeChange?.(nextValue);
  }

  function changeLocale(nextValue: "ru" | "kz" | "en") {
    setActiveLocale(nextValue);
    window.localStorage.setItem("sdu-locale", nextValue);
    onLocaleChange?.(nextValue);
  }

  return (
    <>
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_90%,transparent)] shadow-[0_12px_38px_rgba(16,24,39,0.06)] backdrop-blur-2xl">
        <nav className="mx-auto grid max-w-7xl gap-3 px-4 py-3 md:grid-cols-[auto_1fr_auto] md:items-center md:px-5">
          <Link className="flex items-center gap-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]" href="/">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] shadow-[0_10px_24px_rgba(47,92,229,0.16),inset_0_1px_0_rgba(255,255,255,0.7)]">
              <Sparkles size={16} />
            </span>
            SDU Startup Club
          </Link>
          <div className="order-3 flex gap-1 overflow-x-auto rounded-[10px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_72%,transparent)] p-1 text-sm text-[var(--text2)] md:order-none md:mx-auto md:w-auto md:max-w-full md:border-0 md:bg-transparent md:p-0">
            {navItems.map(([key, href]) => (
              <Link
                key={key}
                className="shrink-0 rounded-[8px] px-3 py-2 transition hover:bg-[var(--surface)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] md:px-2 md:py-1"
                href={href}
              >
                {labels[key]}
              </Link>
            ))}
          </div>
          <div className="absolute right-4 top-3 flex items-center gap-2 md:static md:justify-end">
            <div className="hidden items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-1 shadow-[0_8px_20px_rgba(16,24,39,0.06)] sm:flex" aria-label="Language selector">
              {locales.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={activeLocale === item}
                  aria-current={activeLocale === item ? "true" : undefined}
                  onClick={() => changeLocale(item)}
                  className={`h-7 rounded-[6px] px-2 font-mono-label text-[10px] uppercase tracking-[0.12em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${activeLocale === item ? "bg-[var(--accent)] font-semibold text-white opacity-100" : "text-[var(--text2)] opacity-45 hover:text-[var(--text)] hover:opacity-100"}`}
                >
                  {item}
                </button>
              ))}
            </div>
            <SearchOverlay />
            <button
              type="button"
              aria-label={activeTheme === "light" ? "Включить темную тему" : "Включить светлую тему"}
              onClick={() => changeTheme(nextTheme)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text2)] shadow-[0_8px_20px_rgba(16,24,39,0.07),inset_0_1px_0_rgba(255,255,255,0.58)] transition hover:-translate-y-0.5 hover:border-[var(--border2)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {activeTheme === "light" ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <ButtonLink href="/auth" className="hidden h-9 sm:inline-flex">{labels.login}</ButtonLink>
            <ButtonLink href="/meet" variant="success" className="h-9 px-3 sm:hidden" aria-label={labels.meet}><CalendarDays size={16} /></ButtonLink>
          </div>
        </nav>
      </header>
      <div className="h-[118px] md:h-[73px]" aria-hidden />
    </>
  );
}

export function DashboardNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <a className="flex items-center gap-2 text-sm font-medium" href="/dashboard">
          <Sparkles size={18} />
          SDU SC
        </a>
        <div className="flex items-center gap-2">
          <ButtonLink href="/submit" variant="success" className="h-9">Подать идею</ButtonLink>
          <button className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)]">
            <Bell size={16} />
          </button>
          <form action="/api/auth/logout" method="post">
            <button className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)]">
              <LogOut size={16} />
            </button>
          </form>
        </div>
      </nav>
    </header>
  );
}
