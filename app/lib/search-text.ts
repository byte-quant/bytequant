export function fold(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/gu, "").replaceAll("ı", "i").replaceAll("ß", "ss");
}

export function sentenceCount(text: string) {
  // Full-width stops do not require spaces. Keep dots inside decimals intact.
  return Math.max(1, text.split(/(?:[。！？]+|[.!?]+(?=\s|$))[”’"」』]*/u).filter(part => part.trim()).length);
}

const needs: [RegExp, RegExp, string][] = [
  [/foto|resim|gorsel|photo|image|bild|jpg|png|照片|图片/, /pdf/, "gorselden-pdf"],
  [/foto|resim|gorsel|photo|image|bild|jpg|png|照片|图片/, /piksel|pixel|px|resize|auflosung|尺寸/, "gorsel-boyutlandirici"],
  [/foto|resim|gorsel|photo|image|bild|jpg|png|照片|图片|\d\s*[mk]b/, /kucult|dusur|sigm|buyuk|sikistir|compress|smaller|reduce|too large|kleiner|komprim|压缩|太大|\d\s*[mk]b/, "gorsel-sikistirici"],
  [/pdf/, /birlest|tek dosya|tek pdf|merge|combine|zusammen|合并/, "pdf-birlestirme"],
  [/pdf/, /ayir|bol|sayfa|split|extract|teilen|trenn|拆分|提取/, "pdf-bolme"],
  [/hesa[bp]|yemek|adisyon|bill|rechnung|账单/, /bol|paylas|kisi|split|share|teil|平摊/, "bahsis-hesap-bolusturucu"],
  [/paket|urun|hangisi|fiyat|price|unit|pack|preis|单价/, /ucuz|kiyas|karsilastir|birim|cheap|compare|gunstig|vergleich|比较/, "birim-fiyat-karsilastirici"],
  [/metin|karakter|kelime|word|character|wort|zeichen|字数/, /say|kac|count|many|zahl|统计/, "kelime-sayaci"],
  [/json/, /duzen|hata|oku|format|pretty|valid|pruf|格式/, "json-bicimlendirici"]
];
export function taskForQuery(query:string) {
  const q=fold(query);
  return needs.find(([subject,action])=>subject.test(q)&&action.test(q))?.[2];
}
