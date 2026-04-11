import dotenv from "dotenv";
dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required env var: ${key}`);
  return value;
}

export const config = {
  telegramToken: requireEnv("TELEGRAM_BOT_TOKEN"),
  ollamaUrl: process.env.OLLAMA_URL ?? "http://localhost:11434",
  model: process.env.MODEL ?? "llama3",
  maxAgentIterations: parseInt(process.env.MAX_AGENT_ITERATIONS ?? "5"),
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID ?? "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    redirectPort: parseInt(process.env.GOOGLE_REDIRECT_PORT ?? "3000"),
  },
};
