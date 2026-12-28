// Show the first differing line, with a small amount of context on each side.
// Array.from keeps the two halves of a supplementary character together.
export function firstChange(left: string, right: string) {
  if (left === right) return null;
  const a = left.split("\n"), b = right.split("\n");
  let row = 0;
  while (a[row] === b[row]) row++;
  const x = Array.from(a[row] ?? ""), y = Array.from(b[row] ?? "");
  let offset = 0;
  while (offset < x.length && x[offset] === y[offset]) offset++;
  const start = Math.max(offset - 18, 0);
  function fragment(value: string[], exists: boolean) {
    if (!exists) return null;
    // JSON notation distinguishes an empty line from a missing one and exposes tabs.
    return (start ? "…" : "") + JSON.stringify(value.slice(start, offset + 36).join("")) +
      (value.length > offset + 36 ? "…" : "");
  }
  return { line: row + 1, a: fragment(x, row < a.length), b: fragment(y, row < b.length) };
}
