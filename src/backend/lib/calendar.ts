export interface CalendarEventInput {
  id: string;
  title: string;
  description?: string;
  startIso: string;
  durationMinutes?: number;
  location?: string;
}

/**
 * Generates a deterministic, URL-safe, free Jitsi Meet room URL for any OmegaX session.
 * Zero API keys, zero credit card, works on Android Chrome and desktop browsers.
 */
export function buildJitsiRoomUrl(sessionId: string): string {
  const safeId = sessionId.replace(/[^a-zA-Z0-9-]/g, "").slice(0, 32) || "room";
  return `https://meet.jit.si/OmegaX-Mentorship-${safeId}`;
}

export function isJitsiUrl(url: string): boolean {
  return url.startsWith("https://meet.jit.si/");
}

function toGoogleUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

/**
 * Builds a free 1-click "Add to Google Calendar" URL that triggers native
 * Android phone notifications without needing paid SMS reminders.
 */
export function buildGoogleCalendarUrl(event: CalendarEventInput): string {
  const start = new Date(event.startIso);
  const safeStart = Number.isNaN(start.getTime()) ? new Date() : start;
  const durationMs = (event.durationMinutes ?? 45) * 60 * 1000;
  const end = new Date(safeStart.getTime() + durationMs);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${toGoogleUtcStamp(safeStart)}/${toGoogleUtcStamp(end)}`,
    details: event.description || "OmegaX Mentorship Session",
    location: event.location || buildJitsiRoomUrl(event.id),
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Downloads a standard .ics calendar invite (compatible with Android, iOS, Outlook, Google Calendar).
 */
export function downloadIcsFile(event: CalendarEventInput): void {
  const start = new Date(event.startIso);
  const safeStart = Number.isNaN(start.getTime()) ? new Date() : start;
  const durationMs = (event.durationMinutes ?? 45) * 60 * 1000;
  const end = new Date(safeStart.getTime() + durationMs);

  const cleanText = (value: string) =>
    value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, "\\$&");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//OmegaX//Mentorship Calendar//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@omegax`,
    `DTSTAMP:${toGoogleUtcStamp(new Date())}`,
    `DTSTART:${toGoogleUtcStamp(safeStart)}`,
    `DTEND:${toGoogleUtcStamp(end)}`,
    `SUMMARY:${cleanText(event.title)}`,
    `DESCRIPTION:${cleanText(event.description || "OmegaX Mentorship Session")}`,
    `LOCATION:${cleanText(event.location || buildJitsiRoomUrl(event.id))}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "omegax-session"}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
