import { fold } from "./search-text";
import { exactWords } from "./agent-answer-shape";
import type { Locale } from "./site";

// Short descriptions use a concrete detail, sound, mood, texture and
// movement. A small local decoder can select one word from each category.
// All terminals are authored here. A request only selects a row and count.
const images:[RegExp,string,string,string,string][]=[
  [/\b(?:kitap|kutuphan|sahaf|book|library|libraries|buch|bibliothek)|图书馆|书店|书本/u,
   "Raflar Sayfalar Mürekkep|fısıltı sessizlik hışırtı|merak keşif huzur|kâğıt toz cilt|okumak gezinmek aramak",
   "Shelves Books Ink|whispers silence rustling|curiosity discovery wonder|paper dust leather|reading browsing searching",
   "Regale Bücher Tinte|Flüstern Stille Rascheln|Neugier Entdeckung Ruhe|Papier Staub Leder|lesen stöbern suchen",
   "书架 书本 墨水|轻声 安静 无声|好奇 探索 平静|纸张 灰尘 皮革|阅读 翻阅 寻找"],
  [/\b(?:dag[iu]?|zirve|yayla|tepe|mountain\w*|peak|berg\w*|gipfel)\b|高山|山峰/u,
   "Zirve Kayalık Patika|rüzgâr yankı sessizlik|heybet yalnızlık özgürlük|kar buz taş|tırmanış yükseliş iniş",
   "Summit Rock Ridge|wind echoes silence|awe solitude freedom|snow ice stone|climbing ascending descending",
   "Gipfel Fels Grat|Wind Echo Stille|Ehrfurcht Einsamkeit Freiheit|Schnee Eis Stein|Aufstieg Klettern Abstieg",
   "山顶 岩石 山路|风声 回声 寂静|雄伟 孤独 自由|积雪 寒冰 石头|攀登 上升 下降"],
  [/\b(?:cice|gul\b|lale|flower|rose\b|blum|blut[e])|花朵|鲜花|玫瑰/u,
   "Taçlı Zarif Narin|kokulu renkli parlak|canlı taze kırılgan|kadifemsi yumuşak ince|açan büyüyen salınan",
   "Delicate Bright Tender|fragrant colorful radiant|vivid fresh fragile|velvety soft silky|blooming growing swaying",
   "Zart Bunt Fein|duftend farbig leuchtend|lebendig frisch zerbrechlich|samtig weich seidig|blühend wachsend schwankend",
   "娇嫩 鲜艳 美丽|芬芳 多彩 明亮|鲜活 清新 脆弱|柔软 丝滑 细腻|绽放 生长 摇曳"],
  [/\b(?:kent|seh[ir]|cadde|sokak|metropol|cit(?:y|ies)|town|stadt|strass)|城市|街道/u,
   "Kalabalık Binalar Sokaklar|uğultu korna gürültü|ışıklar telaş heyecan|asfalt beton cam|koşuşturma trafik hareket",
   "Crowds Buildings Streets|humming horns noise|lights hurry excitement|asphalt concrete glass|traffic bustle movement",
   "Menschen Häuser Straßen|Summen Hupen Lärm|Lichter Eile Aufregung|Asphalt Beton Glas|Verkehr Hektik Bewegung",
   "人群 楼房 街道|喧闹 鸣笛 嘈杂|灯光 匆忙 兴奋|柏油 玻璃 水泥|交通 繁忙 流动"],
];

export function imagery(input:string,locale:Locale){
  const count=exactWords(input);
  if(!count||count<2||count>5)return;
  const q=fold(input.trim().replace(/[?？.!。]+$/u,""));
  const topic=({
    tr:/^(?:bir )?([\p{L} -]{2,46}?) (?:iki|uc|dort|bes|[2-5]) (?:kelime|sozcuk)(?:yle|le| ile) (?:betimle|tasvir et|anlat)$/u.exec(q)?.[1]
      ?? /^(?:iki|uc|dort|bes|[2-5]) (?:kelime|sozcuk)(?:yle|le| ile) (?:bir )?([\p{L} -]{2,46}?) (?:betimle|tasvir et|anlat)$/u.exec(q)?.[1],
    en:/^describe (?:a |the )?([a-z -]{2,46}) in (?:two|three|four|five|[2-5]) words$/u.exec(q)?.[1],
    de:/^beschreibe ([a-z -]{2,46}) mit (?:zwei|drei|vier|funf|[2-5]) wortern$/u.exec(q)?.[1],
    zh:/^(?:请)?用[二两三四五2-5]个词描述(\p{Script=Han}{1,12})$/u.exec(q)?.[1]
  })[locale];
  if(!topic || /\b(?:ve|and|und|neden|why|how|warum)\b|和|为什么/u.test(topic))return;
  const matches=images.filter(([pattern])=>pattern.test(topic));
  if(matches.length!==1)return;
  const [,tr,en,de,zh]=matches[0];
  return {tr,en,de,zh}[locale].split("|").slice(0,count).map(group=>group.split(" "));
}
