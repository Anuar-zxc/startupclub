"use client";

import { ArrowDown, ArrowRight, CalendarDays, CheckCircle2, Clock3, FileText, MessageSquareText, ShieldCheck, Sparkles, Users } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CountUp, Reveal, loadContainer, loadItem } from "@/components/site/motion";
import { NoiseBg } from "@/components/site/noise-bg";
import { PublicNav } from "@/components/site/nav";

type PublicTheme = "light" | "dark";
type Locale = "ru" | "kz" | "en";
type DemoMode = "student" | "reviewer" | "admin";

const icons = [ShieldCheck, FileText, MessageSquareText, Users] as const;

const copy = {
  ru: {
    eyebrow: "SDU University · Kaskelen",
    hero: <>Тихая комната, где студенческие <em>идеи</em> становятся настоящими.</>,
    body: "Платформа клуба принимает стартап-идеи через корпоративную почту, помогает собрать контекст, получить фидбек и выйти на встречу с людьми, которые могут сдвинуть проект.",
    flowLine: "Подай идею → получи фидбек за 72ч → встреться с ментором",
    submit: "Подай заявку",
    meet: "Запросить встречу",
    projectsCta: "Смотреть проекты",
    sdulife: "Кабинет клуба находится в SDULife",
    how: "Как это работает",
    pathTitle: "Не форма. Путь с живой фактурой.",
    stats: ["студенческие идеи разобраны", "менторские сессии", "команды готовы к инвестициям"],
    projects: "Проекты клуба",
    shelf: "Живая полка студенческой работы.",
    allProjects: "Все проекты",
    response: "Средний ответ reviewer",
    quote: "“Клуб помог превратить расплывчатую campus-проблему в питч, который не стыдно показать.”",
    founder: "Айгерим, student founder",
    statFallbackQuote: "Клуб помог превратить расплывчатую campus-проблему в питч, который не стыдно показать.",
    statFallbackAuthor: "Айгерим, student founder",
    final: "У вашей идеи должна быть серьёзная первая комната.",
    steps: [
      ["Корпоративная почта", "Вход через SDU email и короткий OTP код."],
      ["Заявка", "Идея, рынок, команда, контакты и питч-дек в одном спокойном процессе."],
      ["Фидбек клуба", "Ревьюер берёт заявку в работу и возвращает конкретные замечания."],
      ["Встреча и рост", "Менторы, календарь, следующие шаги и инвестиционная готовность."],
    ],
  },
  kz: {
    eyebrow: "SDU University · Қаскелең",
    hero: <>Студенттік <em>идеялар</em> шынайы жобаға айналатын тыныш кеңістік.</>,
    body: "Клуб платформасы стартап-идеяларды корпоративтік пошта арқылы қабылдайды, контекст жинауға, пікір алуға және жобаны алға жылжытатын кездесуге шығуға көмектеседі.",
    flowLine: "Идея жібер → 72 сағатта фидбек ал → ментормен кездес",
    submit: "Өтінім беру",
    meet: "Кездесу сұрау",
    projectsCta: "Жобаларды көру",
    sdulife: "Клуб кабинеті SDULife ішінде",
    how: "Қалай жұмыс істейді",
    pathTitle: "Бұл жай форма емес. Бұл нақты қозғалыс жолы.",
    stats: ["студент идеясы қаралды", "ментор сессиясы", "команда инвестицияға дайын"],
    projects: "Клуб жобалары",
    shelf: "Студент жұмыстарының тірі сөресі.",
    allProjects: "Барлық жобалар",
    response: "Reviewer орташа жауабы",
    quote: "“Клуб campus мәселесін сенімді питчке айналдыруға көмектесті.”",
    founder: "Айгерім, student founder",
    statFallbackQuote: "Клуб campus мәселесін сенімді питчке айналдыруға көмектесті.",
    statFallbackAuthor: "Айгерім, student founder",
    final: "Сіздің идеяңызға байыпты алғашқы бөлме керек.",
    steps: [
      ["Корпоративтік пошта", "SDU email арқылы кіру және қысқа OTP код."],
      ["Өтінім", "Идея, нарық, команда, байланыс және питч-дек бір тыныш процесте."],
      ["Клуб пікірі", "Сарапшы өтінімді қарап, нақты ұсыныстар береді."],
      ["Кездесу және өсу", "Менторлар, күнтізбе, келесі қадамдар және инвестицияға дайындық."],
    ],
  },
  en: {
    eyebrow: "SDU University · Kaskelen",
    hero: <>A quieter room for student <em>ideas</em> to become real.</>,
    body: "The club platform accepts startup ideas through university email, helps students frame context, receive feedback, and meet the people who can move a project forward.",
    flowLine: "Submit an idea → get feedback in 72h → meet a mentor",
    submit: "Submit idea",
    meet: "Request meeting",
    projectsCta: "View projects",
    sdulife: "The club office lives inside SDULife",
    how: "How it works",
    pathTitle: "Not a form. A path with texture.",
    stats: ["student ideas reviewed", "mentor sessions", "investment-ready teams"],
    projects: "Club projects",
    shelf: "A living shelf of student work.",
    allProjects: "All projects",
    response: "Average reviewer response",
    quote: "“The club helped us turn a vague campus problem into something we could pitch with confidence.”",
    founder: "Aigerim, student founder",
    statFallbackQuote: "The club helped us turn a vague campus problem into something we could pitch with confidence.",
    statFallbackAuthor: "Aigerim, student founder",
    final: "Your idea deserves a serious first room.",
    steps: [
      ["University email", "Sign in with SDU email and a short OTP code."],
      ["Application", "Idea, market, team, contacts and pitch deck in one calm flow."],
      ["Club feedback", "A reviewer takes the idea and returns specific notes."],
      ["Meeting and growth", "Mentors, calendar, next steps and investment readiness."],
    ],
  },
} as const;

