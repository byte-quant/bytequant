import {newsGeneratedAt,newsItems} from "./generated-news";
import {editorialNews} from "./validated-news";
import {fold} from "./search-text";
import type {Locale} from "./site";
import type {Findings} from "./agent-research";

// The feed is refreshed by the existing daily publication workflow. Only
// original titles, dates and links enter chat. Never label a snapshot live.
export function localBulletin(input:string,locale:Locale,now=Date.now()):Findings|undefined{
  const t=fold(input.trim().replace(/[?？!.。]+$/u,""));
  if(t.length>90||!/(?:haber|gundem|news|headlines?|nachrichten|schlagzeilen|新闻|快讯)/u.test(t) ||
    !/(?:son dakika|son |yeni|guncel|bugun|latest|recent|today|aktuell|neuest|最新|今日)/u.test(t))return;
  const topics=([
    [/teknoloji|technology|\btech\b|technologie|technik|科技/u,"technology"],
    [/siber guvenlik|cybersecurity|cyber security|cybersicherheit|网络安全/u,"security"],
    [/bilim|science|wissenschaft|科学/u,"science"]
  ] as const).filter(([pattern])=>pattern.test(t));
  if(topics.length!==1||/yaz|uydur|kurg|ornek|ozetle|acikla|draft|write|explain|schreib|撰写|解释/u.test(t))return;
  const category=topics[0][1];
  const source=editorialNews(newsItems).filter(item=>item.category===category && Date.parse(item.date)<=now).slice(0,3);
  const checkedAt=Date.parse(newsGeneratedAt);
  if(!source.length||!Number.isFinite(checkedAt))return;
  const date=(s:string)=>new Date(s).toLocaleDateString(locale,{year:"numeric",month:"short",day:"numeric",timeZone:"UTC"});
  const articles=source.map(x=>({title:x.title,href:x.url,provider:x.source,journal:date(x.date)+" · EN"}));
  const old=now-Date.parse(source[0].date)>3*86400000;
  const detail=({tr:old?"Son üç gün için doğrulanmış yeni kayıt yok. Arşiv başlıklarını tarihleriyle gösteriyorum.":"Son yayımlanan Gündem seçkisi. Anlık haber akışı değil. Kaynak dili İngilizce.",
    en:old?"No verified items in the last three days. Showing dated archive entries.":"Latest published digest, updated periodically. Original titles in English.",
    de:old?"Keine bestätigten Meldungen der letzten drei Tage. Hier folgen datierte Archivmeldungen.":"Zuletzt veröffentlichte Auswahl mit englischen Originaltiteln. Keine Echtzeitmeldungen.",
    zh:old?"最近三天没有已核实的新记录，以下为带日期的存档。":"以下为定期更新的最新一期英文原题选摘，并非实时消息。"})[locale];
  const answer=articles.map((a,i)=>date(source[i].date)+" · "+a.provider+" — "+a.title+" ["+(i+1)+"]").join("\n\n");
  return {topic:input.trim(),checkedAt,articles,providers:[...new Set(articles.map(a=>a.provider))],papers:[],failed:[],reading:{kind:"bulletin",answer,detail}};
}
