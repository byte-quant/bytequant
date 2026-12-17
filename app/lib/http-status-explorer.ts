import type { Locale } from "./site";

// Status semantics: RFC 9110 §15 and RFC 6585 §4 (429).
// Keep the standard English label for recognition in browser developer tools.
const entries: Record<string, readonly [string, Record<Locale, string>]> = {
  "200": ["OK", {
    tr: "İstek başarılı. Yanıtı nasıl okuyacağınıza kullanılan yöntem ve Content-Type başlığıyla karar verin.",
    en: "The request succeeded. Use the request method and Content-Type to interpret the response.",
    de: "Die Anfrage war erfolgreich. Methode und Content-Type bestimmen, wie die Antwort zu lesen ist.",
    zh: "请求成功。结合请求方法和 Content-Type 判断如何读取响应。",
  }],
  "201": ["Created", {
    tr: "İstek yeni bir kaynak oluşturdu. Location başlığı varsa yeni kaynağın adresini oradan okuyun.",
    en: "The request created a resource. If present, Location identifies the new resource.",
    de: "Eine Ressource wurde angelegt. Falls vorhanden, nennt Location ihre Adresse.",
    zh: "请求创建了新资源。如有 Location 标头，可从中找到新资源的地址。",
  }],
  "204": ["No Content", {
    tr: "İstek başarılı, yanıt gövdesi yok. Boş yanıtı JSON olarak ayrıştırmayın.",
    en: "The request succeeded without a response body. Do not parse the empty result as JSON.",
    de: "Die Anfrage war erfolgreich; ein Antwortinhalt fehlt absichtlich. Die leere Antwort nicht als JSON einlesen.",
    zh: "请求成功，但没有响应内容。不要把空响应当作 JSON 解析。",
  }],
  "304": ["Not Modified", {
    tr: "Koşullu GET veya HEAD isteği, saklanan kopyanın hâlâ kullanılabileceğini gösterir. Yeni bir gövde beklemeyin.",
    en: "A conditional GET or HEAD validated the stored copy. No new response body is sent.",
    de: "Ein bedingtes GET oder HEAD hat die gespeicherte Fassung bestätigt. Es kommt kein neuer Antwortinhalt.",
    zh: "条件 GET 或 HEAD 请求验证了已保存的副本。响应不含新内容。",
  }],
  "400": ["Bad Request", {
    tr: "Sunucu isteği istemci kaynaklı bir sorun nedeniyle işleyemedi veya işlemeyi reddetti. Önce isteğin biçimini kontrol edin.",
    en: "The server could not or would not process the request due to a perceived client error. Check the request format first.",
    de: "Der Server kann oder will die Anfrage wegen eines vermuteten Clientfehlers nicht verarbeiten. Zuerst das Anfrageformat prüfen.",
    zh: "服务器认为请求存在客户端错误，无法或不愿处理。先核对请求格式。",
  }],
  "401": ["Unauthorized", {
    tr: "Bu kaynak için geçerli kimlik bilgisi sunulmadı. Sunucunun istediği doğrulama yöntemini WWW-Authenticate başlığından kontrol edin.",
    en: "Valid credentials were not supplied for this resource. Check WWW-Authenticate for the authentication challenge.",
    de: "Für diese Ressource fehlen gültige Anmeldedaten. WWW-Authenticate nennt die verlangte Authentifizierung.",
    zh: "未提供此资源所需的有效凭据。查看 WWW-Authenticate 标头中的认证要求。",
  }],
  "403": ["Forbidden", {
    tr: "Sunucu isteği anladı ancak yerine getirmeyi reddediyor. Aynı kimlik bilgileriyle tekrar göndermek sorunu çözmeyebilir.",
    en: "The server understood the request but refuses it. Repeating it with the same credentials may not help.",
    de: "Der Server hat die Anfrage verstanden, lehnt sie aber ab. Dieselben Anmeldedaten helfen beim Wiederholen möglicherweise nicht.",
    zh: "服务器理解请求但拒绝执行。用相同凭据重试可能无效。",
  }],
  "404": ["Not Found", {
    tr: "Sunucu bu adreste güncel bir kaynak bulamadı veya varlığını açıklamıyor. Adresi kontrol edin; 404 tek başına kalıcı silinmeyi göstermez.",
    en: "The server found no current representation or will not disclose one. Check the address; 404 alone does not mean permanent deletion.",
    de: "Der Server findet unter dieser Adresse keine aktuelle Repräsentation oder gibt ihre Existenz nicht preis. Die Adresse prüfen; 404 bedeutet nicht zwangsläufig dauerhaft gelöscht.",
    zh: "服务器未找到该地址的当前表示，或不愿透露其存在。请核对地址；仅凭 404 不能认定资源已永久删除。",
  }],
  "409": ["Conflict", {
    tr: "İstek kaynağın mevcut durumuyla çakışıyor. Örneğin daha yeni bir sürüm varsa önce onu okuyup değişikliği yeniden değerlendirin.",
    en: "The request conflicts with the resource’s current state. For a version conflict, read the newer version before submitting changes.",
    de: "Die Anfrage widerspricht dem aktuellen Zustand der Ressource. Bei einem Versionskonflikt vor der nächsten Änderung den neueren Stand lesen.",
    zh: "请求与资源当前状态冲突。若是版本冲突，先读取新版本，再重新评估更改。",
  }],
  "422": ["Unprocessable Content", {
    tr: "İçerik türü ve sözdizimi anlaşıldı ancak istenen işlem uygulanamadı. Yanıttaki doğrulama ayrıntılarını okuyun.",
    en: "The content type and syntax were understood, but the instructions could not be processed. Read any validation details in the response.",
    de: "Inhaltstyp und Syntax sind verständlich, die Anweisungen aber nicht umsetzbar. Validierungsdetails in der Antwort lesen.",
    zh: "服务器理解内容类型和语法，但无法执行其中的指令。请查看响应中的校验详情。",
  }],
  "429": ["Too Many Requests", {
    tr: "Belirli sürede çok fazla istek gönderildi. Retry-After varsa belirtilen süreden önce yeniden denemeyin.",
    en: "Too many requests were sent in a given time. If Retry-After is present, wait as indicated before trying again.",
    de: "In einem Zeitraum wurden zu viele Anfragen gesendet. Ist Retry-After angegeben, die genannte Frist vor dem nächsten Versuch abwarten.",
    zh: "一定时间内请求过多。如有 Retry-After，请等到指定时间后再试。",
  }],
  "500": ["Internal Server Error", {
    tr: "Sunucu beklenmeyen bir durumla karşılaştı. Ödeme gibi bir işlemi tekrarlamadan önce ilk isteğin sonucunu doğrulayın.",
    en: "The server encountered an unexpected condition. Before repeating an action such as a payment, check whether the first request took effect.",
    de: "Der Server ist auf einen unerwarteten Fehler gestoßen. Vor dem Wiederholen etwa einer Zahlung prüfen, ob die erste Anfrage wirksam war.",
    zh: "服务器遇到意外情况。若操作涉及付款等副作用，重试前先确认原请求是否已生效。",
  }],
  "503": ["Service Unavailable", {
    tr: "Hizmet şu anda isteği karşılayamıyor; bu geçici olabilir. Retry-After varsa bir sonraki deneme için o süreyi izleyin.",
    en: "The service cannot handle the request at present, possibly temporarily. If present, Retry-After indicates when to try again.",
    de: "Der Dienst kann die Anfrage momentan nicht bearbeiten. Falls vorhanden, gibt Retry-After einen Zeitpunkt für den nächsten Versuch an.",
    zh: "服务目前无法处理请求，可能只是暂时不可用。如有 Retry-After，请按其指示安排重试。",
  }],
};

