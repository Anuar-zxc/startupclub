"use client";

import { ArrowRight, BrainCircuit, CheckCircle2, Filter, Search, Sparkles, UsersRound } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { PublicNav } from "@/components/site/nav";
import { NoiseBg } from "@/components/site/noise-bg";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Locale = "ru" | "kz" | "en";
type PublicTheme = "light" | "dark";
type ProjectStatus = "reviewing" | "feedback" | "meeting" | "mvp" | "invested";
type ProjectNeed = "mentor" | "team" | "investment" | "legal" | "media";

type Project = {
  name: string;
  category: string;
  status: ProjectStatus;
  stage: string;
  summary: Record<Locale, string>;
  founder: string;
  progress: number;
  signal: number;
  team: number;
  next: Record<Locale, string>;
  needs: ProjectNeed[];
  color: string;
};

const filters = ["all", "reviewing", "feedback", "meeting", "mvp", "invested"] as const;
type FilterValue = (typeof filters)[number];

const copy = {
  ru: {
    eyebrow: "Публичные проекты",
    title: <>Живая витрина проектов, которые уже <em>двигаются</em>.</>,
    body: "Не просто карточки. Смотри стадию, сигнал рынка, потребности команды и следующий шаг каждого студенческого стартапа.",
    submit: "Подать идею",
    admin: "Управлять событиями",
    search: "Найти проект, категорию или основателя",
    all: "Все",
    label: "Фильтр",
    featured: "Проект в фокусе",
    marketSignal: "Сигнал рынка",
    readiness: "Готовность",
    team: "Команда",
    next: "Следующий шаг",
    needs: "Нужно от клуба",
    empty: "Ничего не найдено. Попробуй другой фильтр.",
    stats: ["6 активных проектов", "4 встречи на неделе", "2 проекта с MVP"],
    statuses: {
      reviewing: "На проверке",
      feedback: "Фидбек готов",
      meeting: "Встреча",
      mvp: "MVP готов",
      invested: "В программе",
    },
    needLabels: {
      mentor: "Менторство",
      team: "Команда",
      investment: "Инвестиции",
      legal: "Юр. помощь",
      media: "Медиа",
    },
  },
  kz: {
    eyebrow: "Ашық жобалар",
    title: <>Қазірдің өзінде <em>қозғалып жатқан</em> жобалар витринасы.</>,
    body: "Бұл жай карточкалар емес. Әр студенттік стартаптың кезеңін, нарық сигналын, команда қажеттілігін және келесі қадамын көріңіз.",
    submit: "Идея жіберу",
    admin: "Іс-шараларды басқару",
    search: "Жоба, категория немесе негізін қалаушы",
    all: "Барлығы",
    label: "Сүзгі",
    featured: "Фокустағы жоба",
    marketSignal: "Нарық сигналы",
    readiness: "Дайындық",
    team: "Команда",
    next: "Келесі қадам",
    needs: "Клубтан қажет",
    empty: "Ештеңе табылмады. Басқа сүзгіні таңдаңыз.",
    stats: ["6 белсенді жоба", "аптада 4 кездесу", "MVP бар 2 жоба"],
    statuses: {
      reviewing: "Тексеруде",
      feedback: "Пікір дайын",
      meeting: "Кездесу",
      mvp: "MVP дайын",
      invested: "Бағдарламада",
    },
    needLabels: {
      mentor: "Менторлық",
      team: "Команда",
      investment: "Инвестиция",
      legal: "Заң көмегі",
      media: "Медиа",
    },
  },
  en: {
    eyebrow: "Public projects",
    title: <>A living shelf of projects already <em>in motion</em>.</>,
    body: "Not a flat gallery. See stage, market signal, team needs and the next move for each student startup.",
    submit: "Submit idea",
    admin: "Manage events",
    search: "Search project, category or founder",
    all: "All",
    label: "Filter",
    featured: "Featured project",
    marketSignal: "Market signal",
    readiness: "Readiness",
    team: "Team",
    next: "Next move",
    needs: "Needs from club",
    empty: "No projects found. Try another filter.",
    stats: ["6 active projects", "4 meetings this week", "2 MVP-stage teams"],
    statuses: {
      reviewing: "Reviewing",
      feedback: "Feedback ready",
      meeting: "Meeting",
      mvp: "MVP ready",
      invested: "In program",
    },
    needLabels: {
      mentor: "Mentorship",
      team: "Team search",
      investment: "Investment",
      legal: "Legal help",
      media: "Media",
    },
  },
} as const;

