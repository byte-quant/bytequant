import { readdir, readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { adFreeRoute } from "../app/lib/publisher-routes.ts";
import { reviewHtml } from "./publisher-report.mjs";
import { examine, comparePages, compareLocales } from "./publisher-evidence.mjs";

const root=fileURLToPath(new URL("../out/",import.meta.url));
const routes=new Set();
for(const [,location] of (await readFile(join(root,"sitemap.xml"),"utf8")).matchAll(/<loc>([^<]+)<\/loc>/gu)){
  const url=new URL(location);
  if(url.origin!=="https://bytequant.org"||routes.has(url.pathname)) throw Error("Invalid sitemap URL "+url.href);
  routes.add(url.pathname);
}
if(!routes.size) throw Error("Empty sitemap");
const records=[];
const files=(await readdir(root,{recursive:true})).filter(file=>file.endsWith(".html")).sort();
for(const file of files) {
  const path="/"+file.replaceAll("\\","/").replace(/(^|\/)index\.html$/u,"$1");
  const source=await readFile(join(root,file),"utf8");
  records.push(examine(path,source,{listed:routes.delete(path),excluded:adFreeRoute(path)}));
}
if(routes.size) throw Error("Missing HTML for "+[...routes].slice(0,5).join(", "));
comparePages(records);
compareLocales(records);
const pages=records.map(record=>{
  const page={...record};
  delete page.phrases;
  delete page.passages;
  return page;
});
const issues=pages.flatMap(p=>p.issues.map(issue=>({path:p.path,...issue})));
const rules=Object.fromEntries([...new Set(issues.map(x=>x.rule))].map(k=>[k,issues.filter(x=>x.rule===k).length]));
const coverage={};
for (const page of pages.filter(p=>p.listed)) {
  const counts=coverage[page.lang] ??= {tool:0,guide:0,directory:0,other:0};
  counts[page.family]++;
}
const report={
  coverage,
  documents:pages.length, inSitemap:pages.filter(p=>p.listed).length,
  withPublisherScript:pages.filter(p=>p.ad).length,
  needsReview:pages.filter(p=>p.issues.length).length, rules,
  manual:["AdSense site review and Policy Center","Google-certified CMP and regional consent","Auto Ads positions on real devices","Originality, rights and factual review of source material"],
  pages
};
const target=process.argv.find(a=>a.startsWith("--report="))?.slice(9);
if (target) {
  const path=resolve(target);
  if (path.startsWith(root)) throw Error("Keep review reports outside the published out directory");
  if (!/\.(?:html|json)$/iu.test(path)) throw Error("Choose a .html or .json report path");
  const content=/\.html$/iu.test(path) ? reviewHtml(report) : JSON.stringify(report,null,2)+"\n";
  await writeFile(path,content);
}
console.log("ByteQuant publisher content review",report.documents,"HTML files,",report.inSitemap,"sitemap pages,",report.withPublisherScript,"with a publisher script.");
console.log("Coverage",coverage);
console.log("Findings",rules);
for(const key of Object.keys(rules))
  for(const issue of issues.filter(i=>i.rule===key).slice(0,4)) console.log(issue.rule,issue.path,JSON.stringify(issue.detail));
console.log("Manual review remains necessary for",report.manual.join(", ")+".");
if(issues.length) process.exitCode=1;