const projects = {
  ru: [
    { name: "Alem Tutor", status: "Фидбек отправлен", detail: "AI-тьютор для первокурсников по calculus и discrete math." },
    { name: "Dormly", status: "Встреча назначена", detail: "Жильё, заявки на ремонт и обновления для студентов campus." },
    { name: "Green Canteen", status: "На проверке", detail: "Отслеживание отходов в столовой с наградами для студентов." },
    { name: "Qadam AI", status: "MVP готов", detail: "Практика интервью на казахском языке для начинающих специалистов." },
  ],
  kz: [
    { name: "Alem Tutor", status: "Пікір жіберілді", detail: "Бірінші курс студенттеріне calculus және discrete math бойынша AI-тьютор." },
    { name: "Dormly", status: "Кездесу белгіленді", detail: "Жатақхана мәселелері, жөндеу өтінімдері және студент жаңартулары." },
    { name: "Green Canteen", status: "Тексеруде", detail: "Асхана қалдығын бақылау және студенттерге арналған марапат жүйесі." },
    { name: "Qadam AI", status: "MVP дайын", detail: "Еңбек жолын бастаған студенттерге қазақ тіліндегі interview practice." },
  ],
  en: [
    { name: "Alem Tutor", status: "Feedback sent", detail: "AI tutoring for first-year calculus and discrete math." },
    { name: "Dormly", status: "Meeting scheduled", detail: "Campus housing issues, maintenance requests and resident updates." },
    { name: "Green Canteen", status: "Reviewing", detail: "Waste tracking for university dining with student rewards." },
    { name: "Qadam AI", status: "MVP ready", detail: "Kazakh-language interview practice for early career students." },
  ],
} as const;

const demoModes = {
  student: {
    label: "Student",
    title: "My startup room",
    meta: "2 active applications",
    accent: "bg-[#BDE7FF]",
    cards: [
      { title: "Alem Tutor", tag: "Feedback ready", color: "bg-[#C9F6DF]", progress: "72%" },
      { title: "Dormly", tag: "Meeting Friday", color: "bg-[#FFE98A]", progress: "54%" },
      { title: "Pitch deck", tag: "PDF uploaded", color: "bg-[#D8EBFF]", progress: "100%" },
    ],
  },
  reviewer: {
    label: "Reviewer",
    title: "Review queue",
    meta: "6 ideas need decisions",
    accent: "bg-[#C9F6DF]",
    cards: [
      { title: "Green Canteen", tag: "Market check", color: "bg-[#D8EBFF]", progress: "48%" },
      { title: "Qadam AI", tag: "MVP ready", color: "bg-[#FFE98A]", progress: "81%" },
      { title: "MedRoute", tag: "Needs feedback", color: "bg-[#BDE7FF]", progress: "35%" },
    ],
  },
  admin: {
    label: "Admin",
    title: "Club operations",
    meta: "events, meetings, mentors",
    accent: "bg-[#FFE98A]",
    cards: [
      { title: "Demo Day", tag: "120 seats", color: "bg-[#C9F6DF]", progress: "89%" },
      { title: "Office hours", tag: "24 seats", color: "bg-[#BDE7FF]", progress: "63%" },
      { title: "Mentor list", tag: "12 active", color: "bg-[#D8EBFF]", progress: "76%" },
    ],
  },
} as const;

