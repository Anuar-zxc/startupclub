type IcsInput = {
  title: string;
  startsAt: Date;
  durationMinutes: number;
  description?: string;
  location?: string;
};

function formatIcsDate(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function createIcsEvent({ title, startsAt, durationMinutes, description, location }: IcsInput) {
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60 * 1000);

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SDU Startup Club//Platform//EN",
    "BEGIN:VEVENT",
    `UID:${crypto.randomUUID()}@startupclub.app`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(startsAt)}`,
    `DTEND:${formatIcsDate(endsAt)}`,
    `SUMMARY:${title}`,
    description ? `DESCRIPTION:${description.replace(/\n/g, "\\n")}` : "",
    location ? `LOCATION:${location}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
}
