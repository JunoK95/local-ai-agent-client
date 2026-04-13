# local-ai-agent

A Telegram bot that uses a locally running LLM (via Ollama) as an AI agent with tool-calling support for Google Calendar and Gmail.

## How it works

```
Telegram → agent loop → Ollama (local LLM) → tools (Calendar / Gmail)
```

The agent maintains per-user conversation history and runs a think → act → observe loop. The LLM decides when to call tools using Ollama's native function-calling API.

## Requirements

- [Ollama](https://ollama.com) running locally
- A model with tool-calling support (`qwen2.5:7b` recommended)
- A Telegram bot token from [@BotFather](https://t.me/BotFather)
- Node.js 20+

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

```env
TELEGRAM_BOT_TOKEN=your_token_here
OLLAMA_URL=http://localhost:11434
MODEL=qwen2.5:7b
```

### Google Calendar & Gmail (optional)

1. Create a project in [Google Cloud Console](https://console.cloud.google.com)
2. Enable the **Calendar API** and **Gmail API**
3. Create an OAuth2 credential (type: **Desktop app**)
4. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `.env`
5. Run the one-time auth flow:

```bash
npm run auth
```

## Usage

```bash
ollama serve          # keep running in a separate terminal
npm run dev           # start the bot
```

Send `/start` to your bot on Telegram to begin. Send `/clear` to reset the conversation.

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with hot-reload |
| `npm run build` | Compile TypeScript |
| `npm run start` | Run compiled output |
| `npm run auth` | One-time Google OAuth2 setup |
| `npm run typecheck` | Type-check without building |

## Adding tools

1. Create `src/tools/yourTool.ts`
2. Add the tool definition to `toolDefinitions` in `src/tools/index.ts`
3. Add the handler to `toolHandlers` in `src/tools/index.ts`

## Models

Requires a model with tool-calling support. Tested with `qwen2.5:7b`. Set via `MODEL` in `.env`.
