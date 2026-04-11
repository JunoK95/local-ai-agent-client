import { google } from "googleapis";
import { getAuthClient } from "../auth/googleAuth";
import { logger } from "../utils/logger";

export interface CalendarEvent {
  title: string;
  datetime: string;
  duration?: string;
}

function parseDurationMs(duration: string): number {
  const hours = duration.match(/(\d+)\s*h/i);
  const minutes = duration.match(/(\d+)\s*m/i);
  return (
    (hours ? parseInt(hours[1]) * 60 : 0) +
    (minutes ? parseInt(minutes[1]) : 0) ||
    60 // default 60 minutes
  ) * 60_000;
}

export async function createCalendarEvent(args: CalendarEvent): Promise<string> {
  logger.info("📅 Calendar: create event", args);

  const auth = await getAuthClient();
  const calendar = google.calendar({ version: "v3", auth });

  const start = new Date(args.datetime);
  if (isNaN(start.getTime())) {
    return `Couldn't parse date: "${args.datetime}". Please use a format like "2025-06-15T15:00:00".`;
  }

  const end = new Date(start.getTime() + parseDurationMs(args.duration ?? "1 hour"));

  const event = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: args.title,
      start: { dateTime: start.toISOString() },
      end: { dateTime: end.toISOString() },
    },
  });

  return `📅 Created: "${args.title}" on ${start.toLocaleString()} (${event.data.htmlLink})`;
}

export async function listCalendarEvents(args: { date?: string }): Promise<string> {
  logger.info("📅 Calendar: list events", args);

  const auth = await getAuthClient();
  const calendar = google.calendar({ version: "v3", auth });

  const targetDate = args.date ? new Date(args.date) : new Date();
  const dayStart = new Date(targetDate);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(targetDate);
  dayEnd.setHours(23, 59, 59, 999);

  const res = await calendar.events.list({
    calendarId: "primary",
    timeMin: dayStart.toISOString(),
    timeMax: dayEnd.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
  });

  const events = res.data.items ?? [];
  if (events.length === 0) {
    return `No events found for ${dayStart.toDateString()}.`;
  }

  const lines = events.map((e) => {
    const time = e.start?.dateTime
      ? new Date(e.start.dateTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "All day";
    return `• ${time} — ${e.summary ?? "(no title)"}`;
  });

  return `📅 Events for ${dayStart.toDateString()}:\n${lines.join("\n")}`;
}
