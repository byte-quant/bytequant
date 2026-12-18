import { sampleInputs, sampleValues } from "../app/lib/localized-samples.ts";
import {writeFileSync} from "node:fs";
import {frontierDemos, runFrontierTool} from "../app/components/FrontierWorkbenches.tsx";
import {precisionDemos, runPrecisionTool} from "../app/components/PrecisionWorkbenches.tsx";
import {stageTwoDemos, runStageTwoTool} from "../app/components/StageTwoWorkbenches.tsx";
import {examples, guidedCalculatorFields, processTool} from "../app/components/ExpansionWorkbenches.tsx";
import {definitions, runStudioTool} from "../app/components/StudioWorkbenches.tsx";
import {fieldsFor, runEssentialTool} from "../app/components/EssentialWorkbenches.tsx";
import {essentialTools} from "../app/lib/essential-tools.ts";
import {publicTools} from "../app/lib/tools.ts";

import { sampleFields } from "../app/components/TaskInputs.tsx";
import { reviewTasks } from "../app/lib/review-tasks.ts";
import { productivityToolSlugs } from "../app/lib/productivity-tool-slugs.ts";
import { discoveryToolSlugs } from "../app/lib/discovery-tool-slugs.ts";
import * as productivity from "../app/components/ProductivityWorkbenches.tsx";
import * as discovery from "../app/components/DiscoveryWorkbenches.tsx";

const values = fields => Object.fromEntries(fields.map(f=>[f.key,f.demo]));
function scenario(slug,lang) {
  const fields = (list, data) => list.map(f=>[f.label[lang], String(data[f.key] ?? "")]).filter(([,v])=>v);
  const review=reviewTasks[slug];
  if (review) {
    const input=review.sample[lang];
    return [[["",input]],()=>processTool(slug,input,"","default",lang)];
  }
  if(productivityToolSlugs.includes(slug)) {
    const input=productivity.demoFor(slug);
    return [sampleFields(slug,input,lang) ?? [[productivity.inputNames[slug][lang],input]],()=>productivity.processTool(slug,input,lang)];
  }
  if(discoveryToolSlugs.has(slug) && !essentialTools.some(tool=>tool.slug===slug)) {
    const [input,secondary]=discovery.demoFor(slug);
    return [[[discovery.inputNames[slug][lang],input],...(secondary?[[discovery.secondNames[slug][lang],secondary]]:[])],
      ()=>discovery.processTool(slug,input,secondary,lang)];
  }
  if (definitions[slug]) {
    const {fields:list} = definitions[slug];
    const demo = sampleValues(slug, lang, list, definitions[slug].demo);
    return [fields(list,demo), () => runStudioTool(slug,demo,lang)];
  }
  if (essentialTools.some(tool=>tool.slug===slug)) {
    const list = fieldsFor(slug, lang);
    return [fields(list,values(list)), () => runEssentialTool(slug,values(list),lang)];
  }
  const editable = guidedCalculatorFields[slug];
  if (editable) {
    const data = values(editable);
    return [fields(editable,data), () => processTool(slug,JSON.stringify(data),"","default",lang)];
  }
  const demo = frontierDemos[slug] ?? precisionDemos[slug] ?? stageTwoDemos[slug]
    ?? (examples[slug] && {input:examples[slug][0],secondary:examples[slug][1]});
  if (!demo) return;
  const {input,secondary="",mode="default"} = sampleInputs(slug,lang,demo);
  const fn = frontierDemos[slug] ? runFrontierTool : precisionDemos[slug] ? runPrecisionTool : processTool;
  return [[["",input],["",secondary]].filter(([,v])=>v), () => stageTwoDemos[slug]
    ? runStageTwoTool(slug,input,secondary,lang) : fn(slug,input,secondary,mode,lang)];
}

// Only public fixtures. Omit DOM-dependent, time-sensitive and generic checklist previews.
const skip = new Set(["prompt-sinirlandirici-ayirici","aria-erisebilir-ad-envanteri","html-dil-baslik-yapisi-denetleyici","adr-karar-kaydi-olusturucu","jwt-claim-politikasi-denetleyici","kaynak-guncellik-takipcisi","iddia-kanit-boslugu-inceleyici","ical-etkinlik-olusturucu","json-ornek-veri-uretici","csp-nonce-uretici","ulid-uretici-inceleyici"]);
const results={};
for (const {slug} of publicTools) {
  if (skip.has(slug)) continue;
  for(const locale of ["tr","en","de","zh"]){
    const test=scenario(slug,locale);
    if(!test) continue;
    const [input,run]=test;
    const result=await run();
    const output=result.text??result.output;
    if (!input.length || !output?.trim() || /\b(?:NaN|Infinity)\b/.test(output)) throw Error(slug+" / "+locale);
    (results[slug]??={})[locale]={input,output};
  }
}
console.log("Verified workbench examples:",Object.keys(results).length);
writeFileSync(new URL("../app/lib/verified-examples.json",import.meta.url),JSON.stringify(results)+"\n");
