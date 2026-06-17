"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck2, CheckCircle2, Clock3, Monitor, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import {
  meetingRequestSchema,
  meetingRequestStorageKey,
  parseMeetingRequests,
  type MeetingRequest,
  type MeetingRequestInput,
} from "@/lib/meetings/meeting-requests";

type Locale = "ru" | "kz" | "en";
type Stage = MeetingRequestInput["stage"];
type Format = MeetingRequestInput["format"];

const copy = {
  ru: {
    eyebrow: "Календарь встреч",
    title: "Запросить встречу с клубом",
    body: "Выберите удобный слот, расскажите о стартапе и оставьте контакт. Мы посмотрим контекст и подтвердим встречу.",
    dayLabel: "День",
    slotLabel: "Свободные слоты",
    founderName: "Ваше имя",
    email: "Email",
    startupName: "Стартап",
    contact: "Telegram или WhatsApp",
    note: "Что хотите обсудить",
    notePlaceholder: "Коротко: проблема, стадия, что нужно от Anuar и команды клуба.",
    stage: "Стадия",
    format: "Формат",
    online: "Online",
    offline: "Offline",
    submit: "Запросить встречу",
    saving: "Отправляем...",
    saved: "Запрос отправлен. Он появится в админке.",
    savedLocal: "База пока не подключена, запрос сохранен локально в этом браузере.",
    noSlot: "Выберите слот в календаре.",
    stages: { idea: "Идея", mvp: "MVP", beta: "Бета", revenue: "Есть выручка" },
  },
  kz: {
    eyebrow: "Кездесу күнтізбесі",
    title: "Клубпен кездесу сұрау",
    body: "Ыңғайлы слот таңдаңыз, стартап туралы айтыңыз және контакт қалдырыңыз. Біз контекстті қарап, кездесуді растаймыз.",
    dayLabel: "Күн",
    slotLabel: "Бос слоттар",
    founderName: "Атыңыз",
    email: "Email",
    startupName: "Стартап",
    contact: "Telegram немесе WhatsApp",
    note: "Не талқылаймыз",
    notePlaceholder: "Қысқаша: проблема, кезең, Anuar және клуб командасынан не керек.",
    stage: "Кезең",
    format: "Формат",
    online: "Online",
    offline: "Offline",
    submit: "Кездесу сұрау",
    saving: "Жіберілуде...",
    saved: "Сұрау жіберілді. Ол админкада пайда болады.",
    savedLocal: "База әлі қосылмаған, сұрау осы браузерде сақталды.",
    noSlot: "Күнтізбеден слот таңдаңыз.",
    stages: { idea: "Идея", mvp: "MVP", beta: "Бета", revenue: "Табыс бар" },
  },
  en: {
    eyebrow: "Meeting calendar",
    title: "Request a meeting with the club",
    body: "Choose a slot, explain your startup and leave a contact. We will review the context and confirm the meeting.",
    dayLabel: "Day",
    slotLabel: "Open slots",
    founderName: "Your name",
    email: "Email",
    startupName: "Startup",
    contact: "Telegram or WhatsApp",
    note: "What should we discuss",
    notePlaceholder: "Briefly: problem, stage, what you need from Anuar and the club team.",
    stage: "Stage",
    format: "Format",
    online: "Online",
    offline: "Offline",
    submit: "Request meeting",
    saving: "Sending...",
    saved: "Request sent. It will appear in the admin panel.",
    savedLocal: "Database is not connected yet, so the request was saved locally in this browser.",
    noSlot: "Choose a calendar slot.",
    stages: { idea: "Idea", mvp: "MVP", beta: "Beta", revenue: "Revenue" },
  },
} as const;

function buildDays() {
  const days: Date[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  while (days.length < 10) {
    cursor.setDate(cursor.getDate() + 1);
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) {
      days.push(new Date(cursor));
    }
  }

  return days;
}

function buildSlots(day: Date) {
  return ["11:00", "14:30", "16:00", "18:00"].map((time) => {
    const [hours, minutes] = time.split(":").map(Number);
    const slot = new Date(day);
    slot.setHours(hours ?? 0, minutes ?? 0, 0, 0);
    return slot;
  });
}

const initialForm: Omit<MeetingRequestInput, "slot"> = {
  founderName: "",
  email: "",
  startupName: "",
  stage: "idea",
  format: "online",
  contact: "",
  note: "",
};

