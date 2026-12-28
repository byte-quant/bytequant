import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve("out");
const walk = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(path.join(directory, entry.name)) : path.join(directory, entry.name));
const files = walk(root);
const htmlFiles = files.filter((file) => file.endsWith(".html"));
const brokenLinks = new Set();
const invalidSchemas = new Set();
const localeCanonicalErrors = new Set();
const documentQualityErrors = new Set();
let schemaBlocks = 0;
const chunks = new Set();
const indexedPages = new Map();
const origin = "https://bytequant.org";
for (const file of files) {
  const name = path.relative(root, file).replaceAll("\\", "/");
  if (!/^_next\/static\/.+\.(css|js)$/.test(name)) continue;
  const bytes = readFileSync(file);
  assert.ok(bytes.length && bytes.equals(readFileSync(path.join(".next", name.slice(6)))), "Damaged export: "+name);
  chunks.add("/"+name);
}
assert.ok(chunks.size, "No exported assets");

function localTargetExists(href) {
  const pathname = decodeURI(href.split("#")[0].split("?")[0]);
  if (!pathname || pathname === "/") return existsSync(path.join(root, "index.html"));
  const relative = pathname.replace(/^\//, "");
  return existsSync(path.join(root, relative)) || existsSync(path.join(root, relative, "index.html")) || existsSync(path.join(root, `${relative}.html`));
}

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  for (const [,asset] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"?]+\.(?:css|js))[?"]/g)) {
    assert.ok(chunks.has(asset), file+" missing "+asset);
  }
  const relativeFile = path.relative(root, file).replaceAll("\\", "/");
  const expectedLang = relativeFile === "offline.html" ? "en" : relativeFile.startsWith("de/") ? "de" : relativeFile.startsWith("zh/") ? "zh-CN" : relativeFile.startsWith("en/") ? "en" : "tr";
  const htmlLang = /<html[^>]+lang="([^"]+)"/i.exec(html)?.[1];
  if (htmlLang !== expectedLang) documentQualityErrors.add(`${relativeFile}: lang=${htmlLang ?? "missing"}, expected ${expectedLang}`);
  if (!/<title>[^<]{8,}<\/title>/i.test(html)) documentQualityErrors.add(`${relativeFile}: missing or empty title`);
  const description = /<meta[^>]+name="description"[^>]+content="([^"<>]+)"|<meta[^>]+content="([^"<>]+)"[^>]+name="description"/i.exec(html);
  const descriptionText = description?.[1] ?? description?.[2] ?? "";
  const minimumDescriptionLength = expectedLang === "zh-CN" ? 14 : 40;
  if (descriptionText.trim().length < minimumDescriptionLength) documentQualityErrors.add(`${relativeFile}: missing or shallow description`);
  if (!/<meta[^>]+name="viewport"[^>]+content="[^"]*width=device-width|<meta[^>]+content="[^"]*width=device-width[^>]+name="viewport"/i.test(html)) documentQualityErrors.add(`${relativeFile}: missing responsive viewport`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  if (new Set(ids).size !== ids.length) documentQualityErrors.add(`${relativeFile}: duplicate element id`);
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    schemaBlocks += 1;
    try {
      JSON.parse(match[1]);
    } catch {
      invalidSchemas.add(path.relative(root, file));
    }
  }
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const href = match[1];
    if (href.startsWith("/") && !href.startsWith("/_next/") && !localTargetExists(href)) brokenLinks.add(`${path.relative(root, file)} -> ${href}`);
  }
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1] ?? /<link href="([^"]+)" rel="canonical"/.exec(html)?.[1];
  if (relativeFile.endsWith("index.html")) {
    const url = origin + "/" + relativeFile.slice(0, -"index.html".length);
    const head = html.split("</head>", 1)[0];
    const alternates = new Set([...head.matchAll(/<link rel="alternate" hreflang="[^"]+" href="([^"]+)"/gi)].map(match => match[1]));
    const links = new Set();
    for (const [,href] of html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g)) {
      if (!href.startsWith("/") || href.startsWith("//")) continue;
      const target = href.split(/[?#]/, 1)[0].replace(/\/?$/, "/");
      links.add(origin + target);
    }
    indexedPages.set(url, {
      canonical, alternates, links, descriptionText,
      languageLinks: languages(head),
      locale: expectedLang.slice(0,2),
      preview: /<meta name="googlebot" content="[^"]*max-image-preview:large/iu.test(head),
      title: /<title>(.*?)<\/title>/.exec(head)?.[1],
      blocked: /<meta name="(?:robots|googlebot)" content="[^"]*\b(?:noindex|none)\b/i.test(head),
      manifest: /<link rel="manifest" href="([^"]+)"/.exec(head)?.[1],
      expectedManifest: expectedLang === "tr" ? "/manifest.webmanifest" : "/" + expectedLang.slice(0,2) + "/app.webmanifest",
    });
  }
  const expectedLocalePrefix = relativeFile.startsWith("de/") ? "/de/" : relativeFile.startsWith("zh/") ? "/zh/" : relativeFile.startsWith("en/") ? "/en/" : null;
  if (canonical && expectedLocalePrefix && !new URL(canonical).pathname.startsWith(expectedLocalePrefix)) localeCanonicalErrors.add(`${relativeFile} -> ${canonical}`);
  if (/http-equiv="X-Content-Type-Options"/i.test(html)) localeCanonicalErrors.add(`${relativeFile} contains an ineffective X-Content-Type-Options meta tag`);
}

