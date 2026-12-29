// Offline analysis of the actual static publisher surface. These are ByteQuant
// regression checks, not Google scoring rules or a prediction of account approval.
import { createRequire } from "node:module";
const { parse } = createRequire(import.meta.url)("next/dist/compiled/node-html-parser");

const segmenters = new Map(["tr","de","en","zh"].map(lang =>
  [lang,new Intl.Segmenter(lang,{ granularity:"word" })]));
const normalize = text => text.normalize("NFKC").replace(/[\u200b-\u200f\u2060\ufeff]/gu,"").replace(/\s+/gu," ").trim();
function tokens(text,lang) {
  return Array.from(segmenters.get(lang).segment(normalize(text).toLocaleLowerCase(lang)))
    .filter(s=>s.isWordLike).map(s=>s.segment);
}
function paragraphs(root,selector) {
  return root.querySelectorAll(selector).map(n=>normalize(n.text)).filter(Boolean);
}
const message = /\b(?:lorem ipsum|todo:\s*(?:write|fill)|coming soon|under construction|yakında eklenecek|yapım aşamasında|in Arbeit befindlich|in Kürze verfügbar)\b|页面建设中|敬请期待/iu;
const incentives = /(?:\b(?:click|tap)\s+(?:on\s+)?(?:our|the|these)\s+(?:ads?|advertisements?)\b|\breklam(?:lar)?(?:a|ı|lara|ları)\s+tıkla(?:yın)?\b|\b(?:klicke|klicken sie) auf (?:unsere|die) anzeigen\b|请点击(?:我们的)?广告)/iu;
export const publisher = "ca-pub-4158794981134847";

export function classify(path) {
  if (/^\/(?:araclar|(?:de|zh|en)\/tools)\/[^/]+\/$/u.test(path)) return "tool";
  if (/^\/(?:(?:de|zh|en)\/)?blog\/[^/]+\/$/u.test(path)) return "guide";
  if (/^\/(?:araclar|blog|(?:de|en|zh)\/(?:tools|blog))\/$/u.test(path)) return "directory";
  return "other";
}

function fingerprints(paragraphs,lang) {
  const unique=new Set(), phrases=new Set(), repeated=[], passages=new Set();
  let words=0, blocks=0;
  for (const text of paragraphs) {
    const list=tokens(text,lang);
    if (list.length<5) continue;
    const key=list.join(" ");
    if (unique.has(key)) {
      if (list.length>=12) repeated.push(text.slice(0,94));
      continue;
    }
    unique.add(key);
    if (list.length>=15) passages.add(key);
    words+=list.length;
    if (list.length>=10) blocks++;
    for (let i=0;i+5<=list.length;i++) phrases.add(list.slice(i,i+5).join(" "));
  }
  return {words,blocks,phrases,repeated,passages};
}

export function examine(path,html,{listed,excluded}) {
  const root=parse(html,{comment:false,blockTextElements:{script:true,style:true,pre:true,textarea:true}});
  const main=root.querySelector("main");
  const lang=path.match(/^\/(zh|de|en)(?=\/)/u)?.[1] ?? "tr";
  const family=classify(path);
  const issues=[];
  function flag(rule,detail="") {issues.push({rule,detail});}
  // A Next Flight payload can mention a script without requesting it. Test real
  // script/preload elements; the live browser check covers post-hydration loading.
  const ads=root.querySelectorAll("script[src],link[href]").flatMap(node=>{
    if (node.tagName==="LINK" && !/\b(?:preload|modulepreload|prefetch)\b/iu.test(node.getAttribute("rel")??"")) return [];
    try {
      const url=new URL(node.getAttribute("src") || node.getAttribute("href"),"https://bytequant.org");
      return url.pathname.endsWith("/adsbygoogle.js") ? [url] : [];
    } catch { return []; }
  });
  const noindex=root.querySelectorAll("meta[name]").some(m=>/^(?:robots|googlebot)$/iu.test(m.getAttribute("name")) && /\b(?:noindex|none)\b/iu.test(m.getAttribute("content")??""));
  if (listed && noindex) flag("sitemap-noindex");
  if (ads.length && (!listed || noindex || excluded)) flag("excluded-bootstrap");
  if (listed && !excluded && !ads.length) flag("missing-bootstrap");
  if (ads.length>1) flag("duplicate-bootstrap");
  if (ads.some(u=>u.origin!=="https://pagead2.googlesyndication.com" || u.pathname!=="/pagead/js/adsbygoogle.js" || u.searchParams.getAll("client").length!==1 || u.searchParams.get("client")!==publisher))
    flag("publisher-mismatch");
  if (root.querySelector("ins.adsbygoogle,[data-ad-slot],iframe[src*='doubleclick.net']")) flag("manual-ad");
  const declared=root.querySelector("html")?.getAttribute("lang")?.split("-")[0];
  if (listed && declared!==lang) flag("wrong-language-tag", {expected:lang,declared});
  if (listed && !main) flag("missing-main");
  if (!listed || !main) return {path,lang,family,listed,ad:!!ads.length,issues};

  const hidden = "script,style,svg,noscript,template,dialog,[hidden],[inert],[aria-hidden=true],.sr-only,.visually-hidden";
  for (const node of main.querySelectorAll(hidden)) node.remove();
  for (const n of main.querySelectorAll("[style]")) {
    if (/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?!\.)|font-size\s*:\s*0(?:px|rem|em)?\b)\s*(?:!important)?(?:;|$)/iu.test(n.getAttribute("style"))) n.remove();
  }
  const visible=normalize(main.structuredText);
  for(const [id,re] of [["unfinished-copy",message],["ad-incentive",incentives]]) {
    const match=visible.match(re);
    if (match) flag(id,match[0]);
  }
  // Buttons and links can contain prohibited prompts, but cannot pad the
  // original copy measurement. Only remove them after the visible text scan.
  const furniture = [
    "a,button,select,input,textarea,form,nav,pre,code,[data-reusable-summary],[data-shared-instruction]",
    ".related-posts,.guide-action-plan,.guide-validation-tools,.guide-validation-notes",
    ".tool-reading-links,#tool-workbench,.guide-copy-status",
  ];
  for (const node of main.querySelectorAll(furniture.join(","))) node.remove();
  let prose=[];
  if (family==="guide") {
    const sections=main.querySelectorAll('.article-body section[id^="section-"],.article-body section[id^="guide-section-"]');
    prose=sections.flatMap(n=>paragraphs(n,"p"));
    if (sections.length<3 || sections.some(s=>!s.querySelector("h2,h3") || !paragraphs(s,"p").length))
      flag("guide-structure",sections.length);
  } else if(family==="tool") {
    prose=paragraphs(main,".tool-answer-copy p,#guide-method p,#guide-examples p,.answer-reading p");
    // Terse steps form a single instruction block. Do not count repeated labels.
    const steps=[...new Set(paragraphs(main,"#guide-method ol li").filter(line=>tokens(line,lang).length>=2))];
    if (steps.length<3) flag("missing-instructions");
    else prose.push(steps.join(" "));
    if (!paragraphs(main,"#guide-examples p,#guide-examples li,#guide-examples dd").some(t=>tokens(t,lang).length>=5)) flag("missing-case");
    if (!paragraphs(main,"#self-test details p,#self-test details dd,#tool-faq .answer-reading p").length) flag("missing-check");
  } else {
    prose=paragraphs(main,"p");
    if (ads.length && !prose.some(s=>tokens(s,lang).length>=10)) flag("navigation-only");
  }
  const {words,blocks,phrases,repeated,passages}=fingerprints(prose,lang);
  if (["guide","tool"].includes(family)) {
    if(repeated.length) flag("repeated-passage",repeated[0]);
    const minimum=family==="guide"?[5,90]:[3,45];
    if (blocks<minimum[0] || words<minimum[1]) flag("thin-primary",{words,blocks});
  }
  return {path,lang,family,listed,ad:!!ads.length,issues,words,blocks,phrases,passages};
}

