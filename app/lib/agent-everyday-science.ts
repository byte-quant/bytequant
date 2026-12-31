import type {Locale} from "./site";
import {requestedShape} from "./agent-answer-shape";

const colors=[
  ["kırmızı","sarı","mavi","turuncu","mor","yeşil","camgöbeği","macenta"],
  ["red","yellow","blue","orange","purple","green","cyan","magenta"],
  ["Rot","Gelb","Blau","Orange","Violett","Grün","Cyan","Magenta"],
  ["红色","黄色","蓝色","橙色","紫色","绿色","青色","品红"],
];
const names=[/\b(?:kirmizi|red|rot(?:e[nrs]?)?)\b|红/u,/\b(?:sari|yellow|gelb(?:e[nrs]?)?)\b|黄/u,
  /\b(?:mavi|blue|blau(?:e[nrs]?)?)\b|蓝/u,/\b(?:orange|turuncu)\b|橙/u,
  /\b(?:purple|mor|violett)\b|紫/u,/\b(?:yesil|green|grun(?:e[nrs]?)?)\b|绿/u,
  /\b(?:cyan|camgobegi)\b|青/u,/\b(?:magenta|macenta)\b|品红/u];
const paints=new Map([["01",3],["02",4],["12",5],["67",2],["16",5],["17",0]]);
const lights=new Map([["02",7],["05",1],["25",6]]);

// The same pair can produce different colours in light and pigment.
// Do not turn a qualitative mixing question into an exact RGB value.
export function everydayScience(t:string,locale:Locale){
  if(t.length>128 || /\d|[{}:/]|degil|haric|\bnot\b|nicht|不是|boyama|nasil yapilir/u.test(t))return;
  const lang={tr:0,en:1,de:2,zh:3}[locale];
  const one=requestedShape(t)==="word";
  if(/karistir|karisim|mix|misch|混合/u.test(t) && /renk|boya|paint|colou?r|farbe|isig|isik|light|licht|颜料|颜色|光/u.test(t)){
    if(/\b(?:beyaz|siyah|black|white|brown|kahverengi|weiss|schwarz)\b|黑|白/u.test(t))return;
    const ids=names.flatMap((pattern,i)=>pattern.test(t)?[i]:[]);
    if(ids.length!==2)return;
    const light=/isig|isik|light|licht|光/u.test(t);
    if(light && /boya|paint|pigment|颜料/u.test(t))return;
    const result=(light?lights:paints).get(ids.join(""));
    if(result===undefined)return;
    const c=colors[lang];
    if(one)return {answer:c[result]};
    const summary=light?
      ["Eşit şiddette ışıkların toplamsal karışımı","Additive mixing at equal intensities","Additive Mischung bei gleicher Intensität","等强度色光的加色混合"]:
      ["Boyada beklenen yaklaşık sonuç. Pigment ve miktar tonu değiştirir.","Approximate paint mixture. Pigments and proportions affect the shade.","Näherungswert für Malfarben. Pigmente und Anteile bestimmen den Farbton.","颜料混色的近似结果，具体色调取决于颜料和比例。"];
    return {answer:c[ids[0]]+" + "+c[ids[1]]+" → "+c[result]+"\n\n"+summary[lang]};
  }
  if(/(?:\b(?:bali?|honey|honig)\b|蜂蜜)/u.test(t) && /hangi (?:bocek|hayvan)|kim (?:yapar|uretir)|(?:what|which) (?:insect|animal)|welches (?:tier|insekt)|什么昆虫/u.test(t) &&
     /uret|yap|make|produce|herstell|produzier|macht|酿/u.test(t) && !/yer\b|tuket|yeme|eat|beslen|yem|without|disinda/u.test(t)){
    return {answer:(one?["Arı","Bees","Bienen","蜜蜂"]:[
      "Bal arıları çiçek nektarını enzimlerle dönüştürür. Petekteki fazla su buharlaşınca bal koyulaşır.",
      "Honeybees transform nectar with enzymes. Evaporation in the comb concentrates the honey.",
      "Honigbienen verarbeiten Nektar mit Enzymen. Wenn Wasser verdunstet, dickt der Honig in den Waben ein.",
      "蜜蜂利用酶转化花蜜，巢房里的水分蒸发后，蜂蜜逐渐浓稠。"
    ])[lang]};
  }
  if(/(?:sicak |kaynar |hot |heiss\w* |热)/u.test(t) &&
    /\b(?:cay\w*|kahve\w*|corba\w*|tea|coffee|soup|tee|kaffee|suppe)\b|茶|咖啡|汤/u.test(t) &&
    /nasil sogut|nasil ilit|how .*cool|wie .*kuhl|怎么.*凉/u.test(t) &&
    !/bebek|biberon|yanik|baby|burn|sakla|store|buzdolabi|婴儿/u.test(t)){
    return {answer:[
      "Kabı sağlam bir zemine koy, üzerini açık bırak ve ara sıra yavaşça karıştır. Daha geniş, ısıya dayanıklı bir kap yüzeyi artırır ve buharlaşmayı hızlandırır. Sıcak camı buzlu suya koyma. Ani sıcaklık değişimi camı çatlatabilir.",
      "Set the container on a stable surface, leave it uncovered and stir gently from time to time. A wider heatproof vessel increases evaporation. Do not plunge hot glass into ice water as it can crack.",
      "Stell das Gefäß sicher ab, lass es offen stehen und rühre gelegentlich um. In einem breiten, hitzefesten Gefäß verdunstet mehr Wasser. Heißes Glas kann in Eiswasser springen.",
      "把容器放稳，敞口静置并偶尔轻轻搅拌。宽口耐热容器能加快蒸发。热玻璃放进冰水可能会破裂。"
    ][lang]};
  }
}
