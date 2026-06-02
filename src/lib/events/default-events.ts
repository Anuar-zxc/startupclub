export type ClubEvent = {
  id: string;
  title: string;
  format: "ONLINE" | "OFFLINE";
  date: string;
  time: string;
  location: string;
  description: string;
  capacity: number;
  status: "draft" | "published";
};

export const defaultEvents: ClubEvent[] = [
  {
    id: "demo-day-spring",
    title: "Demo Day: Spring Founders",
    format: "OFFLINE",
    date: "2026-06-14",
    time: "16:00",
    location: "SDU Red Hall",
    description: "Student teams present validated ideas, traction and mentor asks to reviewers and invited founders.",
    capacity: 120,
    status: "published",
  },
  {
    id: "pitch-room",
    title: "Pitch Room: 90-second story",
    format: "ONLINE",
    date: "2026-06-20",
    time: "19:00",
    location: "Google Meet",
    description: "A compact workshop for turning a messy idea into a clear one-sentence pitch and investor-facing narrative.",
    capacity: 40,
    status: "published",
  },
  {
    id: "mentor-office-hours",
    title: "Founder Office Hours",
    format: "OFFLINE",
    date: "2026-06-27",
    time: "15:30",
    location: "Startup Club Room",
    description: "Small-group mentor sessions for teams preparing MVP validation and first customer interviews.",
    capacity: 24,
    status: "draft",
  },
];