const projects: Project[] = [
  {
    name: "Alem Tutor",
    category: "EdTech",
    status: "feedback",
    stage: "Beta",
    summary: {
      ru: "AI-тьютор для первокурсников SDU по calculus и discrete math с короткими проверками понимания.",
      kz: "SDU бірінші курс студенттеріне calculus және discrete math бойынша қысқа тексерістері бар AI-тьютор.",
      en: "An AI tutor for first-year calculus and discrete math with quick comprehension checks.",
    },
    founder: "Aigerim S.",
    progress: 74,
    signal: 86,
    team: 4,
    next: {
      ru: "Собрать пилот на 40 студентов и подготовить демо для менторов.",
      kz: "40 студентке пилот жинап, менторларға демо дайындау.",
      en: "Run a 40-student pilot and prepare a mentor demo.",
    },
    needs: ["mentor", "media"],
    color: "bg-[#C9F6DF]",
  },
  {
    name: "Dormly",
    category: "Campus Ops",
    status: "meeting",
    stage: "MVP",
    summary: {
      ru: "Портал для общежития: заявки на ремонт, объявления, комнаты и прозрачный статус обращений.",
      kz: "Жатақхана порталы: жөндеу өтінімдері, хабарландырулар, бөлмелер және өтінім статусы.",
      en: "A dorm portal for maintenance requests, announcements, rooms and transparent issue status.",
    },
    founder: "Dias K.",
    progress: 61,
    signal: 78,
    team: 3,
    next: {
      ru: "Провести встречу с администрацией кампуса и согласовать тестовый поток.",
      kz: "Кампус әкімшілігімен кездесіп, тест процесін келісу.",
      en: "Meet campus operations and agree on a test workflow.",
    },
    needs: ["legal", "mentor"],
    color: "bg-[#FFE98A]",
  },
  {
    name: "Green Canteen",
    category: "GreenTech",
    status: "reviewing",
    stage: "Idea",
    summary: {
      ru: "Система отслеживания пищевых отходов в столовой с наградами для студентов и прозрачной аналитикой.",
      kz: "Асханадағы тағам қалдығын бақылау, студент марапаты және ашық аналитика жүйесі.",
      en: "Food waste tracking for dining halls with student rewards and transparent analytics.",
    },
    founder: "Madina T.",
    progress: 39,
    signal: 64,
    team: 2,
    next: {
      ru: "Проверить доступ к данным столовой и уточнить экономику пилота.",
      kz: "Асхана деректеріне қолжетімділікті тексеріп, пилот экономикасын нақтылау.",
      en: "Validate dining data access and sharpen pilot economics.",
    },
    needs: ["team", "mentor"],
    color: "bg-[#D8EBFF]",
  },
  {
    name: "Qadam AI",
    category: "Career",
    status: "mvp",
    stage: "MVP",
    summary: {
      ru: "Тренажер интервью на казахском языке для студентов, которые готовятся к первой работе.",
      kz: "Алғашқы жұмысқа дайындалып жүрген студенттерге қазақ тіліндегі интервью тренажері.",
      en: "Kazakh-language interview practice for students preparing for their first job.",
    },
    founder: "Nursultan A.",
    progress: 82,
    signal: 91,
    team: 5,
    next: {
      ru: "Запустить неделю открытых практик и собрать conversion после mock interviews.",
      kz: "Ашық practice аптасын өткізіп, mock interview кейін conversion жинау.",
      en: "Launch an open practice week and measure conversion after mock interviews.",
    },
    needs: ["media", "investment"],
    color: "bg-[#BDE7FF]",
  },
  {
    name: "MedRoute",
    category: "HealthTech",
    status: "invested",
    stage: "Revenue",
    summary: {
      ru: "Навигация по клиникам и анализам для студентов, которым нужно быстро понять маршрут лечения.",
      kz: "Емдеу маршрутын тез түсінгісі келетін студенттерге клиника және анализ навигациясы.",
      en: "Clinic and diagnostics navigation for students who need a clear care route fast.",
    },
    founder: "Arman Y.",
    progress: 93,
    signal: 88,
    team: 6,
    next: {
      ru: "Подготовить investor memo и список клиник для партнерского пилота.",
      kz: "Investor memo және серіктес пилотқа клиникалар тізімін дайындау.",
      en: "Prepare an investor memo and clinic list for a partner pilot.",
    },
    needs: ["investment", "legal"],
    color: "bg-[#FFD6A5]",
  },
  {
    name: "SkillBridge",
    category: "B2B SaaS",
    status: "feedback",
    stage: "Beta",
    summary: {
      ru: "Платформа микро-стажировок между студентами SDU и локальными командами на короткие задачи.",
      kz: "SDU студенттері мен жергілікті командалар арасындағы қысқа тапсырмаларға micro-internship платформасы.",
      en: "A micro-internship platform connecting SDU students with local teams for short scoped work.",
    },
    founder: "Elina R.",
    progress: 67,
    signal: 73,
    team: 4,
    next: {
      ru: "Разделить supply/demand метрики и переписать onboarding для компаний.",
      kz: "Supply/demand метрикаларын бөліп, компанияларға onboarding жаңарту.",
      en: "Split supply/demand metrics and rewrite company onboarding.",
    },
    needs: ["team", "mentor"],
    color: "bg-[#FBCFE8]",
  },
];

