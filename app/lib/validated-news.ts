import type { NewsItem } from "./generated-news";

const newsSourceHosts: Record<NewsItem["source"], ReadonlySet<string>> = {
  NASA: new Set(["www.nasa.gov", "nasa.gov", "science.nasa.gov"]),
  NIST: new Set(["www.nist.gov", "nist.gov", "csrc.nist.gov"]),
  CISA: new Set(["www.cisa.gov", "cisa.gov"]),
  "GOV.UK": new Set(["www.gov.uk", "gov.uk"]),
  NSF: new Set(["www.nsf.gov", "nsf.gov"]),
  NIH: new Set(["www.nih.gov", "nih.gov"]),
  ESA: new Set(["www.esa.int", "esa.int"]),
  NCSC: new Set(["www.ncsc.gov.uk", "ncsc.gov.uk"]),
  NOAA: new Set(["oceanservice.noaa.gov", "www.noaa.gov", "noaa.gov"]),
};

// The same publisher policy applies to cards, draft handoffs and relay quotes.
export function publisherUrl(source: unknown, value: unknown): URL | undefined {
  if (typeof source !== "string" || typeof value !== "string" || !Object.hasOwn(newsSourceHosts, source)) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port &&
        newsSourceHosts[source as NewsItem["source"]].has(url.hostname)) return url;
  } catch { /* Ignore malformed links. */ }
}

export function validatedNews(items: NewsItem[]) {
  const ids = new Set<string>(); const urls = new Set<string>(); const titles = new Set<string>();
  return items.filter((item) => {
    const title = item.title.toLocaleLowerCase("en").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const url = publisherUrl(item.source, item.url);
    const timestamp = Date.parse(item.date);
    if (!item.id || title.length < 8 || item.title.length > 240 || !url
      || !Number.isFinite(timestamp) || timestamp > Date.now() + 36 * 60 * 60 * 1000 || !item.sourceSummary.trim() || item.sourceSummary.length > 281 || item.sourceSummary.split(/\s+/).length > 24) return false;
    url.hash = "";
    for (const parameter of [...url.searchParams.keys()]) if (/^(?:utm_.+|fbclid|gclid)$/i.test(parameter)) url.searchParams.delete(parameter);
    const normalizedUrl = url.toString();
    if (ids.has(item.id) || urls.has(normalizedUrl) || titles.has(title)) return false;
    ids.add(item.id); urls.add(normalizedUrl); titles.add(title); return true;
  }).sort((left, right) => Date.parse(right.date) - Date.parse(left.date) || left.source.localeCompare(right.source));
}

export function editorialNews(items: NewsItem[]) {
  return validatedNews(items).filter(item=>item.summaryOrigin==="feed" && item.sourceSummary.trim().length>=65 &&
    !/image-article|image-of-the-day|earth-observatory|beginner.s?-guide|multimedia|\/gallery\//i.test(item.url) &&
    !/^(?:APOD:|Week in images|Podcast:)|beginner.s? guide|full replay/i.test(item.title));
}

// Keep the initial reading list and its ItemList metadata in sync.
export const newsPageSize = 8;
