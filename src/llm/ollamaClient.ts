import { Ollama } from "ollama";
import type { Message, Tool } from "ollama";
import { config } from "../utils/config";
import { logger } from "../utils/logger";

export type { Message };

export interface ChatResponse {
  content: string;
  toolCalls?: Array<{
    function: {
      name: string;
      arguments: Record<string, unknown>;
    };
  }>;
}

const ollama = new Ollama({ host: config.ollamaUrl });

export async function chat(
  messages: Message[],
  tools?: Tool[]
): Promise<ChatResponse> {
  const last = messages.at(-1);
  logger.info(`→ Ollama [${config.model}] | ${messages.length} msg(s) | last: [${last?.role}] ${String(last?.content).slice(0, 120)}`);
  logger.debug("→ Full messages:", JSON.stringify(messages, null, 2));

  const start = Date.now();

  try {
    const response = await ollama.chat({
      model: config.model,
      messages,
      tools,
      stream: false,
    });

    const ms = Date.now() - start;
    const hasTools = (response.message.tool_calls?.length ?? 0) > 0;

    if (hasTools) {
      logger.info(`← Ollama (${ms}ms) | tool_calls: ${response.message.tool_calls!.map((t) => t.function.name).join(", ")}`);
    } else {
      logger.info(`← Ollama (${ms}ms) | "${response.message.content.slice(0, 120)}"`);
    }

    return {
      content: response.message.content,
      toolCalls: response.message.tool_calls as ChatResponse["toolCalls"],
    };
  } catch (err) {
    logger.error("Ollama error:", err);
    throw new Error("Failed to reach local model. Is Ollama running?");
  }
}
