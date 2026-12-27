import type { Locale } from "./site";

type Exercise = { sample: string; question: Record<Locale, string>; check: Record<Locale, string> };

export const practice: Record<string, Exercise> = {
  "starter-1": {
    sample: "A-17 · ada@example.org · 84",
    question: {
      tr: "Örnekteki ölçümü koruyup e-postayı nasıl gizlerim?",
      en: "How do I keep the reading but hide the email?",
      de: "Wie behalte ich den Messwert und verberge die E-Mail?",
      zh: "如何保留测量值并隐藏邮箱？",
    },
    check: {
      tr: "Maskelenmiş kopyada tam adresi ara. Eşleşme kalmamalı, ölçüm hâlâ 84 olmalı. A-17 bir kişiye bağlanabiliyorsa onu da paylaşma.",
      en: "Search the masked copy for the full address. There should be no match, and the reading should still be 84. Omit A-17 too if it identifies someone.",
      de: "Die vollständige Adresse sollte in der maskierten Kopie nicht mehr auffindbar sein. Der Messwert bleibt 84. Auch A-17 entfernen, falls es eine Person identifiziert.",
      zh: "在脱敏副本中搜索完整邮箱，应该没有匹配项，测量值仍为 84。若 A-17 能识别个人，也要删除它。",
    },
  },
  "starter-2": {
    sample: '{"id":"007"}',
    question: {
      tr: "JSON geçerli olduğu halde 007 neden 7 oldu?",
      en: "Why did 007 become 7 even though the JSON is valid?",
      de: "Warum wird aus 007 trotz gültigem JSON eine 7?",
      zh: "为什么 JSON 有效，007 却变成了 7？",
    },
    check: {
      tr: "İki kaydı ayrı ayrı biçimlendir. İkisi de geçerli. İlkinde kimlik bir metin, ikincisinde sayı. Baştaki sıfırlar gerekliyse şemada metin türünü zorunlu tut.",
      en: "Format each record separately. Both are valid. The first ID is text, the second a number. Require a string in the schema to keep leading zeros.",
      de: "Beide Datensätze einzeln formatieren. Beide sind gültig. Die erste ID ist Text, die zweite eine Zahl. Für führende Nullen im Schema eine Zeichenkette verlangen.",
      zh: "分别格式化两条记录。两者都有效，前者的编号是字符串，后者是数字。需要保留前导零时，架构应要求字符串类型。",
    },
  },
  "starter-3": {
    sample: "A, a, A, B",
    question: {
      tr: "Büyük ve küçük harf farkını istemde nasıl belirtirim?",
      en: "How do I specify case sensitivity in a prompt?",
      de: "Wie lege ich die Groß- und Kleinschreibung im Prompt fest?",
      zh: "如何在提示词中说明是否区分大小写？",
    },
    check: {
      tr: "A ve a ayrı kalacaksa “Büyük ve küçük harfleri farklı say, ilk karşılaşma sırasını koru” kuralını ekle.",
      en: "To keep both forms of A, add “Treat upper and lower case as distinct and keep the order of first occurrence.”",
      de: "Für beide Varianten ergänzen „Groß- und Kleinschreibung unterscheiden und die Reihenfolge des ersten Auftretens erhalten.“",
      zh: "要保留两种写法，添加规则“区分大小写，按首次出现的顺序保留”。",
    },
  },
  "starter-4": {
    sample: 'curl -H "Accept: application/json" https://example.org/items',
    question: {
      tr: "Bir cURL örneğini paylaşmadan önce neleri kontrol etmeliyim?",
      en: "What should I check before sharing a cURL example?",
      de: "Was prüfe ich vor dem Teilen eines cURL-Beispiels?",
      zh: "分享 cURL 示例之前要检查什么？",
    },
    check: {
      tr: "Komutu çalıştırmadan dönüştür. Çıktıda GET isteği ve Accept başlığı korunmalı. Kendi örneğinde çerezleri, oturum anahtarlarını ve özel adresleri çıkar.",
      en: "Convert without running the command. Check for GET and the Accept header. Remove cookies, tokens and private addresses from your own sample.",
      de: "Ohne Ausführen konvertieren. GET und der Accept-Header müssen erhalten bleiben. Cookies, Tokens und private Adressen aus eigenen Beispielen entfernen.",
      zh: "只转换，不运行。确认保留 GET 方法和 Accept 请求头。移除自己示例中的 Cookie、令牌和私有地址。",
    },
  },
  "starter-5": {
    sample: "B-4, A-2, B-4",
    question: {
      tr: "Tekrarları silerken ilk sırayı nasıl koruyabilirim?",
      en: "How do I preserve the original order when removing duplicates?",
      de: "Wie behalte ich beim Entfernen von Duplikaten die Reihenfolge bei?",
      zh: "去重时如何保留原始顺序？",
    },
    check: {
      tr: "Her kodu ayrı bir satıra yaz. Tekrarları kaldırdıktan sonra iki satır kalmalı. Sıralamayı sınamak için bu kez A-2 ile başla.",
      en: "Put one code per line. Two lines should remain after deduplication. Start with A-2 on the second run to check the order.",
      de: "Jeden Code in eine eigene Zeile schreiben. Nach dem Entfernen der Duplikate bleiben zwei Zeilen. Für den Reihenfolgetest mit A-2 beginnen.",
      zh: "每行写一个编号，去重后应剩两行。第二次先写 A-2 来检查顺序。",
    },
  },
};

// Only the five published fixtures are evaluated. The cURL case describes
// the request locally and must never execute the sample.
export function previewPractice(id: string, alternate: boolean) {
  const source = practice[id]?.sample;
  if (!source) return "";
  switch (id) {
    case "starter-1": {
      const [device, , reading] = source.split(" · ");
      return alternate ? reading : device + " · *** · " + reading;
    }
    case "starter-2": {
      const { id: value } = JSON.parse(source) as { id: string };
      return JSON.stringify({ id: alternate ? Number(value) : value });
    }
    case "starter-3": {
      const unique = new Map<string,string>();
      for (const tag of source.split(", ")) {
        const key = alternate ? tag.toLowerCase() : tag;
        if (!unique.has(key)) unique.set(key, tag);
      }
      return [...unique.values()].join(", ");
    }
    case "starter-4":
      return alternate ? "GET /items" : "GET /items\nAccept: application/json";
    case "starter-5": {
      const codes = [...new Set(source.split(", "))];
      return (alternate ? codes.sort() : codes).join(", ");
    }
    default: return "";
  }
}
