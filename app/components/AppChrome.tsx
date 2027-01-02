"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { pathFor, type Locale, type SitePageKey } from "../lib/site";
import { isAuthorizedByteQuantHostname } from "../lib/brand-integrity";
import { LineIcon } from "./LineIcon";
import "./AppChrome.css";

const labels = {
  tr:["Ana","Araçlar","Ajan","Akışlar","Diğer","Gündem","Topluluk","Rehberler","Uygulama","Çevrimdışı","Çevrimdışı kullanıma hazır","Hazırlanıyor…","Hazırlık tamamlanamadı","Güncelleme hazır. Tüm ByteQuant pencerelerini kapatıp yeniden aç.","Yeniden dene","Ek sayfa kopyaları","Sayfa kopyalarını sil","Kayıtlı projeler, modeller ve taslaklar korunur.","Kapat","Menüyü daralt","Menüyü genişlet","Ana sayfa, Ajan ve akış düzenleyicisi. Yeni araçlar ve araştırma için bağlantı gerekebilir."],
  en:["Home","Tools","Agent","Flows","More","Updates","Community","Guides","App","Offline","Ready offline","Preparing…","Setup incomplete","Update ready. Close all ByteQuant windows and reopen.","Retry","Additional page copies","Remove page copies","Saved projects, models and drafts are preserved.","Close","Collapse sidebar","Expand sidebar","Home, Agent and the flow editor. New tools and research may require a connection."],
  de:["Start","Tools","KI","Abläufe","Mehr","Aktuell","Community","Ratgeber","App","Offline","Offline verfügbar","Vorbereitung…","Einrichtung unvollständig","Update bereit. Alle ByteQuant-Fenster schließen und erneut öffnen.","Erneut versuchen","Weitere Seitenkopien","Seitenkopien löschen","Projekte, Modelle und Entwürfe bleiben erhalten.","Schließen","Menü einklappen","Menü ausklappen","Startseite, KI und Ablaufeditor. Neue Werkzeuge und Recherche benötigen ggf. Internet."],
  zh:["首页","工具","助手","流程","更多","动态","社区","指南","应用","已离线","离线就绪","准备中…","准备未完成","更新已就绪。请关闭所有 ByteQuant 窗口并重新打开。","重试","其他页面副本","删除页面副本","保留已保存的项目、模型和草稿。","关闭","收起侧栏","展开侧栏","首页、助手和流程编辑器可用。新工具和网络研究可能需要联网。"],
} as const;

const destinations = ["home","tools","agent","workstation","news","community","blog"] as const;
const icons = ["home","tools","spark","flow","news","chat","book"] as const;
const runtime = "(display-mode: standalone), (display-mode: minimal-ui)";
type Condition = "loading"|"ready"|"waiting"|"error";

function inspectWorker(worker: ServiceWorker, clear: boolean, repair: boolean, pack?:Locale) {
  return new Promise<{ready:boolean;count:number}>((resolve,reject)=>{
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();reject();},repair || pack ? 90000 : 6500);
    channel.port1.onmessage=event=>{
      clearTimeout(timer);
      channel.port1.close();
      resolve(event.data);
    };
    worker.postMessage(pack?"pack:"+pack:clear?"clear-pages":repair?"repair":"status",[channel.port2]);
  });
}

