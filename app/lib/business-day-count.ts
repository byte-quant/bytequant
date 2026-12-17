const dayMs = 86_400_000;

// Ordinal days have no time of day, offset or daylight-saving transition.
function civilDay(value: string): number | null {
  const iso = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const ms = Date.parse(iso + "T00:00:00Z");
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== iso) return null;
  return ms / dayMs;
}

function weekday(day: number) {
  // The Unix epoch was a Thursday (4). Normalize the remainder before 1970.
  return (((day + 4) % 7) + 7) % 7;
}

type Count = { business: number; weekends: number; holidays: number };
type Failure = { error: "date" | "order" | "holiday" };

export function countBusinessDays(startText: string, endText: string, holidayText: string): Count | Failure {
  const start = civilDay(startText), end = civilDay(endText);
  if (start === null || end === null) return { error: "date" };
  if (end < start) return { error: "order" };

  const total = end - start + 1;
  let weekends = Math.floor(total / 7) * 2;
  for (let i = 0; i < total % 7; i++) {
    const day = weekday(start + i);
    if (day === 0 || day === 6) weekends++;
  }

  const excluded = new Set<number>();
  for (const token of holidayText.split(/\s+/).filter(Boolean)) {
    const date = civilDay(token);
    if (date === null) return { error: "holiday" };
    if (date >= start && date <= end && weekday(date) !== 0 && weekday(date) !== 6) excluded.add(date);
  }
  return { business: total - weekends - excluded.size, weekends, holidays: excluded.size };
}