const sitemap = readFileSync(path.join(root, "sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
// A self-reference and a return link alone cannot catch swapped language
// codes. Verify the language and x-default for each URL in HTML AND XML.
function languages(markup) {
  const matched = [...markup.matchAll(/<(?:xhtml:)?link\b[^>]*\bhreflang="([^"]+)"[^>]*>/giu)];
  const pairs = matched.map(([tag,lang])=>[lang.toLowerCase(),tag.match(/\bhref="([^"]+)"/iu)?.[1]]);
  const result = new Map(pairs);
  assert.equal(result.size,pairs.length,"Repeated language codes in "+pairs[0]?.[1]);
  return result;
}
let languageCount = 0;
for (const [entry,url] of sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/gu)) {
  const {languageLinks,locale,preview}=indexedPages.get(url)??{};
  assert.ok(languageLinks, "Missing indexed HTML for "+url);
  assert.deepEqual(languages(entry),languageLinks, "Sitemap and page disagree for "+url);
  assert.equal(languageLinks.get(locale),url,"Wrong locale at "+url);
  assert.ok(languageLinks.has("x-default"), "Missing fallback "+url);
  if (/\/(?:araclar|tools|blog)\/[^/]+\/$/u.test(url)) assert.ok(preview,"Missing image preview on "+url);
  for (const [lang,target] of languageLinks) {
    if(lang!=="x-default") assert.equal(indexedPages.get(target)?.locale,lang.split("-")[0], "Wrong target language at "+url+" for "+lang);
    languageCount++;
  }
}
assert.ok(languageCount >= sitemapUrls.length*5, "Incomplete multilingual sitemap");
console.log("Language links checked in sitemap and HTML:", languageCount);
const mapped = new Set(sitemapUrls);
const titles = new Map();
const descriptions = new Map();
for (const url of mapped) {
  const page = indexedPages.get(url);
  assert.ok(page && page.canonical === url && !page.blocked, "Missing, noncanonical or blocked page " + url);
  assert.equal(page.manifest, page.expectedManifest, "Incorrect install language on " + url);
  assert.ok(page.alternates.has(url), "Missing self-reference on " + url);
  for (const alternate of page.alternates) {
    assert.ok(mapped.has(alternate) && indexedPages.get(alternate)?.alternates.has(url), "Missing return link " + url + " -> " + alternate);
  }
  for (const [field, values] of [["title", titles], ["descriptionText", descriptions]]) {
    const key = page[field]?.trim();
    assert.ok(key && !values.has(key), "Missing or duplicate " + field + " on " + url + " and " + values.get(key));
    values.set(key, url);
  }
}
// Only actual links from reachable pages count, not schema URLs or translation tags.
const reached = new Set([origin + "/"]);
for (const url of reached) {
  for (const target of indexedPages.get(url).links) if (mapped.has(target)) reached.add(target);
}
const unreachable = sitemapUrls.filter(url => !reached.has(url));
assert.equal(unreachable.length, 0, "No crawl path from home to " + unreachable.slice(0, 5).join(", "));
assert.equal(invalidSchemas.size, 0, `Invalid JSON-LD: ${[...invalidSchemas].join(", ")}`);
assert.equal(brokenLinks.size, 0, `Broken internal links:\n${[...brokenLinks].slice(0, 20).join("\n")}`);
assert.equal(localeCanonicalErrors.size, 0, `Locale/canonical errors:\n${[...localeCanonicalErrors].slice(0, 20).join("\n")}`);
assert.equal(documentQualityErrors.size, 0, `Document quality errors:\n${[...documentQualityErrors].slice(0, 30).join("\n")}`);
assert.equal(new Set(sitemapUrls).size, sitemapUrls.length, "Sitemap contains duplicate canonical URLs.");
assert.ok(sitemap.includes('hreflang="x-default"'), "Sitemap is missing x-default alternates.");
assert.ok(sitemapUrls.every((url) => {
  const pathname = new URL(url).pathname;
  const match = /\/(?:araclar|tools|blog|referanslar|references)\/([^/]+)\/?$/.exec(pathname);
  return !match || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(match[1]);
}), "Sitemap contains a non-canonical or non-ASCII slug.");
for (const pathName of ["/ajan/", "/en/agent/", "/de/agent/", "/zh/agent/", "/is-istasyonu/", "/en/workstation/", "/de/workstation/", "/zh/workstation/", "/de/references/regex-cheat-sheet/", "/zh/references/cron-cheat-sheet/", "/de/blog/local-prompt-text-date-workflow/", "/zh/blog/loan-ai-rubric-csp-workflow/", "/araclar/yaml-json-donusturucu/", "/en/tools/hreflang-etiket-olusturucu/", "/de/tools/hmac-olusturucu-dogrulayici/", "/zh/tools/prompt-enjeksiyon-on-taramasi/", "/araclar/prompt-test-vaka-matrisi/", "/en/tools/data-uri-donusturucu/", "/de/tools/http-guvenlik-basliklari-denetleyici/", "/de/blog/technical-seo-robots-hreflang-faq-utm-workflow/", "/zh/blog/web-crypto-rag-prompt-injection-security-workflow/", "/de/blog/browser-only-agentic-ai-tool-orchestration/", "/zh/blog/browser-only-agentic-ai-tool-orchestration/", "/de/blog/visual-workflow-indexeddb-webrtc-workstation/", "/zh/blog/visual-workflow-indexeddb-webrtc-workstation/"]) {
  assert.ok(sitemapUrls.some((url) => new URL(url).pathname === pathName), `Sitemap is missing ${pathName}`);
}
assert.ok(!sitemap.match(/lokale-produktivitaet|json-schema-bild|kredit-ai-bewertung/), "Legacy mixed-language slugs must not appear in the sitemap.");
assert.ok(!sitemap.match(/kredi-taksit-hesaplayici|tarih-sure-hesaplayici|kelime-sikligi-analizoru|okunabilirlik-on-analizi|liste-siralama-temizleme|sri-hash-olusturucu/), "Canonical tool aliases must not appear in the sitemap.");
assert.ok(!sitemapUrls.some((url) => new URL(url).pathname === "/workspace/"), "Private recipe importer must not appear in the sitemap.");

console.log(`Static audit passed: ${htmlFiles.length} HTML files, ${schemaBlocks} valid JSON-LD blocks, ${sitemapUrls.length} unique sitemap URLs, 0 broken internal links.`);
