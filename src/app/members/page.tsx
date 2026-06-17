"use client";

import { motion } from "framer-motion";
import { ExternalLink, ImagePlus, MessageCircle, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { NoiseBg } from "@/components/site/noise-bg";
import { PublicNav } from "@/components/site/nav";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  clubMembersStorageKey,
  defaultClubMembers,
  getMemberInitials,
  parseClubMembers,
  type ClubMember,
} from "@/lib/members/club-members";

type Locale = "ru" | "kz" | "en";
type PublicTheme = "light" | "dark";

const copy = {
  ru: {
    eyebrow: "Участники клуба",
    title: <>Люди, которые держат <em>первую комнату</em> для идей.</>,
    body: "Здесь будет команда SDU Startup Club: менторы, организаторы, ревьюеры и те, кто помогает студентам превращать заявки в движение.",
    noPhoto: "Фото позже",
    editHint: "Имена, должности, описания и фото редактируются в админке.",
  },
  kz: {
    eyebrow: "Клуб мүшелері",
    title: <>Идеяларға <em>алғашқы бөлме</em> ұстайтын адамдар.</>,
    body: "Мұнда SDU Startup Club командасы болады: менторлар, ұйымдастырушылар, сарапшылар және студент өтінімдерін қозғалысқа айналдыратын адамдар.",
    noPhoto: "Фото кейін",
    editHint: "Аттар, рөлдер, сипаттамалар және фото админкада өңделеді.",
  },
  en: {
    eyebrow: "Club members",
    title: <>The people holding the <em>first room</em> for ideas.</>,
    body: "This is where the SDU Startup Club team lives: mentors, organizers, reviewers and the people helping student applications become motion.",
    noPhoto: "Photo later",
    editHint: "Names, roles, descriptions and photos are editable in the admin panel.",
  },
} as const;

export default function MembersPage() {
  const [locale, setLocale] = useState<Locale>("ru");
  const [theme, setTheme] = useState<PublicTheme>("light");
  const [members, setMembers] = useState<ClubMember[]>(defaultClubMembers);
  const isDark = theme === "dark";
  const t = copy[locale];

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("sdu-public-theme");
    const savedLocale = window.localStorage.getItem("sdu-locale");
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
    if (savedLocale === "ru" || savedLocale === "kz" || savedLocale === "en") setLocale(savedLocale);

    function readMembers() {
      setMembers(parseClubMembers(window.localStorage.getItem(clubMembersStorageKey)));
    }

    readMembers();
    window.addEventListener("sdu-club-members-updated", readMembers);
    window.addEventListener("storage", readMembers);
    return () => {
      window.removeEventListener("sdu-club-members-updated", readMembers);
      window.removeEventListener("storage", readMembers);
    };
  }, []);

  const orderedMembers = useMemo(() => [...members].sort((a, b) => a.order - b.order), [members]);

  return (
    <main data-theme={isDark ? "public-dark" : undefined} className="paper-grain min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-300">
      <NoiseBg />
      <PublicNav theme={theme} locale={locale} onThemeChange={setTheme} onLocaleChange={setLocale} />
      <section className="mx-auto max-w-7xl px-5 py-[104px]">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
            <p className="section-label mb-5">{t.eyebrow}</p>
            <h1 className="hero-title max-w-4xl text-balance">{t.title}</h1>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 400, damping: 30, delay: 0.05 }}>
            <Card className="p-5">
              <Sparkles className="mb-8 text-[var(--accent)]" size={22} />
              <p className="text-lg leading-8 text-[var(--text2)]">{t.body}</p>
              <p className="mt-5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text2)]">{t.editHint}</p>
            </Card>
          </motion.div>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {orderedMembers.map((member, index) => (
            <motion.article key={member.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30, delay: index * 0.04 }}>
              <Card className="group h-full overflow-hidden p-4 transition-colors hover:border-[var(--border2)]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] border border-[var(--border)] bg-[linear-gradient(135deg,#BDE7FF,#F5F0E5_52%,#FFE98A)] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">
                  {member.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={member.imageUrl} alt={member.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-[var(--text)]">
                      <div className="flex h-20 w-20 items-center justify-center rounded-[10px] border border-[var(--border)] bg-white/55 text-[var(--accent)] shadow-[0_18px_44px_rgba(16,24,39,0.12)] backdrop-blur-xl">
                        <ImagePlus size={26} />
                      </div>
                      <p className="mt-4 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text2)]">{t.noPhoto}</p>
                      <p className="mt-2 font-serif-display text-5xl">{getMemberInitials(member.name)}</p>
                    </div>
                  )}
                </div>
                <div className="p-2 pt-5">
                  <div className="mb-4 flex flex-wrap gap-2">
                    <Badge>{member.role}</Badge>
                    {member.focus ? <Badge className="bg-transparent">{member.focus}</Badge> : null}
                  </div>
                  <h2 className="font-serif-display text-5xl leading-none">{member.name}</h2>
                  {member.bio ? <p className="mt-4 text-sm leading-6 text-[var(--text2)]">{member.bio}</p> : null}
                  <div className="mt-6 flex gap-2">
                    {member.telegram ? (
                      <a className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text2)] transition hover:text-[var(--text)]" href={`https://t.me/${member.telegram.replace(/^@/, "")}`}>
                        <MessageCircle size={16} />
                      </a>
                    ) : null}
                    {member.linkedin ? (
                      <a className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text2)] transition hover:text-[var(--text)]" href={member.linkedin}>
                        <ExternalLink size={16} />
                      </a>
                    ) : null}
                  </div>
                </div>
              </Card>
            </motion.article>
          ))}
        </div>
      </section>
    </main>
  );
}
