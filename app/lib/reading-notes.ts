import type { ArticleSection } from "./posts";
import type { Locale } from "./site";
import type { Tool } from "./tools";
import { expansionPosts } from "./expansion-guides";
import { precisionPosts } from "./precision-guides";
import { frontierPosts } from "./frontier-guides";
import { studioPosts } from "./studio-guides";
import { insightPosts } from "./insight-guides";
import { essentialPosts } from "./essential-guides";

type Source = { slug: string; sections: ArticleSection[]; relatedTools:string[]; excerpt:string };
const has = (entries:{slug:string}[]) => new Set(entries.map(item=>item.slug));
const expansion = has(expansionPosts), precision = has(precisionPosts), frontier = has(frontierPosts);
const studio = has(studioPosts), insight = has(insightPosts), essential = has(essentialPosts);

function tokens(s:string,locale:Locale) {
  return new Set(s.toLocaleLowerCase(locale).match(locale==="zh" ? /[\p{Script=Han}]|[a-z0-9]+/gu : /[\p{L}\d]{3,}/gu));
}

// Reuse only the topic-specific parts of a chapter. Never quote a generic
// author checklist or a worksheet asking the reader to repeat the same steps.
export function readingNotes(guide: Source, tool: Tool, locale: Locale) {
  const {slug, sections} = guide;
  const terms = tokens([tool.title[locale],tool.short[locale],tool.slug.replaceAll("-"," ")].join(" "),locale);
  const score = (part:ArticleSection) => {
    const found = (s:string) => Array.from(tokens(s,locale)).filter(word=>terms.has(word)).length;
    return 3*found(part.heading) + found(part.paragraphs.join(" "));
  };
  const notes = sections.flatMap(({heading,paragraphs,bullets},i)=>{
    let copy = paragraphs;
    if (expansion.has(slug)) copy = i<3 ? paragraphs.slice(0,1) : [];
    if (studio.has(slug)) copy = [1,3,5,6].includes(i) ? paragraphs.slice(0,1) : [];
    if (insight.has(slug)) copy = [2,3,5,6].includes(i) ? paragraphs.slice(0,1) : [];
    if (precision.has(slug)) copy = i===0 ? [sections[1].paragraphs[1], ...sections.slice(0,4).flatMap(s=>s.bullets ?? []), sections[4].paragraphs[1]] : [];
    if (frontier.has(slug)) copy = (i===0 || i===sections.length-1) ? bullets ?? [] : [];
    if (essential.has(slug)) copy = heading===sections[0].heading && locale==="de" && sections.length>5 ? paragraphs : i===sections.length-4 ? [paragraphs[0],...sections.slice(-5,-2).flatMap(s=>s.bullets ?? [])] : [];
    copy = copy.filter(p=>p && p!==guide.excerpt);
    return copy.length ? [{heading,paragraphs:copy}] : [];
  });
  // Chapters with different subjects are linked as a whole, but only the
  // part that applies to this task belongs in its preview.
  const id = tool.slug;
  const brief = locale==="de" || locale==="zh";
  function topics(...indices:number[]) {
    return notes.filter((_,i)=>indices.includes(i));
  }
  switch(slug) {
    case "unicode-text-percentage-time-productivity-workflow":
      return /kdv|yuzde/.test(id) ? topics(2) : /sure-mesai|rastgele/.test(id) ? topics(brief?2:3) : topics(0,1);
    case "unicode-subtitles-morse-text-integrity":
      return /srt/.test(id) ? topics(0,1) : /mors|sayi-tabani|roma-rakami|byte-hex|buyuk-tamsayi/.test(id) ? topics(0,2) : topics(0);
    case "web-crypto-rag-prompt-injection-security-workflow":
      return /parola|sifre/.test(id) ? topics(0) : /hmac|sri/.test(id) ? topics(0,1) :
        /cidr|unix/.test(id) ? topics(brief?1:2) : topics(brief?2:3);
    case "local-design-security-finance-planning":
      return /css-|en-boy|renk/.test(id) ? topics(0) : /csp|e-posta/.test(id) ? topics(1) : topics(2);
    case "local-prompt-text-date-workflow":
      return /yas-|tarih|zaman|is-gunu|iso-8601|saklama/.test(id) ? topics(0,3) :
        /yerel-metin/.test(id) ? topics(0,2) : topics(0,1);
    case "json-schema-image-hash-workflow":
      return /json/.test(id) ? topics(0,3) : /gorsel/.test(id) ? topics(1,3) : topics(2,3);
    case "local-config-security-env-sql-unix-permissions":
      return /sql/.test(id) ? topics(1) : /unix/.test(id) ? topics(0,2) : topics(0);
    case "ndjson-openapi-semver-api-delivery":
      return /semver|changelog|paket/.test(id) ? topics(1,2) : /json-lines|ndjson|json-pointer/.test(id) ? topics(0) : topics(0,1);
    case "global-team-planning-time-zones-business-days":
      return /vardiya|is-gunu|tarih|yas/.test(id) ? topics(0,1) : topics(0,2);
    case "prompt-boundaries-structured-output-red-team":
      return /cikti|yapisal|rubrik|degerlendirme/.test(id) ? topics(0,1) : topics(0,2);
    case "technical-seo-robots-hreflang-faq-utm-workflow":
      return /robots|sitemap/.test(id) ? topics(0,1) : /hreflang|yerellestirme|language/.test(id) ? topics(0,2) : topics(0,brief?2:3);
  }
  const selected = notes.slice().sort((a,b)=>score(b)-score(a)).slice(0,3);
  return notes.filter(note=>selected.includes(note));
}
