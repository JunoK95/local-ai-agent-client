import { config } from "./utils/config";
import { logger } from "./utils/logger";
import { startTelegramBot } from "./bot/telegramBot";

async function main() {
  logger.info("🤖 Starting Local AI Agent...");
  logger.info(`📦 Model:      ${config.model}`);
  logger.info(`🌐 Ollama URL: ${config.ollamaUrl}`);

  startTelegramBot();

  logger.info("✅ Agent is running. Send a message on Telegram to begin.");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
