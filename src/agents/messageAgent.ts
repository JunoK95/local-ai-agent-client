import type { Message } from "../llm/ollamaClient";
import { chat } from "../llm/ollamaClient";
import { systemPrompt } from "../llm/prompts";
import { toolDefinitions, executeTool } from "../tools/index";
import { config } from "../utils/config";
import { logger } from "../utils/logger";

// Per-chat conversation history (in-memory)
const conversationHistory = new Map<number, Message[]>();

function getHistory(chatId: number): Message[] {
  if (!conversationHistory.has(chatId)) {
    conversationHistory.set(chatId, [{ role: "system", content: systemPrompt }]);
  }
  return conversationHistory.get(chatId)!;
}

export function clearHistory(chatId: number): void {
  conversationHistory.delete(chatId);
  logger.info(`🗑️ Cleared history for chatId ${chatId}`);
}

export async function handleMessage(
  chatId: number,
  userMessage: string
): Promise<string> {
  const history = getHistory(chatId);
  history.push({ role: "user", content: userMessage });
  logger.info(`🧠 [${chatId}] "${userMessage}"`);

  // Agent loop: think → act → observe → repeat
  for (let i = 0; i < config.maxAgentIterations; i++) {
    logger.info(`💭 Thinking... (iteration ${i + 1}/${config.maxAgentIterations})`);
    const response = await chat(history, toolDefinitions);

    // No tool calls → final answer
    if (!response.toolCalls || response.toolCalls.length === 0) {
      history.push({ role: "assistant", content: response.content });
      return response.content;
    }

    // Append assistant turn with tool calls
    history.push({
      role: "assistant",
      content: response.content,
      tool_calls: response.toolCalls,
    } as Message);

    // Execute each tool and feed results back
    for (const toolCall of response.toolCalls) {
      const { name, arguments: args } = toolCall.function;
      logger.info(`🔧 Tool: ${name}`, args);

      const result = await executeTool(name, args as Record<string, unknown>);
      logger.info(`✅ Result: ${result}`);

      history.push({ role: "tool", content: result } as Message);
    }

    // LLM will now reason about tool results in the next iteration
  }

  logger.warn(`⚠️ Max iterations (${config.maxAgentIterations}) reached for chatId ${chatId}`);
  return "I wasn't able to complete that request. Please try again.";
}
