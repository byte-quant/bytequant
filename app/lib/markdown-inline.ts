export function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function emphasis(value:string) {
  return escapeHtml(value)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/_([^_]+)_/g, "<em>$1</em>");
}

// Parse links before formatting. Never run Markdown substitution on an href,
// code span or any HTML already produced by this renderer.
export function inlineMarkdown(value: string) {
  const tokens = /\x60([^\x60]+)\x60|\[([^\[\]]+)\]\(((?:https?:\/\/|mailto:)[^()\s]+)\)/giu;
  const parts: string[] = [];
  let start = 0;
  for (const match of value.matchAll(tokens)) {
    const [raw,code,label,target] = match;
    parts.push(emphasis(value.slice(start,match.index)));
    start = match.index + raw.length;
    if (code !== undefined) {
      parts.push("<code>"+escapeHtml(code)+"</code>");
      continue;
    }
    let safe = false;
    try {
      const url = new URL(target);
      safe = !url.username && !url.password && ["http:","https:","mailto:"].includes(url.protocol) &&
        !/["<>\\\p{Cc}\p{Bidi_Control}]|%0[ad]/iu.test(target);
    } catch { /* Keep invalid links as plain text. */ }
    parts.push(safe ? '<a href="'+escapeHtml(target)+'" rel="noopener noreferrer">'+emphasis(label)+'</a>' : escapeHtml(raw));
  }
  return parts.join("")+emphasis(value.slice(start));
}