export function MeetingRequestCalendar({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const days = useMemo(buildDays, []);
  const [selectedDay, setSelectedDay] = useState(days[0] ?? new Date());
  const [selectedSlot, setSelectedSlot] = useState<Date | null>(null);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const slots = useMemo(() => buildSlots(selectedDay), [selectedDay]);
  const dayFormatter = useMemo(() => new Intl.DateTimeFormat(locale === "kz" ? "kk-KZ" : locale === "ru" ? "ru-RU" : "en-US", { weekday: "short", day: "numeric", month: "short" }), [locale]);
  const timeFormatter = useMemo(() => new Intl.DateTimeFormat(locale === "kz" ? "kk-KZ" : locale === "ru" ? "ru-RU" : "en-US", { hour: "2-digit", minute: "2-digit" }), [locale]);

  function updateField<Key extends keyof typeof form>(key: Key, value: (typeof form)[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
    setMessage("");
  }

  function saveLocalRequest(request: MeetingRequest) {
    const current = parseMeetingRequests(window.localStorage.getItem(meetingRequestStorageKey));
    window.localStorage.setItem(meetingRequestStorageKey, JSON.stringify([request, ...current]));
    window.dispatchEvent(new Event("sdu-meeting-requests-updated"));
  }

  async function submit() {
    if (!selectedSlot) {
      setError(t.noSlot);
      return;
    }

    const parsed = meetingRequestSchema.safeParse({ ...form, slot: selectedSlot.toISOString() });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? t.noSlot);
      return;
    }

    const nextRequest: MeetingRequest = {
      ...parsed.data,
      id: crypto.randomUUID(),
      status: "new",
      createdAt: new Date().toISOString(),
    };

    setIsSaving(true);
    try {
      const response = await fetch("/api/meeting-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const payload = (await response.json()) as { request?: MeetingRequest; error?: string };
      if (!response.ok || !payload.request) {
        saveLocalRequest(nextRequest);
        setMessage(response.status === 503 ? t.savedLocal : payload.error ?? t.savedLocal);
      } else {
        setMessage(t.saved);
      }
      setForm(initialForm);
      setSelectedSlot(null);
      setError("");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
      <Card className="overflow-hidden p-5">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="section-label mb-3">{t.eyebrow}</p>
            <h2 className="font-serif-display text-5xl leading-none">{t.title}</h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-[var(--text2)]">{t.body}</p>
          </div>
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface2)] text-[var(--accent)] sm:flex">
            <CalendarCheck2 size={22} />
          </div>
        </div>

        <p className="mb-3 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">{t.dayLabel}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {days.map((day) => {
            const active = day.toDateString() === selectedDay.toDateString();
            return (
              <button
                key={day.toISOString()}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedDay(day);
                  setSelectedSlot(null);
                }}
                className={`min-h-16 rounded-[8px] border px-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${active ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_14px_34px_rgba(47,92,229,0.25)]" : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border2)] hover:bg-[var(--surface2)]"}`}
              >
                <span className="block font-mono-label text-[10px] uppercase tracking-[0.12em] opacity-70">{dayFormatter.format(day).split(" ")[0]}</span>
                <span className="mt-1 block text-sm font-semibold">{dayFormatter.format(day).replace(dayFormatter.format(day).split(" ")[0] ?? "", "")}</span>
              </button>
            );
          })}
        </div>

        <p className="mb-3 mt-6 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">{t.slotLabel}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {slots.map((slot) => {
            const active = selectedSlot?.toISOString() === slot.toISOString();
            return (
              <motion.button
                key={slot.toISOString()}
                type="button"
                whileHover={{ y: -3 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                aria-pressed={active}
                onClick={() => setSelectedSlot(slot)}
                className={`flex h-14 items-center justify-center gap-2 rounded-[8px] border text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${active ? "border-[var(--accent2)] bg-[var(--accent2)] text-[#04130E]" : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border2)]"}`}
              >
                <Clock3 size={15} />
                {timeFormatter.format(slot)}
              </motion.button>
            );
          })}
        </div>
      </Card>

      <Card className="p-5">
        <div className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input aria-label={t.founderName} placeholder={t.founderName} value={form.founderName} onChange={(event) => updateField("founderName", event.target.value)} />
            <Input aria-label={t.email} type="email" placeholder={t.email} value={form.email} onChange={(event) => updateField("email", event.target.value)} />
          </div>
          <Input aria-label={t.startupName} placeholder={t.startupName} value={form.startupName} onChange={(event) => updateField("startupName", event.target.value)} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-2 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">{t.stage}</p>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(t.stages) as Stage[]).map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    aria-pressed={form.stage === stage}
                    onClick={() => updateField("stage", stage)}
                    className={`h-10 rounded-[8px] border px-3 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${form.stage === stage ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] bg-[var(--surface)] text-[var(--text2)] hover:text-[var(--text)]"}`}
                  >
                    {t.stages[stage]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">{t.format}</p>
              <div className="grid grid-cols-2 gap-2">
                {(["online", "offline"] as Format[]).map((format) => (
                  <button
                    key={format}
                    type="button"
                    aria-pressed={form.format === format}
                    onClick={() => updateField("format", format)}
                    className={`flex h-10 items-center justify-center gap-2 rounded-[8px] border px-3 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${form.format === format ? "border-[var(--accent2)] bg-[var(--accent2)] text-[#04130E]" : "border-[var(--border)] bg-[var(--surface)] text-[var(--text2)] hover:text-[var(--text)]"}`}
                  >
                    {format === "online" ? <Monitor size={15} /> : <UsersRound size={15} />}
                    {format === "online" ? t.online : t.offline}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <Input aria-label={t.contact} placeholder={t.contact} value={form.contact} onChange={(event) => updateField("contact", event.target.value)} />
          <Textarea aria-label={t.note} placeholder={t.notePlaceholder} value={form.note} onChange={(event) => updateField("note", event.target.value)} />

          <AnimatePresence mode="wait">
            {selectedSlot ? (
              <motion.div key={selectedSlot.toISOString()} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3">
                <Badge>{dayFormatter.format(selectedSlot)}</Badge>
                <Badge className="ml-2">{timeFormatter.format(selectedSlot)}</Badge>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {error ? <p className="text-sm text-red-500">{error}</p> : null}
          {message ? (
            <p className="flex items-center gap-2 text-sm text-[var(--accent2)]">
              <CheckCircle2 size={16} /> {message}
            </p>
          ) : null}
          <Button type="button" onClick={() => void submit()} disabled={isSaving} className="mt-2 w-full">{isSaving ? t.saving : t.submit}</Button>
        </div>
      </Card>
    </div>
  );
}
