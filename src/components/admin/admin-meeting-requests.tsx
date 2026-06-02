"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Mail, Trash2, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  meetingRequestStorageKey,
  parseMeetingRequests,
  type MeetingRequest,
  type MeetingRequestStatus,
} from "@/lib/meetings/meeting-requests";

const statusLabels: Record<MeetingRequestStatus, string> = {
  new: "новый",
  confirmed: "подтверждено",
  declined: "отклонено",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function AdminMeetingRequests() {
  const [requests, setRequests] = useState<MeetingRequest[]>([]);

  useEffect(() => {
    function readRequests() {
      setRequests(parseMeetingRequests(window.localStorage.getItem(meetingRequestStorageKey)));
    }

    readRequests();
    window.addEventListener("sdu-meeting-requests-updated", readRequests);
    window.addEventListener("storage", readRequests);
    return () => {
      window.removeEventListener("sdu-meeting-requests-updated", readRequests);
      window.removeEventListener("storage", readRequests);
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem(meetingRequestStorageKey, JSON.stringify(requests));
  }, [requests]);

  const newCount = useMemo(() => requests.filter((request) => request.status === "new").length, [requests]);

  function updateStatus(id: string, status: MeetingRequestStatus) {
    setRequests((current) => current.map((request) => (request.id === id ? { ...request, status } : request)));
  }

  function removeRequest(id: string) {
    setRequests((current) => current.filter((request) => request.id !== id));
  }

  return (
    <Card className="p-5">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-label mb-2">Meeting requests</p>
          <h2 className="font-serif-display text-4xl">Запросы встреч</h2>
        </div>
        <Badge>{newCount} new</Badge>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--text2)]">
          Пока нет запросов. Когда студент выберет слот на /meet, заявка появится здесь.
        </div>
      ) : null}

      <div className="grid gap-3">
        <AnimatePresence initial={false}>
          {requests.map((request) => (
            <motion.article key={request.id} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
              <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--border2)]">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="mb-4 flex flex-wrap gap-2">
                      <Badge>{statusLabels[request.status]}</Badge>
                      <Badge>{request.format}</Badge>
                      <Badge>{formatDate(request.slot)}</Badge>
                    </div>
                    <h3 className="font-serif-display text-4xl">{request.startupName}</h3>
                    <p className="mt-2 text-sm text-[var(--text2)]">{request.founderName} · {request.email}</p>
                  </div>
                  <a className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)] transition hover:border-[var(--border2)] hover:text-[var(--text)]" href={`mailto:${request.email}`}>
                    <Mail size={16} />
                  </a>
                </div>
                <p className="mt-4 text-sm leading-6 text-[var(--text2)]">{request.note}</p>
                <p className="mt-3 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">{request.stage} · {request.contact}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button type="button" variant="success" onClick={() => updateStatus(request.id, "confirmed")}><CheckCircle2 size={16} /> Подтвердить</Button>
                  <Button type="button" variant="secondary" onClick={() => updateStatus(request.id, "declined")}><XCircle size={16} /> Отклонить</Button>
                  <button type="button" aria-label={`Удалить запрос ${request.startupName}`} onClick={() => removeRequest(request.id)} className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)] transition hover:border-[var(--border2)] hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    </Card>
  );
}
