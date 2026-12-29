import type { Locale, WeddingEvent } from "./types";

const utc = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
const escapeIcs = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");

interface CalendarContext {
  couple: string;
  address: string;
  locale: Locale;
}

const summary = (e: WeddingEvent, c: CalendarContext) => `${c.couple} · ${e.title[c.locale]}`;
const place = (e: WeddingEvent, c: CalendarContext) => `${e.venue.name[c.locale]}, ${c.address}`;

export function googleCalendarUrl(event: WeddingEvent, context: CalendarContext): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: summary(event, context),
    dates: `${utc(event.start)}/${utc(event.end)}`,
    location: place(event, context),
    details: event.note[context.locale],
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/** Downloads one .ics file holding every event (Apple Calendar, Outlook, Samsung). */
export function downloadIcs(events: WeddingEvent[], context: CalendarContext): void {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//EN",
    ...events.flatMap((e) => [
      "BEGIN:VEVENT",
      `UID:${e.id}-${utc(e.start)}@wedding-invitation`,
      `DTSTAMP:${utc(new Date().toISOString())}`,
      `DTSTART:${utc(e.start)}`,
      `DTEND:${utc(e.end)}`,
      `SUMMARY:${escapeIcs(summary(e, context))}`,
      `LOCATION:${escapeIcs(place(e, context))}`,
      `DESCRIPTION:${escapeIcs(e.note[context.locale])}`,
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "wedding.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
