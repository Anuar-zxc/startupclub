"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Pencil, Save, Trash2, UserPlus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import {
  clubMemberSchema,
  clubMembersStorageKey,
  defaultClubMembers,
  getMemberInitials,
  parseClubMembers,
  type ClubMember,
} from "@/lib/members/club-members";

const emptyMember: ClubMember = {
  id: "",
  name: "",
  role: "",
  focus: "",
  bio: "",
  imageUrl: "",
  telegram: "",
  linkedin: "",
  order: 1,
};

export function AdminMembersConsole() {
  const [members, setMembers] = useState<ClubMember[]>(defaultClubMembers);
  const [editing, setEditing] = useState<ClubMember>(emptyMember);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setMembers(parseClubMembers(window.localStorage.getItem(clubMembersStorageKey)));
  }, []);

  useEffect(() => {
    window.localStorage.setItem(clubMembersStorageKey, JSON.stringify(members));
    window.dispatchEvent(new Event("sdu-club-members-updated"));
  }, [members]);

  const sortedMembers = useMemo(() => [...members].sort((a, b) => a.order - b.order), [members]);

  function saveMember() {
    const parsed = clubMemberSchema.safeParse({
      ...editing,
      id: editing.id || crypto.randomUUID(),
      order: Number(editing.order),
    });

    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? "Проверьте поля мембера.");
      return;
    }

    setMembers((current) => {
      const nextMember = parsed.data;
      return mode === "create"
        ? [...current, nextMember].sort((a, b) => a.order - b.order)
        : current.map((member) => (member.id === nextMember.id ? nextMember : member)).sort((a, b) => a.order - b.order);
    });
    setEditing({ ...emptyMember, order: sortedMembers.length + 1 });
    setMode("create");
    setMessage("Мембер сохранен.");
  }

  function editMember(member: ClubMember) {
    setEditing(member);
    setMode("edit");
    setMessage("");
  }

  function removeMember(id: string) {
    setMembers((current) => current.filter((member) => member.id !== id));
    if (editing.id === id) {
      setEditing(emptyMember);
      setMode("create");
    }
  }

  function resetForm() {
    setEditing({ ...emptyMember, order: sortedMembers.length + 1 });
    setMode("create");
    setMessage("");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
      <Card className="p-5">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="section-label mb-2">Members</p>
            <h2 className="font-serif-display text-4xl">{mode === "create" ? "Новый мембер" : "Редактирование"}</h2>
          </div>
          <Badge>{sortedMembers.length} total</Badge>
        </div>
        <div className="grid gap-3">
          <Input aria-label="Имя" placeholder="Имя" value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} />
          <Input aria-label="Должность" placeholder="Должность" value={editing.role} onChange={(event) => setEditing({ ...editing, role: event.target.value })} />
          <Input aria-label="Фокус" placeholder="Фокус: mentorship, events, design..." value={editing.focus} onChange={(event) => setEditing({ ...editing, focus: event.target.value })} />
          <Input aria-label="Фото URL" placeholder="Фото URL, можно оставить пустым" value={editing.imageUrl} onChange={(event) => setEditing({ ...editing, imageUrl: event.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input aria-label="Telegram" placeholder="Telegram" value={editing.telegram} onChange={(event) => setEditing({ ...editing, telegram: event.target.value })} />
            <Input aria-label="Порядок" type="number" min={0} max={999} placeholder="Порядок" value={editing.order} onChange={(event) => setEditing({ ...editing, order: Number(event.target.value) })} />
          </div>
          <Input aria-label="LinkedIn" placeholder="LinkedIn URL" value={editing.linkedin} onChange={(event) => setEditing({ ...editing, linkedin: event.target.value })} />
          <Textarea aria-label="Описание" placeholder="Короткое описание роли в клубе" value={editing.bio} onChange={(event) => setEditing({ ...editing, bio: event.target.value })} />
          {message ? <p className="text-sm text-[var(--text2)]">{message}</p> : null}
          <div className="flex gap-2">
            <Button type="button" onClick={saveMember}><Save size={16} /> Сохранить</Button>
            <Button type="button" variant="secondary" onClick={resetForm}><UserPlus size={16} /> Новый</Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-3">
        <AnimatePresence initial={false}>
          {sortedMembers.map((member) => (
            <motion.div key={member.id} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
              <Card className="grid gap-4 p-5 transition-colors hover:border-[var(--border2)] md:grid-cols-[84px_1fr_auto]">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--surface2)] text-[var(--accent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                  {member.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={member.imageUrl} alt={member.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid place-items-center text-center">
                      <ImagePlus size={18} />
                      <span className="mt-1 font-mono-label text-[10px]">{getMemberInitials(member.name)}</span>
                    </div>
                  )}
                </div>
                <div>
                  <div className="mb-3 flex flex-wrap gap-2">
                    <Badge>#{member.order}</Badge>
                    <Badge>{member.role}</Badge>
                  </div>
                  <h3 className="font-serif-display text-4xl">{member.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--text2)]">{member.focus}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--text2)]">{member.bio}</p>
                </div>
                <div className="flex gap-2 md:flex-col">
                  <button type="button" aria-label={`Редактировать ${member.name}`} onClick={() => editMember(member)} className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)] transition hover:border-[var(--border2)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                    <Pencil size={16} />
                  </button>
                  <button type="button" aria-label={`Удалить ${member.name}`} onClick={() => removeMember(member.id)} className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border)] text-[var(--text2)] transition hover:border-[var(--border2)] hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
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