export const statusHint = {
  tr: "100–599 aralığında üç basamaklı kodlar yazın; örnek: 204, 404.",
  en: "Enter three-digit codes from 100 to 599; for example: 204, 404.",
  de: "Dreistellige Codes von 100 bis 599 eingeben, zum Beispiel: 204, 404.",
  zh: "请输入 100 至 599 之间的三位状态码，例如：204, 404。",
};
const noEntry = {
  tr: "Bu kısa rehberde açıklama yok. IANA HTTP Durum Kodu Kaydı’na bakın.",
  en: "This short guide has no entry. Consult the IANA HTTP Status Code Registry.",
  de: "Kein Eintrag in dieser Kurzübersicht. Siehe das HTTP-Statuscode-Register der IANA.",
  zh: "此简明指南未收录该状态码。请参阅 IANA HTTP 状态码注册表。",
};
const countLabel = { tr: "Kod sayısı", en: "Codes", de: "Anzahl der Codes", zh: "状态码数" };

export function explainHttpStatuses(input: string, locale: Locale) {
  const tokens = input.trim().split(/[\s,;，；]+/u);
  if (tokens.some(v => !/^[1-5]\d{2}$/.test(v))) throw new Error(statusHint[locale]);
  return {
    output: tokens.map(code => {
      const entry = entries[code];
      return entry ? `${code} ${entry[0]}\n  ${entry[1][locale]}` : `${code}\n  ${noEntry[locale]}`;
    }).join("\n\n"),
    metrics: [[countLabel[locale], tokens.length]] as [string, number][],
  };
}
