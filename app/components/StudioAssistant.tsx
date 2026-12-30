import { useState } from "react";
import { designBrief,reviseDesign } from "../lib/design-brief";
import { changeDesign,personalizedDesign,type Design } from "../lib/design-studio";
import { detectVisualIntent } from "../lib/visual-studio";
import type { Locale } from "../lib/site";
import { Artwork } from "./DesignArtwork";

export function StudioAssistant({doc,choices,locale,apply}:{
  doc:Design;choices:Design[];locale:Locale;apply:(next:Design)=>void;
}){
  const [text,setText]=useState("");
  const [done,setDone]=useState(false);
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const prompts=[
    l("Başlığı ortala","Center the title","Titel zentrieren","标题居中"),
    l("Arka planı mavi ve pembe geçişli yap","Make the background a blue to pink gradient","Mach den Hintergrund als Verlauf von Blau zu Rosa","背景改成蓝色到粉色渐变"),
    l("Tuvali 1200×630 yap","Resize canvas to 1200×630","Ändere die Leinwand auf 1200×630","画布改成1200×630")
  ];
  const revision=reviseDesign(text);
  const brief=!revision&&detectVisualIntent(text).kind==="create"?designBrief(text):null;
  const next=revision?changeDesign(doc,revision):brief?personalizedDesign(choices[brief.template],brief):null;
  const update=(v:string)=>{setText(v);setDone(false);};
  return <form className="ds-assist" onSubmit={e=>{
    e.preventDefault();
    if(next&&next!==doc){apply(next);setDone(true);setText("");}
  }}>
    <label>{l("Ne değişsin?","What should change?","Was soll sich ändern?","想修改什么？")}
      <textarea value={text} onChange={e=>update(e.target.value)} maxLength={190} rows={2}
        placeholder={l("Başlığı “Gün batımı” yap","Set the title to “Sunset”","Ändere den Titel in „Abendrot“","标题改成《日落》")}/>
    </label>
    {next&&next!==doc&&<figure>
      <Artwork doc={next}/>
      <figcaption>{next.width} × {next.height} · {l("Önizleme","Preview","Vorschau","预览")}</figcaption>
    </figure>}
    <button type="submit" className="ds-primary" disabled={!next||next===doc}>
      {brief?l("Yeni tasarımı kullan","Use new design","Neues Design nutzen","使用新设计"):l("Değişikliği uygula","Apply change","Übernehmen","应用修改")}
    </button>
    <p role="status">{done?l("Uygulandı. Geri alabilirsin.","Applied. You can undo this.","Angewendet. Rückgängig möglich.","已应用，可撤销。"):
       next===doc?l("Önce başlık katmanını ekle veya kilidini aç.","Add or unlock the title first.","Titel hinzufügen oder entsperren.","请先添加标题或解锁标题。"):
       text&&!next?l("Başlık, arka plan veya ölçü için aşağıdaki örneklerden birini düzenle.","Edit an example below to change the title, background or size.","Passe ein Beispiel für Titel, Hintergrund oder Größe an.","参考下方示例修改标题、背景或尺寸。"):
       l("İstek bu cihazda işlenir. Önizlemeyi kontrol et.","Processed on this device. Review the preview first.","Lokal verarbeitet. Prüfe die Vorschau.","在本机处理，请先查看预览。")}</p>
    <div>{prompts.map(prompt=><button key={prompt} type="button" onClick={()=>update(prompt)}>{prompt}</button>)}</div>
  </form>;
}
