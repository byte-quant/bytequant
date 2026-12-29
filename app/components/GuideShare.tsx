"use client";

import { useState } from "react";
import type { Locale } from "../lib/site";

const copy={
  tr:["Bölüm bağlantısını kopyala","Yalnızca açık kılavuz bölümünün adresi paylaşılır. Girdileriniz, dosyalarınız ve sonuçlarınız bağlantıya eklenmez.","Bağlantı kopyalandı","Adresin tamamını seçip kopyalayın."],
  en:["Copy section link","The link opens this chapter of the guide. It excludes your input, files and results.","Link copied","Select and copy the entire address."],
  de:["Abschnittslink kopieren","Der Link öffnet den aktuellen Abschnitt der Anleitung. Ihre Eingaben, Dateien und Ergebnisse sind darin nicht enthalten.","Link kopiert","Adresse vollständig auswählen und kopieren."],
  zh:["复制章节链接","此链接仅打开当前指南章节，不包含输入的数据、文件或处理结果。","链接已复制","请选择并复制完整地址。"],
};
export function GuideShare({locale,canonical}:{locale:Locale;canonical:string}) {
  const [message,setMessage]=useState("");
  const [manual,setManual]=useState("");
  const [label,privacy,copied,fallback]=copy[locale];
  async function copyLink() {
    const current=document.querySelector("#how-to .guide-index [aria-selected=true]");
    const chapter=current?.getAttribute("aria-controls");
    if(!chapter)return;
    // Never forward query parameters, tool state, or user-supplied fragments.
    const address=canonical+"#"+chapter;
    try {
      await navigator.clipboard.writeText(address);
      setManual("");
      setMessage(copied);
    } catch {
      setManual(address);
      setMessage(fallback);
    }
  }
  return <div className="guide-share" onBlur={event=>{
    if(!event.currentTarget.contains(event.relatedTarget)) { setMessage(""); setManual(""); }
  }}>
    <button type="button" onClick={copyLink}>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/>
      </svg>
      {label}
    </button>
    <span role="status">{message || privacy}</span>
    {manual&&<input aria-label={label} readOnly value={manual} onFocus={e=>e.target.select()}/>}
  </div>;
}