export function AppChrome({locale}: {locale:Locale}) {
  const l=labels[locale];
  const [mounted,setMounted]=useState(false);
  const [app,setApp]=useState(false);
  const [offline,setOffline]=useState(false);
  const [narrow,setNarrow]=useState(false);
  const [active,setActive]=useState<SitePageKey>();
  const [state,setState]=useState<Condition>("loading");
  const [saved,setSaved]=useState(false);
  const [pages,setPages]=useState(0);
  const modal=useRef<HTMLDialogElement>(null);
  const ticket=useRef(0);

  async function inspect(clear=false, repair=false, pack?:Locale) {
    const id=++ticket.current;
    setState("loading");
    try {
      if (!("serviceWorker" in navigator)) throw new Error();
      let registration=await navigator.serviceWorker.getRegistration();
      if (repair && !registration?.active && isAuthorizedByteQuantHostname(location.hostname)) {
        const release = process.env.NEXT_DEPLOYMENT_ID || "shell-v15";
        registration=await navigator.serviceWorker.register("/sw.js?dpl="+encodeURIComponent(release),{scope:"/", updateViaCache:"none"});
        repair=false;
      }
      const next=registration?.installing;
      if(next){
        await new Promise<void>((resolve,reject)=>{
          const check=()=>{
            if(!["activated","installed","redundant"].includes(next.state)) return;
            next.removeEventListener("statechange",check);
            if(next.state==="redundant") reject();
            else resolve();
          };
          next.addEventListener("statechange",check);
          check();
        });
      }
      if (!registration?.active && registration?.installing) {
        registration = await navigator.serviceWorker.ready;
      }
      if(!registration?.active) throw new Error();
      const waiting=!!registration.waiting;
      if(waiting && !clear){ if(id===ticket.current) setState("waiting"); return; }
      const status=await inspectWorker(registration.active,clear,repair,pack);
      if(id===ticket.current){
        if(pack || clear)setSaved(!!pack && status.ready);
        setPages(status.count);
        setState(waiting?"waiting":status.ready?"ready":"error");
      }
    } catch { if(id===ticket.current) setState("error"); }
  }

  useEffect(()=>{
    const media=matchMedia(runtime);
    function sync(){
      setMounted(true);
      setApp(media.matches || !!(navigator as Navigator & {standalone?:boolean}).standalone);
      setOffline(!navigator.onLine);
      const here=location.pathname.replace(/\/$/,"");
      setActive(destinations.find(k=>{
        const base=pathFor(locale,k).replace(/\/$/,"");
        return here===base || (k!=="home" && here.startsWith(base+"/"));
      }));
    }
    function refresh(){if(modal.current?.open) void inspect();}
    sync();
    media.addEventListener("change",sync);
    window.addEventListener("online",sync);
    window.addEventListener("offline",sync);
    window.addEventListener("pageshow",sync);
    navigator.serviceWorker?.addEventListener("controllerchange",refresh);
    return ()=>{
      media.removeEventListener("change",sync);
      window.removeEventListener("online",sync);
      window.removeEventListener("offline",sync);
      window.removeEventListener("pageshow",sync);
      navigator.serviceWorker?.removeEventListener("controllerchange",refresh);
    };
  },[locale]);
  function open(){
    modal.current?.showModal();
    void inspect();
  }
  function route(key:typeof destinations[number],index:number){
    const name=l[index<4?index:index+1];
    return <a key={key} href={pathFor(locale,key).replace(/\/?$/,"/")} aria-label={name} title={name}
      aria-current={active===key?"page":undefined} data-secondary={index>=4||undefined}>
      <LineIcon name={icons[index]} /><span>{name}</span>
    </a>;
  }
  return <>
    {app && createPortal(<nav className="app-rail" data-compact={narrow} aria-label={l[8]}>
      <button type="button" className="rail-size" aria-expanded={!narrow} aria-label={narrow?l[20]:l[19]} title={narrow?l[20]:l[19]} onClick={()=>setNarrow(!narrow)}><LineIcon name="panel"/><span>{l[19]}</span></button>
      {destinations.map(route)}
      <button type="button" onClick={open} aria-haspopup="dialog" aria-label={l[4]} title={l[4]}><LineIcon name="more"/><span>{l[4]}</span></button>
    </nav>, document.body)}
    <button type="button" className="app-status-trigger" onClick={open} aria-haspopup="dialog" data-offline={offline}>
      <LineIcon name="panel"/>{offline?l[9]:l[8]}
    </button>
    {mounted && createPortal(<dialog className="app-options" ref={modal} aria-labelledby="app-options-title"
      onClick={event=>{if(event.target===event.currentTarget)modal.current?.close();}}>
      <div>
        <header><h2 id="app-options-title">ByteQuant · {l[8]}</h2><button type="button" aria-label={l[18]} onClick={()=>modal.current?.close()}>×</button></header>
        <nav>{destinations.map((key,i)=>i>=4?route(key,i):null)}</nav>
        <section aria-live="polite">
          <strong>{l[{ready:10,loading:11,error:12,waiting:13}[state]]}</strong>
          {state==="ready" && <><p>{l[21]}</p><p>{l[15]} · {pages}</p></>}
          {state==="ready" && !offline && (saved
            ? <p>{{tr:"Paket kaydedildi.",en:"Pack saved.",de:"Paket gespeichert.",zh:"已保存离线包。"}[locale]}</p>
            : <button type="button" onClick={()=>void inspect(false,false,locale)}>{{tr:"Çevrimdışı kaydet · Araçlar ve rehberler dizini, birim fiyat ve URL kodlayıcı",en:"Save offline · Tools and guides indexes, unit price and URL encoder",de:"Offline speichern · Werkzeug- und Ratgeberlisten, Stückpreis und URL-Kodierung",zh:"离线保存工具与指南目录、单价计算和网址编码工具"}[locale]}</button>)}
          {state==="error" && <button type="button" onClick={()=>void inspect(false,true)}>{l[14]}</button>}
        </section>
        {state==="ready" && pages>0 && <details><summary>{l[16]}</summary><p>{l[17]}</p><button type="button" onClick={()=>void inspect(true)}>{l[16]}</button></details>}
      </div>
    </dialog>,document.body)}
  </>;
}
