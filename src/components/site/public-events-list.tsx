"use client";

import { motion } from "framer-motion";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { type ClubEvent, defaultEvents } from "@/lib/events/default-events";

const storageKey = "sdu-admin-events";
type Locale = "ru" | "kz" | "en";

const copy = {
  ru: { seats: "мест", empty: "Пока нет опубликованных событий." },
  kz: { seats: "орын", empty: "Әзірге жарияланған іс-шара жоқ." },
  en: { seats: "seats", empty: "No published events yet." },
} as const;

export function PublicEventsList({ locale = "ru" }: { locale?: Locale }) {
  const [events, setEvents] = useState<ClubEvent[]>(defaultEvents);
  const t = copy[locale];

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      setEvents(JSON.parse(stored) as ClubEvent[]);
    }
  }, []);

  const visibleEvents = events.filter((event) => event.status === "published");

  return (
    <div className="mt-10 grid gap-4">
      {visibleEvents.length === 0 ? (
        <Card className="p-6 text-[var(--text2)]">{t.empty}</Card>
      ) : null}
      {visibleEvents.map((event) => (
        <motion.article key={event.id} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
          <Card className="grid gap-5 p-6 transition-colors hover:border-[var(--border2)] md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="mb-4 flex flex-wrap gap-2">
                <Badge>{event.format}</Badge>
                <Badge>{event.date} · {event.time}</Badge>
              </div>
              <h2 className="font-serif-display text-4xl">{event.title}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text2)]">{event.description}</p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm text-[var(--text2)]">
                <span className="flex items-center gap-2"><MapPin size={15} /> {event.location}</span>
                <span className="flex items-center gap-2"><Users size={15} /> {event.capacity} {t.seats}</span>
              </div>
            </div>
            <CalendarDays className="text-[var(--accent)]" size={26} />
          </Card>
        </motion.article>
      ))}
    </div>
  );
}
