import { z } from "zod";

export const clubMembersStorageKey = "sdu-club-members";

export const clubMemberSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2).max(80),
  role: z.string().min(2).max(80),
  focus: z.string().max(120),
  bio: z.string().max(420),
  imageUrl: z.string().url().optional().or(z.literal("")),
  telegram: z.string().max(80).optional(),
  linkedin: z.string().url().optional().or(z.literal("")),
  order: z.number().int().min(0).max(999),
});

export type ClubMember = z.output<typeof clubMemberSchema>;

export const defaultClubMembers: ClubMember[] = [
  {
    id: "member-01",
    name: "Member 01",
    role: "Founder Relations",
    focus: "Mentorship, first meetings, founder support",
    bio: "Replace this with the member story, responsibilities and what students can ask this person about.",
    imageUrl: "",
    telegram: "",
    linkedin: "",
    order: 1,
  },
  {
    id: "member-02",
    name: "Member 02",
    role: "Program Lead",
    focus: "Events, Demo Day, reviewer coordination",
    bio: "Replace this with the member story, responsibilities and what students can ask this person about.",
    imageUrl: "",
    telegram: "",
    linkedin: "",
    order: 2,
  },
  {
    id: "member-03",
    name: "Member 03",
    role: "Design and Product",
    focus: "Pitch clarity, product flow, user research",
    bio: "Replace this with the member story, responsibilities and what students can ask this person about.",
    imageUrl: "",
    telegram: "",
    linkedin: "",
    order: 3,
  },
];

export function parseClubMembers(raw: string | null): ClubMember[] {
  if (!raw) {
    return defaultClubMembers;
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return defaultClubMembers;
    }

    const members = parsed
      .flatMap((item) => {
        const result = clubMemberSchema.safeParse(item);
        return result.success ? [result.data] : [];
      })
      .sort((a, b) => a.order - b.order);

    return members.length > 0 ? members : defaultClubMembers;
  } catch {
    return defaultClubMembers;
  }
}

export function getMemberInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
