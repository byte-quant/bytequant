"use client";

import {useEffect, useRef, useState} from "react";
import type {Locale} from "../lib/site";

type Incoming = {file?:File; text?:string; handle?:FileSystemFileHandle};
type LaunchWindow = Window & {launchQueue?:{setConsumer:(callback:(params:{files?:FileSystemFileHandle[]})=>void)=>void}};

const labels={
  tr:["Ajan’a ekle","Yalnızca taslağa eklenir. Göndermeden önce inceleyebilirsin.","Dosyayı ekle","Metni ekle","Vazgeç","Paylaşım açılamadı veya süresi doldu. Tek bir metin dosyası ya da PNG, JPEG veya WebP seç.","Önce açık işlemi tamamla veya mevcut eki kaldır."],
  en:["Add to Agent","Only the draft changes. Review it before sending.","Attach file","Attach text","Cancel","Unavailable or expired. Share one text file or a PNG, JPEG or WebP image.","Finish your task or remove the existing attachment first."],
  de:["Zum Assistenten hinzufügen","Nur der Entwurf ändert sich. Prüfe ihn vor dem Senden.","Datei anhängen","Text anhängen","Abbrechen","Nicht verfügbar oder abgelaufen. Teile eine Textdatei oder ein PNG-, JPEG- oder WebP-Bild.","Beende die Aufgabe oder entferne zuerst den vorhandenen Anhang."],
  zh:["添加到助手","只添加到草稿。发送前可以检查。","添加文件","添加文本","取消","分享不可用或已过期。请选择一个文本文件或 PNG、JPEG、WebP 图片。","请先完成当前任务或移除已有附件。"],
};

export function PwaIncoming({locale,blocked,attach}:{locale:Locale;blocked:boolean;attach:(file:File)=>Promise<void>}){
  const [item,setItem]=useState<Incoming>();
  const [opening,setOpening]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const l=labels[locale];
  useEffect(()=>{
    const queue=(window as LaunchWindow).launchQueue;
    queue?.setConsumer(({files})=>{
      if(files?.length)setItem(files.length===1?{handle:files[0]}:{});
    });
    const token=location.hash.match(/^#bq-share=([a-z0-9-]{1,40})$/u)?.[1];
    if(!token)return ()=>queue?.setConsumer(()=>{});
    const channel=new MessageChannel();
    const finish=(payload?:Incoming)=>{
      channel.port1.close();
      clearTimeout(timer);
      history.replaceState(history.state,"",location.pathname+location.search);
      setItem(payload??{});
    };
    const timer=setTimeout(()=>finish(),5000);
    channel.port1.onmessage=event=>finish(event.data);
    const frame=requestAnimationFrame(()=>{
      const controller=navigator.serviceWorker?.controller;
      if(!controller || token==="invalid")return finish();
      controller.postMessage({type:"take-share",token},[channel.port2]);
    });
    return ()=>{
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      channel.port1.close();
      queue?.setConsumer(()=>{});
    };
  },[]);
  useEffect(()=>{if(item)dialog.current?.showModal();},[item]);
  if(!item)return null;
  const name=item.handle?.name||item.file?.name;
  async function accept(data:Incoming,text:boolean){
    const panel=dialog.current;
    if(blocked || opening || !panel)return;
    setOpening(true);
    try{
      const file=text?new File([data.text!],"shared.txt",{type:"text/plain"}):data.file??await data.handle?.getFile();
      if(dialog.current!==panel || !panel.open)return;
      if(!file)throw new Error();
      await attach(file);
      setItem(undefined);
    }catch{if(panel.open)setItem({});}finally{setOpening(false);}
  }
  return <dialog className="pwa-incoming" ref={dialog} aria-labelledby="incoming-title" onCancel={()=>setItem(undefined)}>
    <h2 id="incoming-title">{l[0]}</h2>
    <p>{name||item.text?blocked?l[6]:l[1]:l[5]}</p>
    {name && <p><bdi>{name}</bdi></p>}
    {item.text && <blockquote dir="auto">{item.text.slice(0,220)}{item.text.length>220?"…":""}</blockquote>}
    <div>
      <button type="button" onClick={()=>setItem(undefined)}>{l[4]}</button>
      {name && <button type="button" disabled={blocked || opening} onClick={()=>void accept(item,false)}>{l[2]}</button>}
      {item.text && <button type="button" disabled={blocked || opening} onClick={()=>void accept(item,true)}>{l[3]}</button>}
    </div>
  </dialog>;
}
