import { google } from "googleapis";
import type { gmail_v1 } from "googleapis";
import { getAuthClient } from "../auth/googleAuth";
import { logger } from "../utils/logger";

function decodeBody(message: gmail_v1.Schema$Message): string {
  // Try multipart parts first, then top-level body
  const parts = message.payload?.parts ?? [];
  const textPart = parts.find((p) => p.mimeType === "text/plain");
  const data = textPart?.body?.data ?? message.payload?.body?.data;
  if (!data) return "(no body)";
  return Buffer.from(data, "base64").toString("utf-8").trim();
}

function getHeader(message: gmail_v1.Schema$Message, name: string): string {
  return (
    message.payload?.headers?.find(
      (h) => h.name?.toLowerCase() === name.toLowerCase()
    )?.value ?? ""
  );
}

export async function readEmails(args: {
  count?: number;
  filter?: string;
}): Promise<string> {
  logger.info("📧 Email: read", args);

  const auth = await getAuthClient();
  const gmail = google.gmail({ version: "v1", auth });

  const maxResults = args.count ?? 5;
  const q = args.filter ?? "";

  const listRes = await gmail.users.messages.list({
    userId: "me",
    maxResults,
    q,
  });

  const messages = listRes.data.messages ?? [];
  if (messages.length === 0) {
    return "No emails found.";
  }

  const summaries = await Promise.all(
    messages.map(async (m) => {
      const msg = await gmail.users.messages.get({
        userId: "me",
        id: m.id!,
        format: "full",
      });
      const from = getHeader(msg.data, "from");
      const subject = getHeader(msg.data, "subject");
      const body = decodeBody(msg.data);
      return `From: ${from}\nSubject: ${subject}\n${body.slice(0, 300)}${body.length > 300 ? "…" : ""}`;
    })
  );

  return `📧 ${summaries.length} email(s):\n\n${summaries.join("\n\n---\n\n")}`;
}

export async function sendEmail(args: {
  to: string;
  subject: string;
  body: string;
}): Promise<string> {
  logger.info("📧 Email: send to", args.to);

  const auth = await getAuthClient();
  const gmail = google.gmail({ version: "v1", auth });

  // Get sender's address
  const profile = await gmail.users.getProfile({ userId: "me" });
  const from = profile.data.emailAddress ?? "me";

  const raw = Buffer.from(
    [
      `From: ${from}`,
      `To: ${args.to}`,
      `Subject: ${args.subject}`,
      `Content-Type: text/plain; charset=utf-8`,
      "",
      args.body,
    ].join("\n")
  )
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw },
  });

  return `📧 Email sent to ${args.to} — "${args.subject}"`;
}
