/**
 * Safely parse JSON from LLM output.
 * Strips markdown code fences if present.
 */
export function safeParseJSON<T = unknown>(text: string): T | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : text;

  try {
    return JSON.parse(raw.trim()) as T;
  } catch {
    return null;
  }
}
