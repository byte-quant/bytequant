import { pathFor, type Locale, type SitePageKey } from "./site";
import { fold } from "./search-text";

export function siteLink(locale:Locale,key:SitePageKey){
  return pathFor(locale,key).replace(/\/?$/,"/");
}

export function agentShortcuts(locale:Locale){
  const agent=siteLink(locale,"agent");
  return {
    chat:{
      id:"local-agent", href:agent, title:"ByteQuant AI",
      detail:{tr:"Soru sor, hesapla veya araştır",en:"Ask, calculate or research",de:"Fragen, rechnen oder recherchieren",zh:"提问、计算或研究"}[locale],
      mark:"BQ", search:"agent ajan ai ki agent chat sohbet assistant asistan semantic semantik workflow akış plan planner error hata voice ses local lokal 本地助手 智能助手 语义 工作流",
    },
    studio:{
      id:"design-studio", href:agent+"#agent-visual",
      title:{tr:"Görsel Stüdyo",en:"Design Studio",de:"Bildstudio",zh:"视觉工作室"}[locale],
      detail:{tr:"Afiş ve kapak tasarla",en:"Design a poster or cover",de:"Plakate und Titelbilder gestalten",zh:"设计海报或封面"}[locale],
      mark:"SVG", search:"tasarım tasarla görsel stüdyo afiş hikâye katman poster design studio photo image cover bildstudio plakat grafik 设计 海报 视觉工作室 图片",
    }
  };
}

// Match creative tasks without pushing dedicated converters down the list.
export function agentShortcut(query:string,locale:Locale){
  const q=fold(query.trim());
  if(/^(?:bytequant(?: ai)?|ajan|ai|agent|ki-?agent|chat|sohbet|asistan|智能助手|助手)$/u.test(q))return agentShortcuts(locale).chat;
  if(/^(?:(?:gorsel |design |image |visual )?stud[iy]o|bildstudio|tasarim|tasarla|design|afis|poster|plakat|视觉工作室|海报|设计)$/u.test(q) ||
    /(?:afis|kapak|poster|cover|plakat|海报).*(?:yap|tasarla|olustur|hazirla|design|gestalt)|(?:design |create |make |设计|制作).*(?:poster|cover|海报|封面)/u.test(q))
    return agentShortcuts(locale).studio;
}
