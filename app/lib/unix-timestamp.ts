export type TimestampUnit = "seconds" | "milliseconds";
export type TimestampMode = "auto" | TimestampUnit;

export function parseUnixTimestamp(input: string, mode: TimestampMode) {
  const value = input.trim();
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) return null;
  const raw = Number(value);
  const unit: TimestampUnit = mode === "auto"
    ? (Math.abs(raw) < 100_000_000_000 ? "seconds" : "milliseconds")
    : mode;
  const date = new Date(unit === "seconds" ? raw * 1000 : raw);
  return Number.isNaN(date.getTime()) ? null : { date, unit };
}
