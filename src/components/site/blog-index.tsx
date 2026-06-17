"use client";

import { ArrowRight, BookOpenText } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PublicNav } from "@/components/site/nav";
import { NoiseBg } from "@/components/site/noise-bg";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { type BlogPostMeta, formatPostDate } from "@/lib/blog/types";

type Locale = "ru" | "kz" | "en";
type PublicTheme = "light" | "dark";
type BlogTag = "Все" | "Питч" | "Ревью" | "Рынок" | "Кейсы";

const tags: BlogTag[] = ["Все", "Питч", "Ревью", "Рынок", "Кейсы"];

const copy = {
  ru: {
    eyebrow: "Блог",
    title: <>Кейсы, заметки и честные <em>разборы</em>.</>,
    body: "Редакционная зона клуба: короткие материалы о питче, рынке, проверке идей и студенческих стартах.",
    read: "Читать",
    empty: "Пока нет материалов в этой теме.",
  },
  kz: {
    eyebrow: "Блог",
    title: <>Кейстер, жазбалар және нақты <em>талдаулар</em>.</>,
    body: "Клубтың редакциялық аймағы: питч, нарық, идея тексеру және студенттік стартаптар туралы қысқа материалдар.",
    read: "Оқу",
    empty: "Бұл тақырыпта әзірге материал жоқ.",
  },
  en: {
    eyebrow: "Blog",
    title: <>Cases, notes and honest <em>breakdowns</em>.</>,
    body: "The club editorial surface: short reads about pitching, market checks, idea validation and student beginnings.",
    read: "Read",
    empty: "No posts in this topic yet.",
  },
} as const;

type BlogIndexProps = {
  posts: BlogPostMeta[];
};

export function BlogIndex({ posts }: BlogIndexProps) {
  const [locale, setLocale] = useState<Locale>("ru");
  const [theme, setTheme] = useState<PublicTheme>("light");
  const [activeTag, setActiveTag] = useState<BlogTag>("Все");
  const isDark = theme === "dark";
  const t = copy[locale];

  const visiblePosts = useMemo(() => {
    if (activeTag === "Все") return posts;
    return posts.filter((post) => post.tag === activeTag);
  }, [activeTag, posts]);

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
      <section className="mx-auto max-w-6xl px-5 py-[104px]">
        <p className="section-label mb-5">{t.eyebrow}</p>
        <h1 className="hero-title max-w-5xl text-balance">{t.title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--text2)]">{t.body}</p>

        <div className="mt-10 flex gap-2 overflow-x-auto pb-2" aria-label="Фильтр статей по тегу">
          {tags.map((tag) => {
            const active = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTag(tag)}
                className={`h-10 shrink-0 rounded-[8px] border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_12px_28px_rgba(47,92,229,0.22)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text2)] hover:border-[var(--border2)] hover:text-[var(--text)]"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid gap-4">
          {visiblePosts.length > 0 ? (
            visiblePosts.map((post, index) => (
              <motion.article
                key={post.slug}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -3 }}
                transition={{ type: "spring", stiffness: 400, damping: 30, delay: index * 0.04 }}
              >
                <Link href={`/blog/${post.slug}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                  <Card className="grid gap-7 p-6 transition-colors hover:border-[var(--border2)] hover:shadow-[0_22px_70px_rgba(26,26,24,0.12)] sm:grid-cols-[1fr_auto] sm:items-end">
                    <div>
                      <h2 className="font-serif-display text-4xl leading-tight">{post.title}</h2>
                      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">
                        <span>{formatPostDate(post.date)}</span>
                        <span>{post.readTime} чтения</span>
                      </div>
                      <p className="line-clamp-2 mt-3 max-w-3xl leading-7 text-[var(--text2)]">{post.excerpt}</p>
                      {post.tag ? (
                        <div className="mt-5">
                          <Badge><BookOpenText size={13} /> {post.tag}</Badge>
                        </div>
                      ) : null}
                    </div>
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">{t.read} <ArrowRight size={15} /></span>
                  </Card>
                </Link>
              </motion.article>
            ))
          ) : (
            <Card className="p-8 text-[var(--text2)]">{t.empty}</Card>
          )}
        </div>
      </section>
    </main>
  );
}
