"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Clock3, ExternalLink, Layers3, Search, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { LearningMaterialCategory } from "@prisma/client";
import { NoiseBg } from "@/components/site/noise-bg";
import { PublicNav } from "@/components/site/nav";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  defaultLearningMaterials,
  materialCategoryLabels,
  materialFormatLabels,
  materialLevelLabels,
  type LearningMaterialView,
} from "@/lib/materials/default-materials";

type Locale = "ru" | "kz" | "en";
type PublicTheme = "light" | "dark";
type FilterValue = "ALL" | LearningMaterialCategory;

const categories = ["ALL", ...Object.keys(materialCategoryLabels)] as FilterValue[];

const copy = {
  ru: {
    eyebrow: "Библиотека клуба",
    title: <>Материалы, которые помогают идее стать <em>сильнее</em>.</>,
    body: "Лекции, чеклисты, видео и подборки по маркетингу, IT, финансам, продукту и инвестициям. Это рабочая полка знаний для студентов, которые строят первые проекты.",
    search: "Найти материал, тег или автора",
    all: "Все",
    featured: "В фокусе",
    open: "Открыть",
    empty: "Ничего не найдено. Попробуйте другой запрос или категорию.",
    fallback: "Показаны стартовые материалы. После подключения базы админ сможет управлять библиотекой из панели.",
  },
  kz: {
    eyebrow: "Клуб кітапханасы",
    title: <>Идеяны <em>күшейтетін</em> материалдар.</>,
    body: "Маркетинг, IT, қаржы, өнім және инвестиция бойынша лекциялар, чеклистер, видео және пайдалы жинақтар.",
    search: "Материал, тег немесе автор іздеу",
    all: "Барлығы",
    featured: "Фокуста",
    open: "Ашу",
    empty: "Ештеңе табылмады. Басқа сұрау немесе категория таңдаңыз.",
    fallback: "Қазір бастапқы материалдар көрсетілді. База қосылғаннан кейін админ панельден басқара алады.",
  },
  en: {
    eyebrow: "Club library",
    title: <>Materials that make an idea <em>stronger</em>.</>,
    body: "Lectures, checklists, videos and resources across marketing, IT, finance, product and fundraising for students building their first projects.",
    search: "Search material, tag or author",
    all: "All",
    featured: "Featured",
    open: "Open",
    empty: "No materials found. Try another query or category.",
    fallback: "Showing starter materials. After database setup, admins can manage the library from the panel.",
  },
} as const;

type MaterialsResponse =
  | {
      materials: LearningMaterialView[];
      source: "database" | "fallback";
      warning?: string;
    }
  | {
      error: string;
    };

async function parseMaterialsResponse(response: Response): Promise<MaterialsResponse> {
  return (await response.json()) as MaterialsResponse;
}

function categoryLabel(category: FilterValue, locale: Locale, allLabel: string) {
  if (category === "ALL") {
    return allLabel;
  }

  if (locale === "en") {
    const enLabels: Record<LearningMaterialCategory, string> = {
      MARKETING: "Marketing",
      IT: "IT",
      FINANCE: "Finance",
      PRODUCT: "Product",
      SALES: "Sales",
      LEGAL: "Legal",
      FUNDRAISING: "Fundraising",
      OPERATIONS: "Operations",
      OTHER: "Other",
    };
    return enLabels[category];
  }

  if (locale === "kz") {
    const kzLabels: Record<LearningMaterialCategory, string> = {
      MARKETING: "Маркетинг",
      IT: "IT",
      FINANCE: "Қаржы",
      PRODUCT: "Өнім",
      SALES: "Сату",
      LEGAL: "Құқық",
      FUNDRAISING: "Инвестиция",
      OPERATIONS: "Операциялар",
      OTHER: "Басқа",
    };
    return kzLabels[category];
  }

  return materialCategoryLabels[category];
}

