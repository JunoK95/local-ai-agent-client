import TelegramBot from "node-telegram-bot-api";
import { handleMessage, clearHistory } from "../agents/messageAgent";
import { config } from "../utils/config";
import { logger } from "../utils/logger";

export function startTelegramBot(): void {
  const bot = new TelegramBot(config.telegramToken, { polling: true });

  logger.info("📡 Telegram bot connected");

  bot.on("message", async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;

    if (!text) return;

    if (text === "/start") {
      bot.sendMessage(chatId, "👋 Hi! I'm your local AI assistant. How can I help?");
      return;
    }

    if (text === "/clear") {
      clearHistory(chatId);
      bot.sendMessage(chatId, "🗑️ Conversation cleared.");
      return;
    }

    try {
      bot.sendChatAction(chatId, "typing");
      const response = await handleMessage(chatId, text);
      bot.sendMessage(chatId, response);
    } catch (err) {
      logger.error("Error handling message:", err);
      bot.sendMessage(chatId, "❌ Something went wrong. Please try again.");
    }
  });

  bot.on("polling_error", (err) => {
    logger.error("Telegram polling error:", err);
  });
}
