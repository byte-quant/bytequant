(() => {
  let theme;
  try {theme=localStorage.getItem("bq-theme");}catch{}
  const dark=theme==="dark" || (theme!=="light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme=dark?"dark":"light";
  document.querySelector('meta[name="theme-color"]').content=dark?"#10141b":"#f5f7fb";
  const lang=location.pathname.match(/^\/(en|de|zh)(?:\/|$)/u)?.[1] ?? "tr";
  const copy={
    tr:["Bağlantı yok","Hesap yapmak veya kayıtlı bir modeli kullanmak için Ajan’ı açabilirsin. Yeni kaynaklara ulaşmak için tekrar bağlan.","Tekrar dene","Ajan’ı aç","/ajan/"],
    de:["Du bist offline","Öffne den Assistenten für Berechnungen oder ein gespeichertes Modell. Neue Quellen benötigen eine Verbindung.","Erneut versuchen","ByteQuant AI öffnen","/de/agent/"],
    zh:["当前离线","可以打开助手进行计算或使用已保存的模型。查阅新来源需要重新联网。","重试","打开助手","/zh/agent/"]
  }[lang];
  document.documentElement.lang=lang;
  if(copy){
    document.title=copy[0]+" · ByteQuant";
    ["h1","p","button","a"].forEach((selector,i)=>{document.querySelector(selector).textContent=copy[i];});
    document.querySelector("a").href=copy[4];
  }
  const home = lang === "tr" ? "/" : "/" + lang + "/";
  const labels = {tr:["Ana sayfa","Akışlar"],en:["Home","Flows"],de:["Startseite","Abläufe"],zh:["首页","工作流"]}[lang];
  for(const [i,href] of [home,lang==="tr"?"/is-istasyonu/":home+"workstation/"].entries()){
    const link=document.createElement("a");
    link.href=href;
    link.textContent=labels[i];
    document.querySelector("nav").append(link);
  }
  const retry=document.querySelector("button");
  retry.addEventListener("click",()=>location.reload());
  const [online,show,none,loading]={
    tr:["Bağlantı geri geldi. Yeniden deneyebilirsin.","Kayıtlı sayfaları göster","Bu dilde çevrimdışı açılabilecek başka araç veya rehber bulunamadı.","Kontrol ediliyor…"],
    en:["Back online. You can retry now.","Show saved pages","No other tools or guides available offline in this language.","Checking…"],
    de:["Wieder online. Versuche es erneut.","Gespeicherte Seiten zeigen","Keine weiteren Tools oder Anleitungen in dieser Sprache offline verfügbar.","Wird geprüft…"],
    zh:["网络已恢复，可以重试。","查看已保存页面","未找到此语言的其他离线工具或指南。","正在检查…"]
  }[lang];
  const info=document.createElement("p");
  info.setAttribute("role","status");
  document.querySelector("main").append(info);
  window.addEventListener("online",()=>{info.textContent=online;retry.focus();});
  window.addEventListener("offline",()=>{info.textContent="";});
  if(!navigator.serviceWorker?.controller)return;
  const button=document.createElement("button");
  button.type="button";button.textContent=show;
  const list=document.createElement("nav");
  list.className="saved";
  document.querySelector("main").append(button,list);
  button.addEventListener("click",()=>{
    list.replaceChildren();button.disabled=true;info.textContent=loading;
    const channel=new MessageChannel();
    const finish=pages=>{
      clearTimeout(timer);channel.port1.close();button.disabled=false;
      for(const page of pages){
        if(!/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\/$/u.test(page.path))continue;
        const link=document.createElement("a");link.href=page.path;link.textContent=page.title;
        list.append(link);
      }
      info.textContent=list.children.length?"":none;
    };
    const timer=setTimeout(()=>finish([]),5000);
    channel.port1.onmessage=e=>finish(Array.isArray(e.data)?e.data:[]);
    navigator.serviceWorker.controller?.postMessage("pages:"+lang,[channel.port2]);
  });
})();
