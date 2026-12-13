import {writeFileSync} from "node:fs";
import {frontierDemos, runFrontierTool} from "../app/components/FrontierWorkbenches.tsx";
import {precisionDemos, runPrecisionTool} from "../app/components/PrecisionWorkbenches.tsx";
import {stageTwoDemos, runStageTwoTool} from "../app/components/StageTwoWorkbenches.tsx";
import {examples, guidedCalculatorFields, processTool} from "../app/components/ExpansionWorkbenches.tsx";
import {definitions, runStudioTool} from "../app/components/StudioWorkbenches.tsx";
import {fieldsFor, runEssentialTool} from "../app/components/EssentialWorkbenches.tsx";
import {essentialTools} from "../app/lib/essential-tools.ts";
import {publicTools} from "../app/lib/tools.ts";

const values = fields => Object.fromEntries(fields.map(f=>[f.key,f.demo]));
function scenario(slug,lang) {
  const fields = (list, data) => list.map(f=>[f.label[lang], String(data[f.key] ?? "")]).filter(([,v])=>v);
  if (definitions[slug]) {
    const {demo,fields:list} = definitions[slug];
    return [fields(list,demo), () => runStudioTool(slug,demo,lang)];
  }
  if (essentialTools.some(tool=>tool.slug===slug)) {
    const list = fieldsFor(slug);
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
  const {input,secondary="",mode="default"} = demo;
  const fn = frontierDemos[slug] ? runFrontierTool : precisionDemos[slug] ? runPrecisionTool : processTool;
  return [[["",input],["",secondary]].filter(([,v])=>v), () => stageTwoDemos[slug]
    ? runStageTwoTool(slug,input,secondary,lang) : fn(slug,input,secondary,mode,lang)];
}

// Only public fixtures. Omit DOM-dependent, time-sensitive and generic checklist previews.
const skip = new Set(["aria-erisebilir-ad-envanteri","html-dil-baslik-yapisi-denetleyici","adr-karar-kaydi-olusturucu","jwt-claim-politikasi-denetleyici","kaynak-guncellik-takipcisi","iddia-kanit-boslugu-inceleyici","ical-etkinlik-olusturucu","vcard-kisi-karti-olusturucu","json-ornek-veri-uretici","prompt-varsayim-haritasi","prompt-risk-kaydi","prompt-cikti-sozlesmesi-testi","ajan-gorev-ayristirici","halusinasyon-risk-kontrol-listesi","rag-kaynak-kalite-puanlayici","model-karsilastirma-rubrigi"]);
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
