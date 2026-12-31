import { compactLocalAIConversationHistory, readLocalAIConversationHistory, type LocalAIConversationTurn as Turn } from "./local-ai";
import type { Locale } from "./site";

// The active thread keeps its original session key. Only completed local
// exchanges can enter the archive. A web brief, a file or a private question
// cannot become a title, a preview or a restored model instruction.
const threadLimit = 12;
const archiveLimit = 480_000;
export function localMessages(turns: readonly Turn[]) {
  return turns.filter(turn => !turn.transient && !turn.lookup && !turn.web);
}

export function readThreads(raw: string | null, locale: Locale): Turn[][] {
  if (!raw || raw.length > archiveLimit) return [];
  try {
    const rows: unknown = JSON.parse(raw);
    if (!Array.isArray(rows)) return [];
    return rows.slice(0,threadLimit).flatMap(row => {
      if (!Array.isArray(row)) return [];
      const messages=readLocalAIConversationHistory(JSON.stringify(row),locale);
      return messages.length ? [messages] : [];
    });
  } catch { return []; }
}

export function switchThreads(current: Turn[], archive: Turn[][], open?: number) {
  const next = open === undefined ? [] : archive[open] ?? [];
  const rest = archive.filter((_, index) => index !== open);
  const keep = compactLocalAIConversationHistory(localMessages(current));
  if (keep.length) rest.unshift(keep);
  rest.length = Math.min(rest.length, threadLimit);
  while (rest.length && JSON.stringify(rest).length > archiveLimit) rest.pop();
  return {next, archive:rest};
}
