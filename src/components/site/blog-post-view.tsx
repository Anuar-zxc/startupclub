"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BlogCTA } from "@/components/site/blog-cta";
import { NoiseBg } from "@/components/site/noise-bg";
import { PublicNav } from "@/components/site/nav";
import { Badge } from "@/components/ui/badge";
import { type BlogPostMeta, formatPostDate } from "@/lib/blog/types";

type Locale = "ru" | "kz" | "en";
type PublicTheme = "light" | "dark";

type BlogPostViewProps = {
  post: BlogPostMeta;
  content: string;
};

function renderContent(content: string) {
  const lines = content.split("\n").map((line) => line.trim()).filter(Boolean);

  return lines.map((line) => {
    if (line.startsWith("## ")) {
      return <h2 key={line} className="mt-10 font-serif-display text-4xl leading-tight text-[var(--text)]">{line.replace(/^## /, "")}</h2>;
    }

    if (line.startsWith("- ")) {
      return <li key={line} className="ml-5 list-disc leading-8 text-[var(--text2)]">{line.replace(/^- /, "")}</li>;
    }

    return <p key={line} className="mt-6 text-lg leading-9 text-[var(--text2)]">{line}</p>;
  });
}

export function BlogPostView({ post, content }: BlogPostViewProps) {
  const [locale, setLocale] = useState<Locale>("ru");
  const [theme, setTheme] = useState<PublicTheme>("light");
  const isDark = theme === "dark";
  const renderedContent = useMemo(() => renderContent(content), [content]);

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
      <article className="mx-auto max-w-4xl px-5 py-[96px]">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text2)] transition hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
          <ArrowLeft size={16} /> Назад в блог
        </Link>
        <div className="mt-10">
          {post.tag ? <Badge>{post.tag}</Badge> : null}
          <h1 className="mt-6 hero-title max-w-4xl text-balance">{post.title}</h1>
          <div className="mt-5 flex flex-wrap gap-x-3 gap-y-1 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">
            <span>{formatPostDate(post.date)}</span>
            <span>{post.readTime} чтения</span>
          </div>
          <p className="mt-7 max-w-3xl text-xl leading-9 text-[var(--text2)]">{post.excerpt}</p>
        </div>
        <div className="mt-12 border-t border-[var(--border)] pt-8">
          {renderedContent}
        </div>
        <BlogCTA />
      </article>
    </main>
  );
}