export default function ProjectsPage() {
  const [locale, setLocale] = useState<Locale>("ru");
  const [theme, setTheme] = useState<PublicTheme>("light");
  const [filter, setFilter] = useState<FilterValue>("all");
  const [query, setQuery] = useState("");
  const isDark = theme === "dark";
  const t = copy[locale];

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("sdu-public-theme");
    const savedLocale = window.localStorage.getItem("sdu-locale");
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
    if (savedLocale === "ru" || savedLocale === "kz" || savedLocale === "en") setLocale(savedLocale);
  }, []);

  const visibleProjects = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesFilter = filter === "all" || project.status === filter;
      const haystack = `${project.name} ${project.category} ${project.founder} ${project.summary[locale]}`.toLowerCase();
      return matchesFilter && (normalized.length === 0 || haystack.includes(normalized));
    });
  }, [filter, locale, query]);

  const featured = visibleProjects[0] ?? projects[0];

  function changeTheme(nextTheme: PublicTheme) {
    setTheme(nextTheme);
    window.localStorage.setItem("sdu-public-theme", nextTheme);
  }

  function changeLocale(nextLocale: Locale) {
    setLocale(nextLocale);
    window.localStorage.setItem("sdu-locale", nextLocale);
  }

  return (
    <main data-theme={isDark ? "public-dark" : undefined} className="paper-grain min-h-screen overflow-hidden bg-[var(--bg)] text-[var(--text)] transition-colors duration-300">
      <NoiseBg />
      <PublicNav theme={theme} locale={locale} onThemeChange={changeTheme} onLocaleChange={changeLocale} />

      <section className="mx-auto max-w-7xl px-5 pb-14 pt-16 sm:pt-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} className="grid gap-10 lg:grid-cols-[1fr_0.72fr] lg:items-end">
          <div>
            <p className="section-label mb-5">{t.eyebrow}</p>
            <h1 className="hero-title max-w-5xl text-balance">{t.title}</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[var(--text2)] sm:text-lg">{t.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/auth" className="gap-2">{t.submit} <ArrowRight size={16} /></ButtonLink>
              <ButtonLink href="/admin" variant="secondary">{t.admin}</ButtonLink>
            </div>
          </div>
          <Card className="relative overflow-hidden p-5">
            <div className={`absolute -right-10 -top-12 h-40 w-52 rounded-[10px] ${isDark ? "bg-blue-500/15" : "bg-[#BDE7FF]"} blur-2xl`} />
            <p className="section-label mb-5">{t.featured}</p>
            <div className="relative z-10">
              <Badge>{t.statuses[featured.status]}</Badge>
              <h2 className="mt-8 font-serif-display text-5xl leading-none">{featured.name}</h2>
              <p className="mt-4 text-sm leading-6 text-[var(--text2)]">{featured.summary[locale]}</p>
              <SignalBars project={featured} locale={locale} />
            </div>
          </Card>
        </motion.div>

        <div className="mt-12 grid gap-3 md:grid-cols-3">
          {t.stats.map((stat, index) => (
            <motion.div
              key={stat}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 30, delay: 0.08 * index }}
              className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_18px_48px_rgba(15,23,42,0.06)]"
            >
              <p className="font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">0{index + 1}</p>
              <p className="mt-3 font-medium">{stat}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-[112px]">
        <div className="sticky top-[73px] z-30 -mx-5 border-y border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] px-5 py-4 backdrop-blur-xl">
          <div className="mx-auto grid max-w-7xl gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text3)]" size={17} />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} className="h-11 pl-10" aria-label={t.search} />
            </label>
            <div className="flex gap-2 overflow-x-auto" aria-label={t.label}>
              {filters.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={filter === item}
                  onClick={() => setFilter(item)}
                  className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-[8px] border px-3 font-mono-label text-[10px] uppercase tracking-[0.12em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${filter === item ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] bg-[var(--surface)] text-[var(--text2)] hover:border-[var(--border2)] hover:text-[var(--text)]"}`}
                >
                  {item === "all" ? <Filter size={14} /> : null}
                  {item === "all" ? t.all : t.statuses[item]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <AnimatePresence mode="popLayout">
          {visibleProjects.length > 0 ? (
            <motion.div layout className="mt-8 grid gap-4 lg:grid-cols-2">
              {visibleProjects.map((project, index) => (
                <motion.article
                  layout
                  key={project.name}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  whileHover={{ y: -3 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30, delay: index * 0.03 }}
                >
                  <Card className="group relative min-h-[360px] overflow-hidden p-5 transition-colors hover:border-[var(--border2)] hover:shadow-[0_26px_80px_rgba(15,23,42,0.12)]">
                    <div className={`absolute right-0 top-0 h-40 w-48 ${isDark ? "bg-white/5" : project.color} opacity-80 blur-2xl transition group-hover:opacity-100`} />
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        <Badge>{project.category}</Badge>
                        <Badge>{t.statuses[project.status]}</Badge>
                      </div>
                      <span className="font-mono-label text-[10px] uppercase tracking-[0.12em] text-[var(--text3)]">{project.stage}</span>
                    </div>
                    <div className="relative z-10 mt-14 grid gap-7 md:grid-cols-[1fr_170px]">
                      <div>
                        <h2 className="font-serif-display text-5xl leading-none">{project.name}</h2>
                        <p className="mt-4 text-sm leading-6 text-[var(--text2)]">{project.summary[locale]}</p>
                        <div className="mt-6 flex flex-wrap gap-2">
                          {project.needs.map((need) => (
                            <Badge key={need} className="bg-transparent">{t.needLabels[need]}</Badge>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4">
                        <p className="font-mono-label text-[10px] uppercase tracking-[0.12em] text-[var(--text3)]">{t.readiness}</p>
                        <p className="mt-3 font-serif-display text-5xl">{project.progress}%</p>
                        <div className="mt-4 h-2 rounded-[6px] bg-[var(--surface2)]">
                          <motion.div className="h-full rounded-[6px] bg-[var(--accent2)]" initial={{ width: 0 }} whileInView={{ width: `${project.progress}%` }} viewport={{ once: true }} />
                        </div>
                      </div>
                    </div>
                    <div className="relative z-10 mt-8 grid gap-3 md:grid-cols-[0.9fr_1.1fr]">
                      <div className="flex items-center gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3">
                        <UsersRound size={18} className="text-[var(--accent)]" />
                        <span className="text-sm text-[var(--text2)]">{t.team}: <strong className="text-[var(--text)]">{project.team}</strong></span>
                      </div>
                      <div className="flex items-start gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3">
                        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[var(--accent2)]" />
                        <span className="text-sm leading-6 text-[var(--text2)]">{project.next[locale]}</span>
                      </div>
                    </div>
                  </Card>
                </motion.article>
              ))}
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} className="mt-8">
              <Card className="flex min-h-64 items-center justify-center p-8 text-center">
                <div>
                  <Sparkles className="mx-auto mb-5 text-[var(--accent)]" size={24} />
                  <p className="text-[var(--text2)]">{t.empty}</p>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main>
  );
}

function SignalBars({ project, locale }: { project: Project; locale: Locale }) {
  const t = copy[locale];
  return (
    <div className="mt-6 grid gap-3">
      {[
        { label: t.marketSignal, value: project.signal, icon: BrainCircuit },
        { label: t.readiness, value: project.progress, icon: Sparkles },
      ].map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.label}>
            <div className="mb-2 flex items-center justify-between gap-3 text-xs text-[var(--text2)]">
              <span className="flex items-center gap-2"><Icon size={14} /> {item.label}</span>
              <span className="font-mono-label">{item.value}%</span>
            </div>
            <div className="h-2 rounded-[6px] bg-[var(--surface2)]">
              <motion.div className="h-full rounded-[6px] bg-[var(--accent)]" initial={{ width: 0 }} animate={{ width: `${item.value}%` }} transition={{ type: "spring", stiffness: 120, damping: 22 }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
