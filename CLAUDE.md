# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install          # install dependencies
npm run auth         # one-time Google OAuth2 flow (required for calendar/email)
npm run dev          # run with hot-reload (tsx watch)
npm run build        # compile TypeScript → dist/
npm run start        # run compiled output
npm run typecheck    # type-check without emitting
```

Copy `.env.example` to `.env` and fill in values before running.

Ollama must be running locally (`ollama serve`) with the configured model pulled (`ollama pull llama3`).

Google credentials (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) come from Google Cloud Console — create an OAuth2 "Desktop app" credential with Calendar API and Gmail API enabled. Run `npm run auth` once to complete the browser flow; tokens are saved to `.google-tokens.json` and auto-refreshed.

## Architecture

Telegram → `telegramBot.ts` → `messageAgent.ts` (agent loop) → `ollamaClient.ts` → Ollama

**Agent loop** (`src/agents/messageAgent.ts`): The core is a think→act→observe loop (up to `MAX_AGENT_ITERATIONS`). Each chat session maintains its own in-memory `Message[]` history keyed by Telegram `chatId`. The loop calls Ollama with the full history and all tool definitions. If Ollama returns `tool_calls`, each tool is executed and the result is appended as a `role: "tool"` message before the next iteration. When Ollama returns plain text (no tool calls), that is the final response.

**Tool calling** (`src/tools/index.ts`): Tools are defined in Ollama's native function-calling schema and dispatched through `executeTool()`. Adding a new tool means: implement the function in `src/tools/`, add its `Tool` definition to `toolDefinitions`, and add its handler to `toolHandlers`.

**Ollama client** (`src/llm/ollamaClient.ts`): Uses the `/api/chat` endpoint (message history) via the `ollama` npm package, not `/api/generate`. This is required for multi-turn conversation and tool calling.

**LLM routing**: Tool selection is done by the LLM itself via native tool calling — `toolsRouter.ts` exists for custom pre/post processing logic outside the LLM loop and is intentionally minimal.

## Key files

| File | Purpose |
|------|---------|
| `src/index.ts` | Entry point |
| `src/agents/messageAgent.ts` | Agent loop + conversation history |
| `src/llm/ollamaClient.ts` | Ollama chat API wrapper |
| `src/llm/prompts.ts` | System prompt |
| `src/tools/index.ts` | Tool registry + dispatcher |
| `src/tools/calendarTool.ts` | Google Calendar (create + list events) |
| `src/tools/emailTool.ts` | Gmail (read inbox + send) |
| `src/auth/googleAuth.ts` | OAuth2 client factory + token persistence |
| `src/scripts/auth.ts` | One-time auth flow (local HTTP callback server) |
| `src/utils/config.ts` | Env var loading (fails fast on missing required vars) |

## Adding tools

1. Create `src/tools/yourTool.ts` with exported async functions
2. Add `Tool` definition(s) to `toolDefinitions` in `src/tools/index.ts`
3. Add handler entry to `toolHandlers` in `src/tools/index.ts`

## Models

Tool calling requires a model that supports it. Tested with: `llama3`, `qwen2.5`. Set via `MODEL` env var.
