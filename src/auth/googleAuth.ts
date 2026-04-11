import { google } from "googleapis";
import type { OAuth2Client } from "google-auth-library";
import fs from "fs/promises";
import path from "path";
import { config } from "../utils/config";
import { logger } from "../utils/logger";

const TOKEN_PATH = path.join(process.cwd(), ".google-tokens.json");

export const REDIRECT_URI = `http://localhost:${config.google.redirectPort}`;

export const SCOPES = [
  "https://www.googleapis.com/auth/calendar",
  "https://www.googleapis.com/auth/gmail.modify",
];

export function createOAuth2Client(): OAuth2Client {
  return new google.auth.OAuth2(
    config.google.clientId,
    config.google.clientSecret,
    REDIRECT_URI
  );
}

export async function getAuthClient(): Promise<OAuth2Client> {
  const auth = createOAuth2Client();

  let tokens: Record<string, unknown>;
  try {
    tokens = JSON.parse(await fs.readFile(TOKEN_PATH, "utf-8"));
  } catch {
    throw new Error(
      "Google not authenticated. Run: npm run auth"
    );
  }

  auth.setCredentials(tokens);

  // Persist refreshed tokens automatically
  auth.on("tokens", async (newTokens) => {
    try {
      const current = JSON.parse(
        await fs.readFile(TOKEN_PATH, "utf-8").catch(() => "{}")
      );
      await fs.writeFile(
        TOKEN_PATH,
        JSON.stringify({ ...current, ...newTokens }, null, 2)
      );
      logger.debug("Google tokens refreshed and saved.");
    } catch (err) {
      logger.error("Failed to save refreshed Google tokens:", err);
    }
  });

  return auth;
}

export async function saveTokens(tokens: Record<string, unknown>): Promise<void> {
  await fs.writeFile(TOKEN_PATH, JSON.stringify(tokens, null, 2));
  logger.info(`✅ Tokens saved to ${TOKEN_PATH}`);
}