// Compare five-word sequences inside the primary copy of each locale. Ignore
// directory labels, shared tool links and very common fragments. Count a match
// once per document, even when a paragraph is repeated many times.
export function comparePages(records) {
  for(const family of ["guide","tool"]) for(const lang of segmenters.keys()) {
    const group=records.filter(r=>r.listed && r.phrases && r.family===family && r.lang===lang);
    const index = new Map();
    const sharedParagraphs = new Map();
    if (family==="guide") {
      for(const page of group) for(const passage of page.passages) {
        if (!sharedParagraphs.has(passage)) sharedParagraphs.set(passage,[]);
        sharedParagraphs.get(passage).push(page);
      }
    }
    for(const page of group) for(const phrase of page.phrases) {
      if (!index.has(phrase)) index.set(phrase,[]);
      index.get(phrase).push(page);
    }
    for(const page of group) {
      if (family==="guide") for (const passage of page.passages) {
        const peer=sharedParagraphs.get(passage).find(p=>p!==page);
        if (peer) {
          page.issues.push({rule:"shared-paragraph",detail:{peer:peer.path,sample:passage.slice(0,100)}});
          break;
        }
      }
      const hits=new Map();
      let original=0;
      for(const phrase of page.phrases) {
        const owners=index.get(phrase);
        if (owners.length===1) original++;
        if (owners.length<=12) for(const other of owners) if(other!==page)
          hits.set(other,(hits.get(other)??0)+1);
      }
      const total=page.phrases.size;
      page.distinctSequences=original;
      page.sequences=total;
      if (total>=28 && original<total*.30)
        page.issues.push({rule:"mostly-shared",detail:{original,total}});
      const [peer,count]=[...hits].sort((a,b)=>b[1]-a[1])[0]??[];
      if (count>=28 && count>=total*.65) {
        page.issues.push({rule:"near-copy",detail:{peer:peer.path,matching:count,total}});
      }
    }
  }
}


// Each stable article/tool slug should be available in all supported languages.
// A missing translation can otherwise vanish from both the sitemap and export.
export function compareLocales(records) {
  const editions=new Map();
  for (const page of records) {
    if (!page.listed || !["guide","tool"].includes(page.family)) continue;
    const key=page.family+"/"+page.path.split("/").at(-2);
    if (!editions.has(key)) editions.set(key,[]);
    editions.get(key).push(page);
  }
  for (const pages of editions.values()) {
    const missing=[...segmenters.keys()].filter(lang=>!pages.some(page=>page.lang===lang));
    if (missing.length) pages[0].issues.push({rule:"missing-edition",detail:missing});
    for (const page of pages) {
      if (!page.phrases || page.phrases.size<28) continue;
      const peer=pages.find(other=>other!==page && other.phrases?.size===page.phrases.size &&
        [...page.phrases].every(phrase=>other.phrases.has(phrase)));
      if (peer) page.issues.push({rule:"untranslated-body",detail:peer.path});
    }
  }
}
