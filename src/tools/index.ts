import type { Tool } from "ollama";
import {
  createCalendarEvent,
  listCalendarEvents,
} from "./calendarTool";
import { readEmails, sendEmail } from "./emailTool";

export const toolDefinitions: Tool[] = [
  {
    type: "function",
    function: {
      name: "create_calendar_event",
      description: "Schedule a new calendar event or meeting",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "Event title or description" },
          datetime: {
            type: "string",
            description: "Date and time in natural language (e.g. 'tomorrow at 3pm', 'in 1 hour', 'next Monday at 10am') or ISO 8601",
          },
          duration: {
            type: "string",
            description: "Duration (e.g. '1 hour', '30 minutes')",
          },
        },
        required: ["title", "datetime"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_calendar_events",
      description: "List upcoming calendar events for a given date",
      parameters: {
        type: "object",
        properties: {
          date: {
            type: "string",
            description: "Date to check (e.g. 'today', 'tomorrow', '2025-01-15')",
          },
        },
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "read_emails",
      description: "Read recent emails from inbox",
      parameters: {
        type: "object",
        properties: {
          count: { type: "number", description: "Number of emails to fetch" },
          filter: {
            type: "string",
            description: "Filter by sender, subject, or keyword",
          },
        },
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "send_email",
      description: "Send an email",
      parameters: {
        type: "object",
        properties: {
          to: { type: "string", description: "Recipient email address" },
          subject: { type: "string", description: "Email subject" },
          body: { type: "string", description: "Email body content" },
        },
        required: ["to", "subject", "body"],
      },
    },
  },
];

type ToolArgs = Record<string, unknown>;

const toolHandlers: Record<string, (args: ToolArgs) => Promise<string>> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  create_calendar_event: (args) => createCalendarEvent(args as any),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  list_calendar_events: (args) => listCalendarEvents(args as any),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  read_emails: (args) => readEmails(args as any),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  send_email: (args) => sendEmail(args as any),
};

export async function executeTool(
  name: string,
  args: ToolArgs
): Promise<string> {
  const handler = toolHandlers[name];
  if (!handler) return `Unknown tool: ${name}`;
  return handler(args);
}