const productCopy = {
  ru: {
    labels: { student: "Студент", reviewer: "Ревьюер", admin: "Админ" },
    today: "Сегодня",
    todayText: "Встреча с ментором в 16:00",
    new: "Новое",
    timeline: "Таймлайн",
    timelineItems: ["Отправлено", "Проверка", "Фидбек", "Встреча"],
    eventTitle: "Demo Day",
    eventMeta: "14 июня · Red Hall",
    modes: {
      student: {
        title: "Моя стартап-комната",
        meta: "2 активные заявки",
        cards: [
          { title: "Alem Tutor", tag: "Фидбек готов", progress: "72%" },
          { title: "Dormly", tag: "Встреча в пятницу", progress: "54%" },
          { title: "Pitch deck", tag: "PDF загружен", progress: "100%" },
        ],
      },
      reviewer: {
        title: "Очередь проверки",
        meta: "6 идей ждут решения",
        cards: [
          { title: "Green Canteen", tag: "Проверка рынка", progress: "48%" },
          { title: "Qadam AI", tag: "MVP готов", progress: "81%" },
          { title: "MedRoute", tag: "Нужен фидбек", progress: "35%" },
        ],
      },
      admin: {
        title: "Операции клуба",
        meta: "события, встречи, менторы",
        cards: [
          { title: "Demo Day", tag: "120 мест", progress: "89%" },
          { title: "Office hours", tag: "24 места", progress: "63%" },
          { title: "Менторы", tag: "12 активных", progress: "76%" },
        ],
      },
    },
  },
  kz: {
    labels: { student: "Студент", reviewer: "Сарапшы", admin: "Әкімші" },
    today: "Бүгін",
    todayText: "Ментормен кездесу 16:00",
    new: "Жаңа",
    timeline: "Таймлайн",
    timelineItems: ["Жіберілді", "Тексеру", "Пікір", "Кездесу"],
    eventTitle: "Demo Day",
    eventMeta: "14 маусым · Red Hall",
    modes: {
      student: {
        title: "Менің стартап-бөлмем",
        meta: "2 белсенді өтінім",
        cards: [
          { title: "Alem Tutor", tag: "Пікір дайын", progress: "72%" },
          { title: "Dormly", tag: "Жұмадағы кездесу", progress: "54%" },
          { title: "Pitch deck", tag: "PDF жүктелді", progress: "100%" },
        ],
      },
      reviewer: {
        title: "Тексеру кезегі",
        meta: "6 идея шешім күтеді",
        cards: [
          { title: "Green Canteen", tag: "Нарық тексерісі", progress: "48%" },
          { title: "Qadam AI", tag: "MVP дайын", progress: "81%" },
          { title: "MedRoute", tag: "Пікір керек", progress: "35%" },
        ],
      },
      admin: {
        title: "Клуб операциялары",
        meta: "іс-шара, кездесу, менторлар",
        cards: [
          { title: "Demo Day", tag: "120 орын", progress: "89%" },
          { title: "Office hours", tag: "24 орын", progress: "63%" },
          { title: "Менторлар", tag: "12 белсенді", progress: "76%" },
        ],
      },
    },
  },
  en: {
    labels: { student: "Student", reviewer: "Reviewer", admin: "Admin" },
    today: "Today",
    todayText: "Mentor sync at 16:00",
    new: "New",
    timeline: "Timeline",
    timelineItems: ["Submitted", "Review", "Feedback", "Meeting"],
    eventTitle: "Demo Day",
    eventMeta: "June 14 · Red Hall",
    modes: {
      student: {
        title: "My startup room",
        meta: "2 active applications",
        cards: [
          { title: "Alem Tutor", tag: "Feedback ready", progress: "72%" },
          { title: "Dormly", tag: "Meeting Friday", progress: "54%" },
          { title: "Pitch deck", tag: "PDF uploaded", progress: "100%" },
        ],
      },
      reviewer: {
        title: "Review queue",
        meta: "6 ideas need decisions",
        cards: [
          { title: "Green Canteen", tag: "Market check", progress: "48%" },
          { title: "Qadam AI", tag: "MVP ready", progress: "81%" },
          { title: "MedRoute", tag: "Needs feedback", progress: "35%" },
        ],
      },
      admin: {
        title: "Club operations",
        meta: "events, meetings, mentors",
        cards: [
          { title: "Demo Day", tag: "120 seats", progress: "89%" },
          { title: "Office hours", tag: "24 seats", progress: "63%" },
          { title: "Mentor list", tag: "12 active", progress: "76%" },
        ],
      },
    },
  },
} as const;

