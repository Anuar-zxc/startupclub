"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { globalSearchItems } from "@/lib/search/global-search";

const typeLabels = {
  project: "Проект",
  blog: "Блог",
  material: "Материал",
} as const;

export function SearchOverlay() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (normalized.length === 0) return globalSearchItems.slice(0, 6);

    return globalSearchItems.filter((item) => {
      const haystack = `${item.title} ${item.description} ${typeLabels[item.type]}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [query]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Открыть поиск"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text2)] shadow-[0_8px_20px_rgba(16,24,39,0.07),inset_0_1px_0_rgba(255,255,255,0.58)] transition hover:-translate-y-0.5 hover:border-[var(--border2)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        <Search size={16} />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 bg-black/35 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Глобальный поиск" onMouseDown={() => setOpen(false)}>
          <div
            className="mx-auto mt-20 w-full max-w-2xl overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--bg)] shadow-[0_34px_120px_rgba(0,0,0,0.28)]"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--border)] p-4">
              <Search className="text-[var(--text3)]" size={18} />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ищи проекты, статьи, материалы..."
                aria-label="Поиск по сайту"
                className="h-10 min-w-0 flex-1 bg-transparent text-base text-[var(--text)] outline-none placeholder:text-[var(--text3)]"
              />
              <button
                type="button"
                aria-label="Закрыть поиск"
                onClick={() => setOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)] transition hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-[55vh] overflow-y-auto p-2">
              {results.length > 0 ? (
                results.map((item) => (
                  <Link
                    key={`${item.type}-${item.title}`}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-[8px] border border-transparent p-4 transition hover:border-[var(--border)] hover:bg-[var(--surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    <span className="font-mono-label text-[10px] uppercase tracking-[0.12em] text-[var(--text3)]">{typeLabels[item.type]}</span>
                    <span className="mt-2 block text-base font-semibold text-[var(--text)]">{item.title}</span>
                    <span className="mt-1 block text-sm leading-6 text-[var(--text2)]">{item.description}</span>
                  </Link>
                ))
              ) : (
                <div className="p-8 text-center text-sm text-[var(--text2)]">Ничего не найдено. Попробуй другой запрос.</div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
