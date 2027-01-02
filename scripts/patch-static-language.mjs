import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const languages = new Map([["en", "en"], ["de", "de"], ["zh", "zh-CN"]]);

// Static hosting cannot supply these HTTP headers. A meta CSP applies only to
// subsequent resources, so put both policies before Next's preloads and scripts.
// Keep the charset first and leave the policies and the hydration data intact.
function orderPolicies(html) {
  const end = html.indexOf("</head>");
  if (end < 0) return html;
  const head = html.slice(0, end);
  const start = /<head>\s*<meta charset="utf-8"\s*\/?>/i;
  if (!start.test(head)) return html;
  const policy = /<meta (?:http-equiv="Content-Security-Policy"|name="referrer") [^>]+>/gi;
  const tags = head.match(policy);
  if (!tags) return html;
  return head.replace(policy, "").replace(start, tag => tag + tags.join("")) + html.slice(end);
}

// Cloudflare otherwise replaces the public publisher address with a placeholder
// and an online-only decoder. Keep the SSR link intact for offline hydration.
// Match only our own rendered anchors, never escaped RSC data or other emails.
function preservePublisherLinks(html, path) {
  const links = html.replace(
    /(?<!<!--email_off-->)(<a\b[^>]*\shref="mailto:bytequant@yahoo\.com(?:\?[^"]*)?"[^>]*>[\s\S]*?<\/a>)/gu,
    "<!--email_off-->$1<!--/email_off-->"
  );
  // A reserved example address is data in the masking tutorial. Wrap the whole
  // leaf, since a comment inside a React text node would split it in two.
  if (!/[\\/](?:workstation|is-istasyonu)[\\/]index\.html$/u.test(path)) return links;
  return links.replace(
    /(?<!<!--email_off-->)(<p>[^<>]*ada@example\.com[^<>]*lin@example\.com[^<>]*<\/p>)/gu,
    "<!--email_off-->$1<!--/email_off-->"
  );
}

async function patchDirectory(directory, language) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "_next") await patchDirectory(path, language ?? languages.get(entry.name) ?? "tr");
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith(".html")) continue;

    const html = await readFile(path, "utf8");
    const localized = language && language !== "tr"
      ? html.replace(/(<html\b[^>]*?\s)lang="tr"/i, `$1lang="${language}"`)
      : html;
    const result = preservePublisherLinks(orderPolicies(localized), path);
    if (result !== html) await writeFile(path, result, "utf8");
  }
}

await patchDirectory(fileURLToPath(new URL("../out/", import.meta.url)));

// Invalidate cached HTML and its fingerprinted assets together on a new release.
const worker=new URL("../out/sw.js",import.meta.url);
const shell=createHash("sha256");
for(const path of ["index.html","en/index.html","de/index.html","zh/index.html",
  "is-istasyonu/index.html","en/workstation/index.html","de/workstation/index.html","zh/workstation/index.html",
  "app-192.png","app-icon.svg","app-icon-maskable.svg","pwa/icon-512.png","pwa/maskable-512.png","pwa/apple.png","en/app.webmanifest","de/app.webmanifest","zh/app.webmanifest","ajan/index.html","en/agent/index.html","de/agent/index.html","zh/agent/index.html","offline.html","offline.js","manifest.webmanifest","sw.js"])
  shell.update(await readFile(new URL("../out/"+path,import.meta.url)));
const sw=await readFile(worker,"utf8");
await writeFile(worker,sw.replace("bytequant-shell-v15-BUILD","bytequant-shell-v15-"+shell.digest("hex").slice(0,14)));
