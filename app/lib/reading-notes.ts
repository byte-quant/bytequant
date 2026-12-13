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
  // A combined Unicode / percentages / scheduling article covers unrelated tasks.
  // Select the relevant topic instead of reproducing all three on every page.
  if (slug==="unicode-text-percentage-time-productivity-workflow" && tool.category==="text") {
    return notes.slice(0,2);
  }
  const selected = notes.slice().sort((a,b)=>score(b)-score(a)).slice(0,3);
  return notes.filter(note=>selected.includes(note));
}
