"use client";

import { useState } from "react";
import { fold } from "../lib/search-text";
import type { Locale } from "../lib/site";

const copy = {
  tr:["İki aracı karşılaştır","Ada veya amaca göre daralt","İlk araç","İkinci araç","Aracı aç","Eşleşme bulunamadı","Temizle","Kontrol örneği"],
  en:["Compare two tools","Filter by name or task","First tool","Second tool","Open tool","No matches","Clear","Check example"],
  de:["Zwei Werkzeuge vergleichen","Nach Name oder Aufgabe filtern","Erstes Werkzeug","Zweites Werkzeug","Werkzeug öffnen","Keine Treffer","Zurücksetzen","Kontrollbeispiel"],
  zh:["比较两个工具","按名称或用途筛选","第一个工具","第二个工具","打开工具","未找到匹配项","清除","核对示例"]
};
type Entry = { slug:string; title:string; short:string; check:string; href:string };
export function ToolPicker({items,locale}:{items:Entry[];locale:Locale}) {
  const t=copy[locale];
  const [query,setQuery]=useState("");
  const [left,setLeft]=useState("gorsel-boyutlandirici");
  const [right,setRight]=useState("gorsel-sikistirici");
  const words=fold(query).trim().split(/\s+/);
  const matches=items.filter(item=>words.every(word=>fold(item.title+" "+item.short).includes(word)));
  const a=items.find(item=>item.slug===left)!;
  const b=items.find(item=>item.slug===right)!;
  return <details className="tool-picker">
    <summary>{t[0]}</summary>
    <div className="picker-filter">
      <input type="search" aria-label={t[1]} placeholder={t[1]} value={query} onChange={e=>setQuery(e.target.value)}/>
      <button type="button" onClick={()=>setQuery("")}>{t[6]}</button>
      <output>{matches.length || t[5]}</output>
    </div>
    <div className="picker-pair">
      {[a,b].map((item,i)=><section key={i}>
        <label>{t[i+2]}
          <select value={item.slug} onChange={e=>(i?setRight:setLeft)(e.target.value)}>
            <option value={item.slug}>{item.title}</option>
            {matches.filter(x=>x!==a && x!==b).map(x=><option key={x.slug} value={x.slug}>{x.title}</option>)}
          </select>
        </label>
        <div aria-live="polite">
          <h3>{item.title}</h3>
          <p>{item.short}</p>
          <small>{t[7]}</small>
          <code dir="ltr">{item.check}</code>
        </div>
        <a className="text-link" href={item.href}>{t[4]} →</a>
      </section>)}
    </div>
  </details>;
}