export default function MaterialsPage() {
  const [locale, setLocale] = useState<Locale>("ru");
  const [theme, setTheme] = useState<PublicTheme>("light");
  const [materials, setMaterials] = useState<LearningMaterialView[]>(defaultLearningMaterials);
  const [filter, setFilter] = useState<FilterValue>("ALL");
  const [query, setQuery] = useState("");
  const [source, setSource] = useState<"database" | "fallback">("fallback");
  const isDark = theme === "dark";
  const t = copy[locale];

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("sdu-public-theme");
    const savedLocale = window.localStorage.getItem("sdu-locale");
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
    if (savedLocale === "ru" || savedLocale === "kz" || savedLocale === "en") setLocale(savedLocale);
  }, []);

  useEffect(() => {
    async function loadMaterials() {
      const params = new URLSearchParams();
      if (filter !== "ALL") {
        params.set("category", filter);
      }

      const response = await fetch(`/api/materials${params.size ? `?${params.toString()}` : ""}`, { cache: "no-store" });
      const payload = await parseMaterialsResponse(response);
      if ("error" in payload) {
        return;
      }

      setMaterials(payload.materials);
      setSource(payload.source);
    }

    void loadMaterials();
  }, [filter]);

  const visibleMaterials = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return materials.filter((material) => {
      const haystack = [material.title, material.description, material.author ?? "", material.category, material.format, material.level, material.tags.join(" ")].join(" ").toLowerCase();
      return normalized.length === 0 || haystack.includes(normalized);
    });
  }, [materials, query]);

  const featuredMaterial = visibleMaterials.find((material) => material.featured) ?? visibleMaterials[0] ?? defaultLearningMaterials[0];

  return (
    <main data-theme={isDark ? "public-dark" : undefined} className="paper-grain min-h-screen overflow-hidden bg-[var(--bg)] text-[var(--text)] transition-colors duration-300">
      <NoiseBg />
      <PublicNav theme={theme} locale={locale} onThemeChange={setTheme} onLocaleChange={setLocale} />

      <section className="mx-auto max-w-7xl px-5 pb-14 pt-16 sm:pt-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} className="grid gap-8 lg:grid-cols-[1fr_0.72fr] lg:items-end">
          <div>
            <p className="section-label mb-5">{t.eyebrow}</p>
            <h1 className="hero-title max-w-5xl text-balance">{t.title}</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[var(--text2)] sm:text-lg">{t.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/meet" variant="secondary">Запросить встречу</ButtonLink>
            </div>
          </div>
          <Card className="relative overflow-hidden p-5">
            <div className={`absolute -right-12 -top-16 h-48 w-56 rounded-[10px] blur-2xl ${isDark ? "bg-emerald-400/15" : "bg-[#C9F6DF]"}`} />
            <p className="section-label mb-5">{t.featured}</p>
            <div className="relative z-10">
              <div className="mb-6 flex flex-wrap gap-2">
                <Badge>{categoryLabel(featuredMaterial.category, locale, t.all)}</Badge>
                <Badge>{materialFormatLabels[featuredMaterial.format]}</Badge>
                <Badge>{materialLevelLabels[featuredMaterial.level]}</Badge>
              </div>
              <h2 className="font-serif-display text-5xl leading-none">{featuredMaterial.title}</h2>
              <p className="mt-4 text-sm leading-6 text-[var(--text2)]">{featuredMaterial.description}</p>
              <div className="mt-6 flex items-center gap-3 text-sm text-[var(--text2)]">
                <Clock3 size={16} />
                <span>{featuredMaterial.duration ?? "Self-paced"}</span>
              </div>
            </div>
          </Card>
        </motion.div>

        {source === "fallback" ? <p className="mt-8 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-6 text-[var(--text2)]">{t.fallback}</p> : null}
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-[112px]">
        <div className="sticky top-[73px] z-30 -mx-5 border-y border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] px-5 py-4 backdrop-blur-xl">
          <div className="mx-auto grid max-w-7xl gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text3)]" size={17} />
              <Input aria-label={t.search} className="pl-10" placeholder={t.search} value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <div className="flex gap-2 overflow-x-auto" aria-label="Material categories">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={filter === category}
                  onClick={() => setFilter(category)}
                  className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-[8px] border px-3 font-mono-label text-[10px] uppercase tracking-[0.12em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${filter === category ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] bg-[var(--surface)] text-[var(--text2)] hover:border-[var(--border2)] hover:text-[var(--text)]"}`}
                >
                  {category === "ALL" ? <Layers3 size={14} /> : null}
                  {categoryLabel(category, locale, t.all)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visibleMaterials.map((material, index) => (
              <motion.article key={material.id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30, delay: index * 0.03 }}>
                <Card className="group relative h-full min-h-[360px] overflow-hidden p-5 transition-colors hover:border-[var(--border2)]">
                  <div className={`absolute right-0 top-0 h-44 w-48 rounded-bl-[10px] opacity-75 blur-2xl ${material.category === "FINANCE" ? "bg-[#FFE98A]" : material.category === "IT" ? "bg-[#BDE7FF]" : material.category === "MARKETING" ? "bg-[#FBCFE8]" : "bg-[#C9F6DF]"}`} />
                  <div className="relative z-10 flex flex-wrap gap-2">
                    <Badge>{categoryLabel(material.category, locale, t.all)}</Badge>
                    <Badge>{materialFormatLabels[material.format]}</Badge>
                    <Badge>{materialLevelLabels[material.level]}</Badge>
                  </div>
                  <div className="relative z-10 mt-14">
                    <BookOpen className="mb-8 text-[var(--accent)]" size={22} />
                    <h2 className="font-serif-display text-4xl leading-none">{material.title}</h2>
                    <p className="mt-4 text-sm leading-6 text-[var(--text2)]">{material.description}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {material.tags.map((tag) => <Badge key={tag} className="bg-transparent">{tag}</Badge>)}
                    </div>
                  </div>
                  <div className="relative z-10 mt-8 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                    <div className="text-sm text-[var(--text2)]">{material.author ?? "SDU Startup Club"} · {material.duration ?? "Self-paced"}</div>
                    {material.sourceUrl ? (
                      <a href={material.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text2)] transition hover:border-[var(--border2)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]" aria-label={`${t.open}: ${material.title}`}>
                        <ExternalLink size={16} />
                      </a>
                    ) : null}
                  </div>
                </Card>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {visibleMaterials.length === 0 ? (
          <Card className="mt-8 p-10 text-center">
            <Sparkles className="mx-auto mb-5 text-[var(--accent)]" size={24} />
            <p className="text-[var(--text2)]">{t.empty}</p>
          </Card>
        ) : null}
      </section>
    </main>
  );
}
