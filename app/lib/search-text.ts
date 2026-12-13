export function fold(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/gu, "").replaceAll("ı", "i").replaceAll("ß", "ss");
}

export function sentenceCount(text: string) {
  // Full-width stops do not require spaces. Keep dots inside decimals intact.
  return Math.max(1, text.split(/(?:[。！？]+|[.!?]+(?=\s|$))[”’"」』]*/u).filter(part => part.trim()).length);
}

const needs: [RegExp, RegExp, string][] = [
  [/foto|resim|gorsel|photo|image|bild|jpg|png|照片|图片/, /gps|konum|location|standort|exif|位置/, "exif-meta-veri-temizleyici"],
  [/foto|resim|gorsel|photo|image|bild|jpg|png|照片|图片/, /pdf/, "gorselden-pdf"],
  [/foto|resim|gorsel|photo|image|bild|jpg|png|照片|图片/, /piksel|pixel|px|resize|auflosung|尺寸/, "gorsel-boyutlandirici"],
  [/foto|resim|gorsel|photo|image|bild|jpg|png|照片|图片/, /kucult|dusur|sigm|buyuk|sikistir|compress|smaller|reduce|too large|kleiner|komprim|压缩|太大|\d\s*[mk]b/, "gorsel-sikistirici"],
  [/pdf/, /birlest|tek dosya|tek pdf|merge|combine|zusammen|合并/, "pdf-birlestirme"],
  [/pdf/, /ayir|bol|sayfa|split|extract|teilen|trenn|拆分|提取/, "pdf-bolme"],
  [/hesa[bp]|yemek|adisyon|bill|rechnung|账单/, /bol|paylas|kisi|split|share|teil|平摊/, "bahsis-hesap-bolusturucu"],
  [/paket|urun|hangisi|fiyat|price|unit|pack|preis|单价/, /ucuz|kiyas|karsilastir|birim|cheap|compare|gunstig|vergleich|比较/, "birim-fiyat-karsilastirici"],
  [/metin|karakter|kelime|word|character|wort|zeichen|字数/, /say|kac|count|many|zahl|统计/, "kelime-sayaci"],
  [/kira|rent|miete|房租/, /paylas|bol|arkadas|split|share|teil|分摊/, "kira-paylasim-hesaplayici"],
  [/tarif|malzeme|recipe|portion|rezept|食谱|食材/, /kisi|porsiyon|serving|double|adjust|person|份|人/, "tarif-olceklendirici"],
  [/mola|ders|study|focus|lernen|学习/, /plan|sure|odak|timer|block|zeit|番茄|计划/, "pomodoro-oturum-planlayici"],
  [/notum|notlar|sinav|karne|grade|noten|成绩/, /ortalama|hesap|puan|average|schnitt|平均/, "not-ortalamasi-hesaplayici"],
  [/excel|csv|tablo|表格/, /sutun|column|spalte|列/, "csv-sutun-secici"],
  [/excel|csv|tablo|表格/, /acmak|incele|okumak|open|view|offnen|打开/, "csv-inceleyici"],
  [/metin|yazi|text|文本|文章/, /fark|karsilastir|diff|compare|vergleich|对比/, "metin-farki-diff"],
  [/telefon|mail|kimlik|isim|phone|name|nummer|邮箱|电话/, /gizle|maske|sakla|mask|redact|hide|verberg|隐藏|脱敏/, "kvkk-veri-maskeleyici"],
  [/api|istek|request|yanit|response|antwort|响应/, /p95|p99|gecikme|latency|latenz|延迟/, "yanit-suresi-yuzdelik-hesaplayici"],
  [/foto|resim|image|bild|jpg|png|webp|图片/, /cevir|donustur|format|convert|umwand|转换/, "gorsel-format-donusturucu"],
  [/json/, /csv/, "json-csv-donusturucu"],
  [/json/, /duzen|hata|oku|format|pretty|valid|pruf|格式/, "json-bicimlendirici"]
];
export function taskForQuery(query:string) {
  const q=fold(query);
  return needs.find(([subject,action])=>subject.test(q)&&action.test(q))?.[2];
}

const noise = new Set("bir ve ile icin istiyorum nasil yapabilirim benim the can how do my want to a an i und wie ich kann meine ich".split(" "));
export function searchTerms(value:string) {
  return Array.from(new Set(fold(value).match(/[\p{L}\p{N}]+/gu)?.filter(t=>!noise.has(t)))).slice(0,12);
}

// One insertion, deletion, substitution or adjacent transposition in a long word.
function near(a:string,b:string) {
  if(a.length<5 || Math.abs(a.length-b.length)>1 || a[0]!==b[0]) return false;
  let i=0;
  while(i<a.length && a[i]===b[i]) i++;
  if(a.length!==b.length) return a.slice(i+Number(a.length>b.length))===b.slice(i+Number(b.length>a.length));
  return a.slice(i+1)===b.slice(i+1) || (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}

export function relevance(terms:string[], title:string, keywords:string) {
  if(!terms.length) return -1;
  const words=title.split(/[^\p{L}\p{N}]+/u);
  let count=0,score=0;
  for (const term of terms) {
    const points=words.includes(term)?14:title.startsWith(term)?11:title.includes(term)?8:keywords.includes(term)?4:words.some(w=>near(term,w))?3:0;
    if(points) count++;
    score+=points;
  }
  return count>=Math.ceil(terms.length*.65) ? score + (count===terms.length?20:0) : -1;
}
