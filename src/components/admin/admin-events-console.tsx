"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarPlus, Pencil, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { type ClubEvent, defaultEvents } from "@/lib/events/default-events";

const storageKey = "sdu-admin-events";

const emptyEvent: ClubEvent = {
  id: "",
  title: "",
  format: "OFFLINE",
  date: "",
  time: "",
  location: "",
  description: "",
  capacity: 40,
  status: "draft",
};

export function AdminEventsConsole() {
  const [events, setEvents] = useState<ClubEvent[]>(defaultEvents);
  const [editing, setEditing] = useState<ClubEvent>(emptyEvent);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored) as ClubEvent[];
      setEvents(parsed);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(events));
  }, [events]);

  const publishedCount = useMemo(() => events.filter((event) => event.status === "published").length, [events]);

  function saveEvent() {
    if (!editing.title || !editing.date || !editing.time) {
      setMessage("Заполните название, дату и время.");
      return;
    }

    const normalized = {
      ...editing,
      id: editing.id || editing.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    };

    setEvents((current) => (mode === "create" ? [normalized, ...current] : current.map((event) => (event.id === normalized.id ? normalized : event))));
    setEditing(emptyEvent);
    setMode("create");
    setMessage("Событие сохранено.");
  }

  function editEvent(event: ClubEvent) {
    setEditing(event);
    setMode("edit");
    setMessage("");
  }

  function removeEvent(id: string) {
    setEvents((current) => current.filter((event) => event.id !== id));
    if (editing.id === id) {
      setEditing(emptyEvent);
      setMode("create");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
      <Card className="p-5">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="section-label mb-2">Admin console</p>
            <h2 className="font-serif-display text-4xl">{mode === "create" ? "Новое событие" : "Редактирование"}</h2>
          </div>
          <Badge>{publishedCount} live</Badge>
        </div>
        <div className="grid gap-3">
          <Input aria-label="Название события" placeholder="Название события" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input aria-label="Дата" type="date" value={editing.date} onChange={(event) => setEditing({ ...editing, date: event.target.value })} />
            <Input aria-label="Время" type="time" value={editing.time} onChange={(event) => setEditing({ ...editing, time: event.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select aria-label="Формат" className="h-11 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none" value={editing.format} onChange={(event) => setEditing({ ...editing, format: event.target.value as ClubEvent["format"] })}>
              <option value="OFFLINE">Offline</option>
              <option value="ONLINE">Online</option>
            </select>
            <select aria-label="Статус" className="h-11 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none" value={editing.status} onChange={(event) => setEditing({ ...editing, status: event.target.value as ClubEvent["status"] })}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <Input aria-label="Локация" placeholder="Локация или ссылка" value={editing.location} onChange={(event) => setEditing({ ...editing, location: event.target.value })} />
          <Input aria-label="Вместимость" type="number" min={1} max={500} value={editing.capacity} onChange={(event) => setEditing({ ...editing, capacity: Number(event.target.value) })} />
          <Textarea aria-label="Описание" placeholder="Описание события" value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} />
          {message ? <p className="text-sm text-[var(--text2)]">{message}</p> : null}
          <div className="flex gap-2">
            <Button type="button" onClick={saveEvent}><Save size={16} /> Сохранить</Button>
            <Button type="button" variant="secondary" onClick={() => { setEditing(emptyEvent); setMode("create"); }}><CalendarPlus size={16} /> Новое</Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-3">
        <AnimatePresence initial={false}>
          {events.map((event) => (
            <motion.div key={event.id} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
              <Card className="grid gap-4 p-5 transition-colors hover:border-[var(--border2)] md:grid-cols-[1fr_auto]">
                <div>
                  <div className="mb-4 flex flex-wrap gap-2">
                    <Badge>{event.status}</Badge>
                    <Badge>{event.format}</Badge>
                    <Badge>{event.date} · {event.time}</Badge>
                  </div>
                  <h3 className="font-serif-display text-4xl">{event.title}</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text2)]">{event.description}</p>
                  <p className="mt-3 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">{event.location} · {event.capacity} seats</p>
                </div>
                <div className="flex gap-2 md:flex-col">
                  <button type="button" aria-label={`Редактировать ${event.title}`} onClick={() => editEvent(event)} className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)] transition hover:border-[var(--border2)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                    <Pencil size={16} />
                  </button>
                  <button type="button" aria-label={`Удалить ${event.title}`} onClick={() => removeEvent(event.id)} className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)] transition hover:border-[var(--border2)] hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                    <Trash2 size={16} />
                  </button>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
