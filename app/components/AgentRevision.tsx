"use client";

import {useEffect,useRef,useState} from "react";
import type {Locale} from "../lib/site";
import {plainSection,formatAnswer,replacePart,shorterPart,validRewrite,validStructure} from "../lib/agent-revision";
import {privateOrInstruction} from "../lib/agent-guard";

export function AgentRevision({text,locale,goal,apply,rewrite}:{
  text:string;locale:Locale;goal:string;apply:(next:string)=>void;
  rewrite?:(part:string,signal:AbortSignal)=>Promise<string>;
}) {
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const [draft,setDraft]=useState(text);
  const [undo,setUndo]=useState("");
  const [index,setIndex]=useState(0);
  const [pending,setPending]=useState(false);
  const [notice,setNotice]=useState("");
  const task=useRef<AbortController|null>(null);
  const box=useRef<HTMLDetailsElement>(null);
  useEffect(()=>()=>{task.current?.abort();},[]);
  const valid=validStructure(draft);
  const lines=draft.split("\n");
  const current=lines[index]??"";
  const core=current.replace(/^\s*(?:[-*•]|\d{1,3}[.)])\s+/u,"");
  const simple=plainSection(core,locale);
  const shortened=shorterPart(core,goal,locale);
  const structured=/^\s*\||\x60{3}/mu.test(draft);
  const fallback=l("Model yerine yerel sadeleştirme önerisi gösteriliyor.","Showing a local simplification because the model did not improve the text.","Lokaler Vereinfachungsvorschlag, da das Modell keine Verbesserung lieferte.","模型未给出合适的改写，当前显示本地简化建议。");
  const unchanged=l("Uygun bir değişiklik bulunamadı. Metni korudum.","No suitable change. Text kept.","Keine passende Änderung. Text beibehalten.","未找到合适的改写，原文已保留。");
  function change(next?:string) {
    if(!next || next===draft || next.length>3000){setNotice(unchanged);return;}
    setDraft(next);setIndex(0);setNotice("");
  }
  async function regenerate() {
    if(!rewrite || task.current || privateOrInstruction(core))return;
    const controller=new AbortController();
    task.current=controller;setPending(true);setNotice("");
    try {
      const part=(await rewrite(core,controller.signal)).trim();
      if(!controller.signal.aborted){
        const proposal=validRewrite(core,part)?part:simple;
        change(proposal?replacePart(draft,index,proposal):undefined);
        if(proposal===simple && simple)setNotice(fallback);
      }
    } catch {
      if(!controller.signal.aborted){
        if(simple)change(replacePart(draft,index,simple));
        setNotice(simple?fallback:unchanged);
      }
    }
    finally{if(task.current===controller){task.current=null;setPending(false);}}
  }
  function close(){
    task.current?.abort();task.current=null;setPending(false);setNotice("");
    if(box.current)box.current.open=false;
  }
  const edit=l("Yanıtı düzenle","Edit answer","Antwort bearbeiten","编辑回答");
  return <details className="bq-revise" ref={box} onToggle={e=>{
    if(e.currentTarget.open){
      setDraft(text);setIndex(0);setNotice("");
      requestAnimationFrame(()=>{if(box.current?.open)box.current.scrollIntoView({block:"start",behavior:"instant"});});
    }
    else close();
  }}>
    <summary>{edit}</summary>
    <fieldset disabled={pending}>
      {!structured && <div>
        {(["list","table","json"] as const).map((v,i)=><button type="button" key={v} onClick={()=>change(formatAnswer(draft,v,locale))}>
          {[l("Liste","List","Liste","列表"),l("Tablo","Table","Tabelle","表格"),"JSON"][i]}
        </button>)}
      </div>}
      <textarea aria-label={edit} dir="auto" rows={6} maxLength={3000} value={draft} onChange={e=>{setDraft(e.target.value);setNotice("");setIndex(0);}}/>
      {!structured && draft.trim() && <div>
        <select value={index} aria-label={l("Bölüm","Section","Abschnitt","段落")} onChange={e=>{setIndex(Number(e.target.value));setNotice("");}}>
          {lines.map((line,i)=>line.trim()?<option key={i} value={i}>{i+1} · {line.replace(/^\s*(?:[-*•]|\d{1,3}[.)])\s+/u,"").slice(0,48)}</option>:null)}
        </select>
        {simple && <button type="button" onClick={()=>change(replacePart(draft,index,simple))}>
          {l("Sadeleştir","Simplify","Vereinfachen","简化")}</button>}
        {shortened && <button type="button" onClick={()=>change(replacePart(draft,index,shortened))}>
          {l("Bölümü kısalt","Shorten section","Abschnitt kürzen","缩短此段")}</button>}
        {rewrite && <button type="button" disabled={!core || core.length>700 || privateOrInstruction(core)} onClick={()=>void regenerate()}>
          {l("Qwen ile yenile","Rewrite with Qwen","Mit Qwen umformulieren","用 Qwen 改写")}</button>}
      </div>}
      <div>
        <button type="button" className="save-part" disabled={!valid||!draft.trim()||draft===text||privateOrInstruction(draft)} onClick={()=>{setUndo(text);apply(draft);close();}}>{l("Uygula","Apply","Anwenden","应用")}</button>
        {undo&&<button type="button" onClick={()=>{apply(undo);setUndo("");close();}}>{l("Geri al","Undo","Rückgängig","撤销")}</button>}
      </div>
    </fieldset>
    <button type="button" onClick={close}>{l("Vazgeç","Cancel","Abbrechen","取消")}</button>
    <small role="status">{pending?l("Seçili bölüm yenileniyor…","Updating selection…","Auswahl wird bearbeitet…","正在改写…"):!valid?l("JSON veya tablo yapısını kontrol et.","Check JSON or table structure.","JSON oder Tabellenstruktur prüfen.","检查 JSON 或表格结构。"):privateOrInstruction(draft)?
      l("Özel bilgi veya komut içeren metni kaydedemem.","Remove private details or embedded commands to save.","Private Angaben oder Befehle vor dem Speichern entfernen.","请先移除隐私信息或嵌入的指令。"):notice}</small>
  </details>;
}
