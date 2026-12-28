"use client";

import { useState } from "react";
import { fold } from "../lib/search-text";
import { pathFor,toolPath,type Locale } from "../lib/site";
import { transferText,shareable } from "../lib/tool-transfer";
import { LineIcon } from "./LineIcon";

type Entry={slug:string;title:string};
type Props={
  from:string;locale:Locale;related?:Entry[];value?:string;
  flowLabel?:string;
  flow?:(slug:string,value:string)=>boolean;
};

export function ContinueTools({locale,from,related=[],value="",flow,flowLabel}:Props){
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const [catalog,setCatalog]=useState<Entry[]>([]);
  const [query,filter]=useState("");
  const [selected,select]=useState("");
  const [error,setError]=useState(false);
  const choices=(catalog.length?catalog:related).filter(t=>fold(t.title+" "+t.slug.replaceAll("-"," ")).includes(fold(query.trim())));
  const target=choices.find(t=>t.slug===selected)??choices[0];
  const allowed=!!value&&shareable(from,value);
  const design=allowed&&value.length<=80&&!/[\r\n]/u.test(value);
  async function load(){
    if(catalog.length)return;
    try{
      const {publicTools}=await import("../lib/tools");
      const rest=publicTools.filter(t=>t.slug!==from&&!related.some(item=>item.slug===t.slug))
        .map(t=>({slug:t.slug,title:t.title[locale]})).sort((a,b)=>a.title.localeCompare(b.title,locale));
      setCatalog([...related,...rest]);
      setError(false);
    }catch{setError(true);}
  }
  function send(to:string,path:string){
    setError(!transferText(from,to,value,path));
  }
  return <details className="bq-continue" onToggle={e=>{if(e.currentTarget.open)void load();}}>
    <summary><LineIcon name="flow"/>{l("Başka bir araçla devam et","Continue with another tool","Mit anderem Werkzeug fortfahren","使用其他工具继续")}</summary>
    <div className="bq-continue-body">
      <div className="bq-continue-pick">
        <label>{l("Araç ara","Find a tool","Werkzeug suchen","搜索工具")}
          <input type="search" autoComplete="off" maxLength={72} placeholder={l("Ad veya anahtar kelime","Name or keyword","Name oder Suchbegriff","名称或关键词")} value={query} onChange={e=>{filter(e.target.value);select("");}}/>
        </label>
        <label>{l("Sonraki araç","Next tool","Nächstes Werkzeug","下一个工具")}
          <select value={target?.slug??""} disabled={!target} onChange={e=>select(e.target.value)}>
            {!target&&<option value="">{l("Eşleşme yok","No matches","Keine Treffer","无匹配")}</option>}
            {choices.map(t=><option key={t.slug} value={t.slug}>{t.title}</option>)}
          </select>
        </label>
      </div>
      <p>{allowed?l("Metni yalnızca seçtiğin hedefe aktar. Hedefte girdiyi kontrol et. Dosya ve ayarlar taşınmaz.",
        "Send text only to your chosen destination. Review it there. Files and settings stay here.",
        "Text nur an das gewählte Ziel senden und dort prüfen. Dateien und Einstellungen bleiben hier.",
        "仅将文本传到所选目标，请在那里核对输入。文件和设置不会传递。"):
        l("Geçişte girdi taşınmaz. Yalnızca hazır metin sonuçları aktarılabilir.",
          "Inputs stay here. Only completed text results can be sent.",
          "Text kann erst nach der Ausgabe übertragen werden.",
          "有可用文本结果时才可传递。")}</p>
      <div className="bq-continue-actions">
        {target&&<a href={toolPath(locale,target.slug)+"/#tool-workbench"}>{l("Aracı aç","Open tool","Öffnen","打开工具")}</a>}
        {allowed&&target&&<button type="button" className="carry-primary" onClick={()=>send(target.slug,toolPath(locale,target.slug))}>{l("Sonucu aktar","Send result","Ergebnis übertragen","传递结果")}</button>}
        {flow&&allowed&&target&&<button type="button" title={flowLabel} onClick={()=>setError(!flow(target.slug,value))}>{l("Akışa gönder","Use in a flow","Im Ablauf nutzen","加入流程")}</button>}
        {from!=="agent"&&(allowed&&value.length<=18_000?
          <button type="button" onClick={()=>send("agent",pathFor(locale,"agent"))}><LineIcon name="spark"/>{l("Ajan’a metin ekle","Attach to chat","Zum Chat hinzufügen","附加到对话")}</button>:
          <a href={pathFor(locale,"agent")+"/"}><LineIcon name="spark"/>ByteQuant AI</a>)}
        {from!=="studio"&&(design?
          <button type="button" onClick={()=>send("studio",pathFor(locale,"agent"))}><LineIcon name="studio"/>{l("Afiş başlığı yap","Use as poster title","Als Plakattitel","用作海报标题")}</button>:
          from!=="agent"&&<a href={pathFor(locale,"agent")+"/#agent-visual"}><LineIcon name="studio"/>{l("Görsel Stüdyo","Design Studio","Bildstudio","视觉工作室")}</a>)}
      </div>
      {error&&<p role="alert">{l("Aktarım yapılamadı. Bağlantıyı ve tarayıcının sekme depolama iznini kontrol et.",
        "Could not continue. Check the connection and tab storage.",
        "Verbindung und Tab-Speicher prüfen.","请检查网络及标签页存储权限。")}</p>}
    </div>
  </details>;
}
