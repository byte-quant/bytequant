export type HeadingRow = { level: number; text: string; line: number; start: number; end: number };
export type HeadingIssue =
  | { kind: "jump"; line: number; from: number; to: number }
  | { kind: "duplicate"; line: number; firstLine: number }
  | { kind: "empty"; line: number };
export type HeadingReport = { kind: "ok"; headings: HeadingRow[]; issues: HeadingIssue[] }
  | { kind: "blank" | "none" | "limit" };

export const HEADING_INPUT_LIMIT = 200_000;
export const HEADING_RESULT_LIMIT = 400;

// Narrow inspection of ATX document-level lines, not a full Markdown parser.
export function inspectAtxHeadings(input: string): HeadingReport {
  if (input.length > HEADING_INPUT_LIMIT) return { kind: "limit" };
  if (!input.trim()) return { kind: "blank" };
  const headings: HeadingRow[] = [], issues: HeadingIssue[] = [];
  const seen = new Map<string, number>();
  let fence: { character: string; count: number } | null = null;
  let cursor = 0, sourceLine = 0;
  for (const part of input.matchAll(/([^\r\n]*)(\r\n|\r|\n|$)/gu)) {
    if (!part[0]) break;
    sourceLine += 1;
    const line = part[1], start = cursor;
    cursor += part[0].length;
    const possibleFence = /^ {0,3}(\x60{3,}|~{3,})(.*)$/u.exec(line);
    if (fence) {
      if (possibleFence && possibleFence[1][0] === fence.character &&
          possibleFence[1].length >= fence.count && /^[ \t]*$/u.test(possibleFence[2])) fence = null;
      continue;
    }
    if (possibleFence && (possibleFence[1][0] === "~" || !possibleFence[2].includes("\x60"))) {
      fence = { character: possibleFence[1][0], count: possibleFence[1].length };
      continue;
    }
    const marker = /^ {0,3}(#{1,6})(?=[ \t]|$)[ \t]*(.*)$/u.exec(line);
    if (!marker) continue;
    if (headings.length >= HEADING_RESULT_LIMIT) return { kind: "limit" };
    const text = marker[2].replace(/(?:^|[ \t])#+[ \t]*$/u, "").trim();
    const level = marker[1].length, previous = headings.at(-1);
    headings.push({ level, text, line: sourceLine, start, end: start + line.length });
    if (!text) issues.push({ kind: "empty", line: sourceLine });
    if (previous && level > previous.level + 1) issues.push({ kind: "jump", line: sourceLine, from: previous.level, to: level });
    const key = text.toLowerCase(), first = seen.get(key);
    if (text && first !== undefined) issues.push({ kind: "duplicate", line: sourceLine, firstLine: first });
    if (text && first === undefined) seen.set(key, sourceLine);
  }
  return headings.length ? { kind: "ok", headings, issues } : { kind: "none" };
}
