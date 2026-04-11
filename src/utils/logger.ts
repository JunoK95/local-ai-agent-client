const levels = ["debug", "info", "warn", "error"] as const;
type Level = (typeof levels)[number];

const current: Level = (process.env.LOG_LEVEL as Level) ?? "info";

function log(level: Level, ...args: unknown[]) {
  if (levels.indexOf(level) >= levels.indexOf(current)) {
    const prefix = { debug: "🔍", info: "ℹ️ ", warn: "⚠️ ", error: "❌" }[level];
    console.log(`${prefix} [${level.toUpperCase()}]`, ...args);
  }
}

export const logger = {
  debug: (...args: unknown[]) => log("debug", ...args),
  info: (...args: unknown[]) => log("info", ...args),
  warn: (...args: unknown[]) => log("warn", ...args),
  error: (...args: unknown[]) => log("error", ...args),
};
