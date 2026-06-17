"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, ExternalLink, FilePlus2, Pencil, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { LearningMaterialCategory, LearningMaterialFormat, LearningMaterialLevel } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import {
  defaultLearningMaterials,
  materialCategoryLabels,
  materialFormatLabels,
  materialLevelLabels,
  type LearningMaterialView,
} from "@/lib/materials/default-materials";
import type { LearningMaterialInput } from "@/lib/validations/material";

const categories = Object.keys(materialCategoryLabels) as LearningMaterialCategory[];
const formats = Object.keys(materialFormatLabels) as LearningMaterialFormat[];
const levels = Object.keys(materialLevelLabels) as LearningMaterialLevel[];

type MaterialForm = LearningMaterialInput & {
  id: string;
};

const emptyMaterial: MaterialForm = {
  id: "",
  title: "",
  description: "",
  category: "MARKETING",
  format: "ARTICLE",
  level: "BEGINNER",
  sourceUrl: "",
  coverUrl: "",
  author: "SDU Startup Club",
  duration: "",
  tags: [],
  isPublished: false,
  featured: false,
};

type MaterialsResponse =
  | {
      materials: LearningMaterialView[];
      source: "database" | "fallback";
      warning?: string;
    }
  | {
      error: string;
    };

function materialToForm(material: LearningMaterialView): MaterialForm {
  return {
    id: material.id,
    title: material.title,
    description: material.description,
    category: material.category,
    format: material.format,
    level: material.level,
    sourceUrl: material.sourceUrl ?? "",
    coverUrl: material.coverUrl ?? "",
    author: material.author ?? "",
    duration: material.duration ?? "",
    tags: material.tags,
    isPublished: material.isPublished,
    featured: material.featured,
  };
}

function parseTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 8);
}

async function parseJsonResponse(response: Response): Promise<MaterialsResponse> {
  return (await response.json()) as MaterialsResponse;
}

