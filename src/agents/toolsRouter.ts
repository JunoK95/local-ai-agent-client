/**
 * toolsRouter is intentionally thin — routing is handled by the LLM
 * via Ollama's native tool-calling API in messageAgent.ts.
 *
 * Use this file for any pre/post-processing or custom routing logic
 * that should happen outside the LLM decision loop.
 */

export function isToolName(name: string, toolNames: string[]): boolean {
  return toolNames.includes(name);
}