const cardColors = {
  light: ["bg-[#C9F6DF]", "bg-[#FFE98A]", "bg-[#D8EBFF]"],
  dark: ["bg-emerald-950/70", "bg-amber-950/70", "bg-sky-950/70"],
} as const;

export default function LandingPage() {
  const [theme, setTheme] = useState<PublicTheme>("light");
  const [locale, setLocale] = useState<Locale>("ru");
  const [demoMode, setDemoMode] = useState<DemoMode>("student");
  const t = copy[locale];
  const localizedProjects = projects[locale];
  const isDark = theme === "dark";
  const homepageStats = [
    { value: 0, label: t.stats[0] },
    { value: 0, label: t.stats[1] },
    { value: 0, label: t.stats[2] },
  ];
  const hasVisibleStats = homepageStats.some((item) => item.value > 0);
  const steps = useMemo(
    () => t.steps.map(([title, text], index) => ({ title, text, icon: icons[index] })),
    [t.steps],
  );

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("sdu-public-theme");
    const savedLocale = window.localStorage.getItem("sdu-locale");
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
    if (savedLocale === "ru" || savedLocale === "kz" || savedLocale === "en") setLocale(savedLocale);
  }, []);

  function changeTheme(nextTheme: PublicTheme) {
    setTheme(nextTheme);
    window.localStorage.setItem("sdu-public-theme", nextTheme);
  }

  function changeLocale(nextLocale: Locale) {
    setLocale(nextLocale);
    window.localStorage.setItem("sdu-locale", nextLocale);
  }

  return (
    <main data-theme={isDark ? "public-dark" : undefined} className="paper-grain min-h-screen overflow-x-hidden bg-[var(--bg)] text-[var(--text)] transition-colors duration-300">
      <NoiseBg />
      <PublicNav theme={theme} locale={locale} onThemeChange={changeTheme} onLocaleChange={changeLocale} />

      <section className="mx-auto max-w-[1540px] px-4 py-6 sm:px-6">
        <div className={`relative min-h-[calc(100vh-112px)] overflow-hidden rounded-[10px] border px-5 pb-7 pt-8 sm:px-8 lg:px-12 ${isDark ? "border-white/10 bg-[#101827] shadow-[0_28px_90px_rgba(0,0,0,0.38)]" : "border-[var(--border)] bg-[#BDE7FF] shadow-[0_28px_90px_rgba(37,99,235,0.18)]"}`}>
          <HeroBackdrop dark={isDark} />
          <motion.div variants={loadContainer} initial="hidden" animate="show" className="relative z-10 grid min-h-[calc(100vh-180px)] gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
            <div className="max-w-2xl">
              <motion.p variants={loadItem} className={`section-label mb-6 ${isDark ? "text-slate-400" : "text-slate-700"}`}>{t.eyebrow}</motion.p>
              <motion.h1 variants={loadItem} className={`hero-title text-balance ${isDark ? "text-slate-50" : "text-[#07111f]"}`}>{t.hero}</motion.h1>
              <motion.p variants={loadItem} className={`mt-7 max-w-xl text-base leading-8 sm:text-lg ${isDark ? "text-slate-300" : "text-slate-700"}`}>{t.body}</motion.p>
              <motion.p variants={loadItem} className={`mt-4 max-w-xl text-base font-medium leading-7 sm:text-lg ${isDark ? "text-slate-300/80" : "text-slate-700/80"}`}>{t.flowLine}</motion.p>
              <motion.p variants={loadItem} className={`mt-5 inline-flex rounded-[10px] border px-4 py-3 text-sm font-medium shadow-[0_16px_38px_rgba(16,24,39,0.08)] backdrop-blur-xl ${isDark ? "border-white/10 bg-white/10 text-slate-100" : "border-white/60 bg-white/58 text-slate-900"}`}>
                {t.sdulife}
              </motion.p>
              <motion.div variants={loadItem} className="mt-9 flex flex-wrap items-center gap-4">
                <ButtonLink href="/auth" className="h-12 gap-2 px-5 text-base shadow-[0_18px_48px_rgba(29,78,216,0.28)]">{t.submit} <ArrowRight size={16} /></ButtonLink>
                <ButtonLink href="/meet" variant="secondary" className={`h-12 gap-2 px-5 text-base ${isDark ? "bg-white/10 text-white backdrop-blur-xl" : "bg-white/70 text-slate-900 backdrop-blur-xl"}`}>{t.meet}</ButtonLink>
                <Link href="/projects" className={`inline-flex h-12 items-center gap-2 text-sm font-semibold transition hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${isDark ? "text-slate-100" : "text-slate-900"}`}>
                  {t.projectsCta} <ArrowRight size={16} />
                </Link>
              </motion.div>
              <motion.div variants={loadItem} className="mt-12 grid max-w-2xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["OTP", locale === "kz" ? "10 минут" : locale === "ru" ? "10 минут" : "10 min"],
                  [locale === "kz" ? "Тексеру" : locale === "ru" ? "Проверка" : "Review", locale === "en" ? "72 hours" : "72 часа"],
                  ["Demo", "SDU campus"],
                  ["SDULife", locale === "kz" ? "Кабинет" : locale === "ru" ? "Кабинет" : "Office"],
                ].map(([label, value]) => (
                  <div key={label} className={`rounded-[10px] border p-4 shadow-[0_18px_48px_rgba(15,23,42,0.08)] backdrop-blur-xl ${isDark ? "border-white/10 bg-white/10" : "border-white/55 bg-white/55"}`}>
                    <p className={`font-mono-label text-[10px] uppercase tracking-[0.12em] ${isDark ? "text-slate-400" : "text-slate-500"}`}>{label}</p>
                    <p className={`mt-2 text-sm font-medium ${isDark ? "text-white" : "text-slate-950"}`}>{value}</p>
                  </div>
                ))}
              </motion.div>
            </div>
            <motion.div variants={loadItem}>
              <ProductMockup mode={demoMode} locale={locale} dark={isDark} onModeChange={setDemoMode} />
            </motion.div>
          </motion.div>

          <div className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 text-slate-600 md:flex">
            <ArrowDown className="animate-bounce" size={16} />
            <span className="font-mono-label text-[11px] uppercase tracking-[0.12em]">Scroll</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-[112px]">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr]">
            <div>
              <p className="section-label mb-5">{t.how}</p>
              <h2 className="font-serif-display text-5xl leading-tight sm:text-6xl">{t.pathTitle}</h2>
            </div>
            <div className="grid gap-3">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.div key={step.title} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
                    <Card className="grid gap-5 p-5 transition-colors hover:border-[var(--border2)] sm:grid-cols-[96px_1fr_auto] sm:items-center">
                      <div className="flex items-center gap-3">
                        <Badge>{String(index + 1).padStart(2, "0")}</Badge>
                        <Icon className="text-[var(--accent)]" size={20} />
                      </div>
                      <div>
                        <h3 className="font-serif-display text-3xl">{step.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-[var(--text2)]">{step.text}</p>
                      </div>
                      <ArrowRight className="hidden text-[var(--text3)] sm:block" size={18} />
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {hasVisibleStats ? (
        <section className="border-y border-[var(--border)] bg-[var(--surface)] py-[104px]">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
            {homepageStats.map((item) => (
              <Reveal key={item.label}>
                <div className="font-serif-display text-7xl"><CountUp value={item.value} /></div>
                <p className="mt-2 text-[var(--text2)]">{item.label}</p>
              </Reveal>
            ))}
          </div>
        </section>
      ) : (
        <section className="border-y border-[var(--border)] bg-[var(--surface)] py-[104px]">
          <Reveal>
            <div className="mx-auto max-w-5xl px-5">
              <blockquote className="font-serif-display text-4xl leading-tight text-balance sm:text-6xl">
                “{t.statFallbackQuote}”
                <span className="mt-6 block font-sans text-base text-[var(--text2)]">{t.statFallbackAuthor}</span>
              </blockquote>
            </div>
          </Reveal>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-[112px]">
        <Reveal>
          <div className="mb-8 grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="section-label mb-4">{t.projects}</p>
              <h2 className="max-w-2xl font-serif-display text-5xl leading-tight sm:text-6xl">{t.shelf}</h2>
            </div>
            <ButtonLink href="/projects" variant="secondary">{t.allProjects}</ButtonLink>
          </div>
          <div className="flex snap-x gap-4 overflow-x-auto pb-5">
            {localizedProjects.map((project) => (
              <motion.div key={project.name} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} className="min-w-[280px] snap-start sm:min-w-[340px]">
                <Card className="h-full p-5 transition-colors hover:border-[var(--border2)] hover:shadow-[0_22px_70px_rgba(26,26,24,0.12)]">
                  <div className="flex items-center justify-between gap-3">
                    <Badge>SDU</Badge>
                    <span className="font-mono-label text-[10px] uppercase tracking-[0.12em] text-[var(--text3)]">{project.status}</span>
                  </div>
                  <h3 className="mt-16 font-serif-display text-4xl">{project.name}</h3>
                  <p className="mt-3 text-sm leading-6 text-[var(--text2)]">{project.detail}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-[104px]">
        <Reveal>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-5 subtle-depth">
              <Clock3 className="text-[var(--accent2)]" size={22} />
              <p className="mt-8 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">{t.response}</p>
              <p className="mt-3 font-serif-display text-6xl">72h</p>
            </div>
            <blockquote className="font-serif-display text-5xl leading-tight text-balance">
              {t.quote}
              <span className="mt-5 block font-sans text-base text-[var(--text2)]">{t.founder}</span>
            </blockquote>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-[112px]">
        <Card className="grid gap-8 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <Sparkles className="mb-8 text-[var(--accent)]" size={22} />
            <h2 className="max-w-3xl font-serif-display text-5xl leading-tight">{t.final}</h2>
          </div>
          <ButtonLink href="/auth" variant="success">{t.submit}</ButtonLink>
        </Card>
      </section>
    </main>
  );
}

function HeroBackdrop({ dark }: { dark: boolean }) {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <motion.div
        className={`absolute -left-14 bottom-0 h-[34%] w-[58%] ${dark ? "bg-[#1E3A8A]" : "bg-[#86A7F4]"}`}
        style={{ clipPath: "polygon(0 52%, 20% 40%, 42% 48%, 60% 28%, 78% 45%, 100% 26%, 100% 100%, 0 100%)" }}
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className={`absolute bottom-0 right-0 h-[42%] w-[42%] ${dark ? "bg-[#064E3B]" : "bg-[#FFE98A]"}`}
        style={{ clipPath: "polygon(18% 22%, 100% 0, 100% 100%, 0 100%)" }}
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className={`absolute right-[10%] top-[18%] h-28 w-44 border ${dark ? "border-white/10" : "border-slate-500/20"}`}
        animate={{ rotate: [0, -2, 0], x: [0, 12, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className={`absolute left-[8%] top-[36%] h-40 w-64 border ${dark ? "border-white/10" : "border-slate-500/20"}`}
        animate={{ rotate: [0, 2, 0], x: [0, -10, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className={`absolute -right-20 top-28 h-52 w-72 rounded-[10px] blur-2xl ${dark ? "bg-blue-500/10" : "bg-white/42"}`} />
      <div className={`absolute left-16 top-1/2 h-44 w-56 rounded-[10px] blur-2xl ${dark ? "bg-emerald-400/10" : "bg-white/36"}`} />
    </div>
  );
}

function ProductMockup({
  mode,
  locale,
  dark,
  onModeChange,
}: {
  mode: DemoMode;
  locale: Locale;
  dark: boolean;
  onModeChange: (mode: DemoMode) => void;
}) {
  const data = demoModes[mode];
  const labels = productCopy[locale];
  const localized = labels.modes[mode];

  return (
    <div className="relative mx-auto w-full max-w-3xl">
      <div className={`rounded-[10px] border p-3 shadow-[0_32px_90px_rgba(15,23,42,0.18)] backdrop-blur-2xl ${dark ? "border-white/10 bg-slate-950/70" : "border-white/65 bg-white/70"}`}>
        <div className={`grid min-h-[520px] overflow-hidden rounded-[8px] border lg:grid-cols-[210px_1fr] ${dark ? "border-white/10 bg-[#0C0C10]" : "border-slate-900/10 bg-[#F8FAFC]"}`}>
          <aside className={`border-b p-4 lg:border-b-0 lg:border-r ${dark ? "border-white/10 bg-white/[0.04]" : "border-slate-900/10 bg-white/70"}`}>
            <div className="mb-6 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#6EE7B7]" />
              <span className="h-3 w-3 rounded-full bg-[#FDE68A]" />
              <span className="h-3 w-3 rounded-full bg-[#93C5FD]" />
            </div>
            <div className="space-y-2">
              {(["student", "reviewer", "admin"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={mode === item}
                  onClick={() => onModeChange(item)}
                  className={`flex h-10 w-full items-center justify-between rounded-[8px] px-3 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${mode === item ? (dark ? "bg-white text-slate-950" : "bg-slate-950 text-white") : dark ? "text-slate-400 hover:bg-white/10 hover:text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}
                >
                  {labels.labels[item]}
                  {mode === item ? <CheckCircle2 size={15} /> : null}
                </button>
              ))}
            </div>
            <div className={`mt-8 rounded-[8px] p-3 ${dark ? "bg-white/10" : "bg-[#D8EBFF]"}`}>
              <p className={`font-mono-label text-[10px] uppercase tracking-[0.12em] ${dark ? "text-slate-400" : "text-slate-500"}`}>{labels.today}</p>
              <p className={`mt-2 text-sm font-medium ${dark ? "text-white" : "text-slate-950"}`}>{labels.todayText}</p>
            </div>
          </aside>
          <section className="p-4 sm:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <AnimatePresence mode="wait">
                  <motion.h2
                    key={`${locale}-${mode}-${localized.title}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className={`font-serif-display text-4xl ${dark ? "text-white" : "text-slate-950"}`}
                  >
                    {localized.title}
                  </motion.h2>
                </AnimatePresence>
                <p className={`mt-1 text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>{localized.meta}</p>
              </div>
              <button type="button" className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#059669] px-3 text-sm font-medium text-[#06140f] shadow-[0_12px_26px_rgba(5,150,105,0.22)]">
                <Sparkles size={15} /> {labels.new}
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {localized.cards.map((card, index) => (
                  <motion.article
                    layout
                    key={`${mode}-${card.title}`}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -18 }}
                    whileHover={{ y: -3 }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className={`min-h-44 rounded-[10px] border p-4 shadow-[0_18px_42px_rgba(15,23,42,0.10)] ${dark ? "border-white/10" : "border-slate-900/10"} ${dark ? cardColors.dark[index] : cardColors.light[index]}`}
                  >
                    <p className={`font-mono-label text-[10px] uppercase tracking-[0.12em] ${dark ? "text-slate-400" : "text-slate-500"}`}>{card.tag}</p>
                    <h3 className={`mt-8 font-serif-display text-3xl leading-none ${dark ? "text-white" : "text-slate-950"}`}>{card.title}</h3>
                    <div className={`mt-8 h-2 rounded-[6px] ${dark ? "bg-white/20" : "bg-white/70"}`}>
                      <motion.div className={`h-full rounded-[6px] ${dark ? "bg-white" : "bg-slate-950"}`} initial={{ width: "18%" }} animate={{ width: card.progress }} />
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-[1fr_0.75fr]">
              <div className={`rounded-[10px] border p-4 ${dark ? "border-white/10 bg-white/[0.04]" : "border-slate-900/10 bg-white"}`}>
                <p className={`font-mono-label text-[10px] uppercase tracking-[0.12em] ${dark ? "text-slate-500" : "text-slate-400"}`}>{labels.timeline}</p>
                {labels.timelineItems.map((item, index) => (
                  <div key={item} className="mt-4 flex items-center gap-3">
                    <span className={`h-3 w-3 rounded-full ${index < 3 ? "bg-[#059669]" : "bg-slate-200"}`} />
                    <span className={`text-sm ${dark ? "text-slate-300" : "text-slate-700"}`}>{item}</span>
                  </div>
                ))}
              </div>
              <div className={`rounded-[10px] border p-4 ${dark ? "border-white/10 bg-white/10" : `border-slate-900/10 ${data.accent}`}`}>
                <CalendarDays className={dark ? "text-white" : "text-slate-900"} size={20} />
                <p className={`mt-8 font-serif-display text-3xl leading-none ${dark ? "text-white" : "text-slate-950"}`}>{labels.eventTitle}</p>
                <p className={`mt-2 text-sm ${dark ? "text-slate-300" : "text-slate-700"}`}>{labels.eventMeta}</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
