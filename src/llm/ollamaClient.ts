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
  try {
    const response = await ollama.chat({
      model: config.model,
      messages,
      tools,
      stream: false,
    });

    return {
      content: response.message.content,
      toolCalls: response.message.tool_calls as ChatResponse["toolCalls"],
    };
  } catch (err) {
    logger.error("Ollama error:", err);
    throw new Error("Failed to reach local model. Is Ollama running?");
  }
}