export function AdminMaterialsConsole() {
  const [materials, setMaterials] = useState<LearningMaterialView[]>(defaultLearningMaterials);
  const [editing, setEditing] = useState<MaterialForm>(emptyMaterial);
  const [tagText, setTagText] = useState("");
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const publishedCount = useMemo(() => materials.filter((material) => material.isPublished).length, [materials]);

  async function loadMaterials() {
    const response = await fetch("/api/materials?includeDrafts=true", { cache: "no-store" });
    const payload = await parseJsonResponse(response);
    if ("error" in payload) {
      setMessage(payload.error);
      return;
    }

    setMaterials(payload.materials);
    setMessage(payload.source === "fallback" ? "База пока не подключена, показаны стартовые материалы. Для сохранения нужен DATABASE_URL." : "");
  }

  useEffect(() => {
    void loadMaterials();
  }, []);

  function startCreate() {
    setEditing(emptyMaterial);
    setTagText("");
    setMode("create");
    setMessage("");
  }

  function startEdit(material: LearningMaterialView) {
    setEditing(materialToForm(material));
    setTagText(material.tags.join(", "));
    setMode("edit");
    setMessage("");
  }

  async function saveMaterial() {
    setIsSaving(true);
    setMessage("");

    const payload: LearningMaterialInput = {
      title: editing.title,
      description: editing.description,
      category: editing.category,
      format: editing.format,
      level: editing.level,
      sourceUrl: editing.sourceUrl,
      coverUrl: editing.coverUrl,
      author: editing.author,
      duration: editing.duration,
      tags: parseTags(tagText),
      isPublished: editing.isPublished,
      featured: editing.featured,
    };

    try {
      const response = await fetch(mode === "create" ? "/api/materials" : `/api/materials/${editing.id}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { material?: LearningMaterialView; error?: string };
      if (!response.ok || !result.material) {
        setMessage(result.error ?? "Не удалось сохранить материал.");
        return;
      }

      setMaterials((current) => {
        const next = mode === "create" ? [result.material as LearningMaterialView, ...current] : current.map((material) => (material.id === result.material?.id ? result.material : material));
        return next.sort((a, b) => Number(b.featured) - Number(a.featured) || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      });
      startCreate();
      setMessage("Материал сохранен.");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteMaterial(id: string) {
    const response = await fetch(`/api/materials/${id}`, { method: "DELETE" });
    const result = (await response.json()) as { ok?: boolean; error?: string };
    if (!response.ok || !result.ok) {
      setMessage(result.error ?? "Не удалось удалить материал.");
      return;
    }

    setMaterials((current) => current.filter((material) => material.id !== id));
    if (editing.id === id) {
      startCreate();
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[440px_1fr]">
      <Card className="p-5">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="section-label mb-2">Learning library</p>
            <h2 className="font-serif-display text-4xl">{mode === "create" ? "Новый материал" : "Редактирование"}</h2>
          </div>
          <Badge>{publishedCount} live</Badge>
        </div>
        <div className="grid gap-3">
          <Input aria-label="Название материала" placeholder="Название лекции или материала" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} />
          <Textarea aria-label="Описание материала" placeholder="Что студент поймет после материала" value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <select aria-label="Категория" className="h-11 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none" value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value as LearningMaterialCategory })}>
              {categories.map((category) => <option key={category} value={category}>{materialCategoryLabels[category]}</option>)}
            </select>
            <select aria-label="Формат" className="h-11 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none" value={editing.format} onChange={(event) => setEditing({ ...editing, format: event.target.value as LearningMaterialFormat })}>
              {formats.map((format) => <option key={format} value={format}>{materialFormatLabels[format]}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select aria-label="Уровень" className="h-11 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none" value={editing.level} onChange={(event) => setEditing({ ...editing, level: event.target.value as LearningMaterialLevel })}>
              {levels.map((level) => <option key={level} value={level}>{materialLevelLabels[level]}</option>)}
            </select>
            <Input aria-label="Длительность" placeholder="25 min / 1h 20m" value={editing.duration} onChange={(event) => setEditing({ ...editing, duration: event.target.value })} />
          </div>
          <Input aria-label="Ссылка на материал" placeholder="Ссылка на лекцию, видео, документ" value={editing.sourceUrl} onChange={(event) => setEditing({ ...editing, sourceUrl: event.target.value })} />
          <Input aria-label="Обложка" placeholder="Cover URL, можно пустым" value={editing.coverUrl} onChange={(event) => setEditing({ ...editing, coverUrl: event.target.value })} />
          <Input aria-label="Автор" placeholder="Автор или трек" value={editing.author} onChange={(event) => setEditing({ ...editing, author: event.target.value })} />
          <Input aria-label="Теги" placeholder="marketing, pitch, pricing" value={tagText} onChange={(event) => setTagText(event.target.value)} />
          <div className="grid gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text2)]">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={editing.isPublished} onChange={(event) => setEditing({ ...editing, isPublished: event.target.checked })} />
              Опубликовать для студентов
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={editing.featured} onChange={(event) => setEditing({ ...editing, featured: event.target.checked })} />
              Поставить в фокус библиотеки
            </label>
          </div>
          {message ? <p className="text-sm leading-6 text-[var(--text2)]">{message}</p> : null}
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={saveMaterial} disabled={isSaving}><Save size={16} /> {isSaving ? "Сохраняю..." : "Сохранить"}</Button>
            <Button type="button" variant="secondary" onClick={startCreate}><FilePlus2 size={16} /> Новый</Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-3">
        <AnimatePresence initial={false}>
          {materials.map((material) => (
            <motion.div key={material.id} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
              <Card className="grid gap-4 p-5 transition-colors hover:border-[var(--border2)] md:grid-cols-[1fr_auto]">
                <div>
                  <div className="mb-4 flex flex-wrap gap-2">
                    <Badge>{material.isPublished ? "Published" : "Draft"}</Badge>
                    {material.featured ? <Badge>Featured</Badge> : null}
                    <Badge>{materialCategoryLabels[material.category]}</Badge>
                    <Badge>{materialFormatLabels[material.format]}</Badge>
                    <Badge>{materialLevelLabels[material.level]}</Badge>
                  </div>
                  <h3 className="font-serif-display text-4xl">{material.title}</h3>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--text2)]">{material.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {material.tags.map((tag) => <Badge key={tag} className="bg-transparent">{tag}</Badge>)}
                  </div>
                  <p className="mt-3 font-mono-label text-[11px] uppercase tracking-[0.12em] text-[var(--text3)]">{material.author ?? "No author"} · {material.duration ?? "No duration"}</p>
                </div>
                <div className="flex gap-2 md:flex-col">
                  {material.sourceUrl ? (
                    <a aria-label={`Открыть ${material.title}`} href={material.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)] transition hover:border-[var(--border2)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                      <ExternalLink size={16} />
                    </a>
                  ) : null}
                  <button type="button" aria-label={`Редактировать ${material.title}`} onClick={() => startEdit(material)} className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)] transition hover:border-[var(--border2)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                    <Pencil size={16} />
                  </button>
                  <button type="button" aria-label={`Удалить ${material.title}`} onClick={() => void deleteMaterial(material.id)} className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)] transition hover:border-[var(--border2)] hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                    <Trash2 size={16} />
                  </button>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
        {materials.length === 0 ? (
          <Card className="p-8 text-center">
            <BookOpen className="mx-auto mb-4 text-[var(--accent)]" size={24} />
            <p className="text-[var(--text2)]">Материалов пока нет. Добавьте первую лекцию или подборку.</p>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
