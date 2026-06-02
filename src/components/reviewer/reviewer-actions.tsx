"use client";

import { useState } from "react";

const statuses = ["REVIEWING", "FEEDBACK_SENT", "MEETING_SCHEDULED", "REJECTED", "INVESTED"] as const;

type ReviewerActionsProps = {
  startupId: string;
};

export function ReviewerActions({ startupId }: ReviewerActionsProps) {
  const [feedback, setFeedback] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function update(status: (typeof statuses)[number]) {
    setState("saving");
    const response = await fetch(`/api/reviewer/startups/${startupId}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        feedback: feedback || undefined,
        meeting:
          status === "MEETING_SCHEDULED"
            ? {
                scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
                format: "ONLINE",
                meetUrl: "https://meet.google.com/new",
                notes: feedback || "Reviewer meeting",
              }
            : undefined,
      }),
    });

    setState(response.ok ? "saved" : "error");
  }

  return (
    <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="section-label mb-3">Feedback</p>
      <textarea
        value={feedback}
        onChange={(event) => setFeedback(event.target.value)}
        className="min-h-40 w-full rounded-[8px] bg-[var(--surface2)] p-3 text-sm outline-none"
        placeholder="Markdown фидбек"
      />
      <div className="mt-4 grid gap-2">
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => void update(status)}
            disabled={state === "saving"}
            className="rounded-[8px] border border-[var(--border)] px-3 py-2 text-left text-sm text-[var(--text2)] transition hover:bg-[var(--surface2)] disabled:opacity-50"
          >
            {status}
          </button>
        ))}
      </div>
      {state === "saved" ? <p className="mt-3 text-sm text-[var(--accent2)]">Статус обновлен</p> : null}
      {state === "error" ? <p className="mt-3 text-sm text-red-400">Не удалось обновить статус</p> : null}
    </div>
  );
}
