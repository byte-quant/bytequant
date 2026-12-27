(() => {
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
  document.querySelector("button").addEventListener("click",()=>location.reload());
})();
