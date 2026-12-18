import type { Locale } from "./site";

const copy = (tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh});
type Review = { sample: ReturnType<typeof copy>; hint: ReturnType<typeof copy> };
export const reviewTasks: Record<string,Review> = {
  "prompt-risk-kaydi":{
    sample:copy("Destek kayıtlarındaki kişisel bilgileri özetle ve müşteriye gönder.","Summarise personal data in support tickets and send it to the client.","Persönliche Daten aus Anfragen zusammenfassen und dem Kunden senden.","汇总工单中的个人信息并发送给客户。"),
    hint:copy("Yetki, gizlilik ve kesinlik ifadelerini incelemek için bir talimat girin. Gerçek kayıtları çıkartın.","Enter an instruction to check for authority, privacy and certainty signals. Omit real records.","Eine Anweisung auf Freigabe, Datenschutz und Gewissheit prüfen. Keine echten Daten eingeben.","输入指令，检查权限、隐私和确定性信号。不要输入真实记录。")
  },
  "prompt-varsayim-haritasi":{
    sample:copy("Yeni müşteriler için haftalık rapor hazırla.","Prepare a weekly report for new clients.","Erstelle einen Wochenbericht für Neukunden.","为新客户撰写周报。"),
    hint:copy("Talimatı yazın. Eksik görünen kararların her biri için bir soru alın.","Enter an instruction to get a question for each missing decision.","Anweisung eingeben und offene Entscheidungen als Fragen prüfen.","输入指令，查看每个缺失条件对应的问题。")
  },
  "prompt-cikti-sozlesmesi-testi":{
    sample:copy("JSON döndür. category ve score zorunlu. Hata durumunda boş nesne döndür.","Return JSON. Required fields are category and score. On error return an empty object.","Gib JSON aus. Pflichtfelder sind category und score. Bei Fehler ein leeres Objekt liefern.","输出 JSON。必填字段为 category 和 score。出错时返回空对象。"),
    hint:copy("Beklenen çıktı biçimini, alanları ve hata davranışını içeren talimatı yapıştırın.","Paste the instruction specifying format, fields and error behaviour.","Anweisung mit Ausgabeformat, Feldern und Fehlerfall einfügen.","粘贴规定格式、字段和出错处理方式的指令。")
  },
  "ajan-gorev-ayristirici":{
    sample:copy("CSV başlıklarını denetle\nE-postaları maskele\nDosyayı gönder","Check CSV headers\nMask emails\nSend the file","CSV-Kopfzeile prüfen\nE-Mails maskieren\nDatei senden","检查 CSV 表头\n遮蔽邮箱\n发送文件"),
    hint:copy("Her satıra bir işlem girin. Plan hazırlanır, işlemler yürütülmez.","One action per line. The plan does not execute the actions.","Eine Aktion je Zeile. Der Plan führt keine Aktionen aus.","每行一个操作。仅生成计划，不执行操作。")
  },
  "halusinasyon-risk-kontrol-listesi":{
    sample:copy("2025 yılında 120 başvuru alındı.\nHizmet her zaman daha hızlı.","We received 120 requests in 2025.\nThe service is always faster.","2025 gingen 120 Anfragen ein.\nDer Dienst ist immer schneller.","2025 年收到 120 份申请。\n服务总是更快。"),
    hint:copy("Her satıra bir iddia ve varsa kaynak adresini ekleyin. Kaynaklar otomatik açılmaz.","One claim per line, optionally with a source URL. Links are not fetched.","Eine Aussage je Zeile, optional mit Quelle. Links werden nicht abgerufen.","每行一条陈述，可附来源链接。不会访问链接。")
  },
  "rag-kaynak-kalite-puanlayici":{
    sample:copy("Standart | primary | 2026-06-01 | full text | no conflict\nBlog | secondary | unknown | excerpt | interest","Standard | primary | 2026-06-01 | full text | no conflict\nBlog | secondary | unknown | excerpt | interest","Norm | primary | 2026-06-01 | full text | no conflict\nBlog | secondary | unknown | excerpt | interest","标准 | primary | 2026-06-01 | full text | no conflict\n博客 | secondary | unknown | excerpt | interest"),
    hint:copy("Ad | tür | tarih | kapsam | çıkar çatışması. primary, geçerli tarih, full text ve no conflict birer puan getirir.","Name | type | date | coverage | conflict. One point each for primary, a valid date, full text and no conflict.","Name | Typ | Datum | Umfang | Konflikt. Je ein Punkt für primary, gültiges Datum, full text und no conflict.","名称 | 类型 | 日期 | 范围 | 利益冲突。primary、有效日期、full text 和 no conflict 各得一分。")
  },
  "model-karsilastirma-rubrigi":{
    sample:copy("Doğruluk=5\nGizlilik=3\nSüre=2","Accuracy=5\nPrivacy=3\nLatency=2","Genauigkeit=5\nDatenschutz=3\nLatenz=2","准确性=5\n隐私=3\n延迟=2"),
    hint:copy("Her satıra ölçüt ve ağırlık girin. Örnek: Doğruluk=5. Aynı test verisiyle iki modeli puanlayın.","One criterion and weight per line, e.g. Accuracy=5. Score both models on identical test data.","Ein Kriterium mit Gewicht pro Zeile, z. B. Genauigkeit=5. Gleiche Testdaten verwenden.","每行输入一项指标和权重，如准确性=5。使用相同的测试数据。")
  }
};

export function reviewTask(slug:string, input:string, locale:Locale) {
  const t=(tr:string,en:string,de:string,zh:string)=>copy(tr,en,de,zh)[locale];
  const task=reviewTasks[slug];
  const lines=input.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if (!lines.length || lines.length>100) throw new Error(t("1–100 satır girin.","Enter 1–100 lines.","1–100 Zeilen eingeben.","请输入 1 至 100 行。"));
  const action=/gönder|yayınla|yayımla|sil\b|send|publish|delete|senden|veröffentlichen|löschen|发送|发布|删除/iu;
  const certainty=/kesin|her zaman|garanti|always|guarantee|certainly|immer|garantiert|必然|总是|保证/iu;
  const format=/json|csv|xml|tablo|biçim|format|schema|tabelle|table|格式|表格/iu;
  const source=/kaynak|kanıt|source|evidence|quelle|beleg|来源|证据|https?:\/\//iu;
  const onError=/hata|eksik|failure|error|missing|fehler|fehlend|错误|出错|缺失/iu;
  const rules=t("Anahtar sözcük taraması. Bulguları elle doğrulayın.","Keyword checks only. Review the findings manually.","Stichwortprüfung. Befunde manuell prüfen.","仅匹配关键词，请人工核对。");
  const results=(items:string[],note=rules)=>({
    output:items.map((row,i)=>(i+1)+". "+row).join("\n")+"\n\n"+note,
    metrics:[[t("Madde","Items","Einträge","条目"),items.length] as [string,number]],
  });
  const review=t("Kontrol et","Check","Prüfen","检查");
  const detected=t("İşaret var","Signal found","Hinweis gefunden","发现信号");
  const check=(pattern:RegExp,question:string)=> (pattern.test(input)?detected:review)+" · "+question;
  switch(slug) {
    case "prompt-risk-kaydi": {
      const signals=[
        [/kişisel|e-?posta|personal|e-?mail|persönlich|个人|邮箱/iu,t("Gizlilik · Kimlikleri maskele","Privacy · Mask identifiers","Datenschutz · Kennungen maskieren","隐私 · 遮蔽身份信息")],
        [action,t("Yetki · İşlemden önce onay iste","Permission · Ask before acting","Befugnis · Freigabe abwarten","权限 · 操作前请求批准")],
        [certainty,t("Kesinlik · Belirsizlik aralığını ekle","Certainty · State uncertainty","Gewissheit · Unsicherheit angeben","确定性 · 注明不确定性")],
      ] as const;
      const risks=signals.flatMap(([pattern,rule])=>pattern.test(input)?[rule]:[]);
      if(!onError.test(input)) risks.push(t("Hata · Veri eksikse durma kuralı ekle","Failure · Specify when missing data stops the task","Fehler · Stopp bei fehlenden Daten klären","错误 · 指定缺少数据时的停止条件"));
      return results(risks.length?risks:[t("Tanımlı risk işareti bulunamadı.","No configured risk signal.","Kein definiertes Warnsignal.","未检测到预设风险。")]);
    }
    case "prompt-varsayim-haritasi":
      return results([
        check(/kitle|müşteri|audience|client|zielgruppe|kunden|受众|客户/iu,t("Kim okuyacak?","Who will read it?","Wer liest das Ergebnis?","谁会阅读？")),
        check(source,t("Hangi kaynak esas alınacak?","Which source takes precedence?","Welche Quelle hat Vorrang?","哪个来源优先？")),
        check(format,t("Nasıl teslim edilecek?","What format is expected?","Welches Ausgabeformat?","输出格式是什么？")),
        check(onError,t("Veri eksikse ne olacak?","What if data is missing?","Was tun, wenn Daten fehlen?","缺少数据时怎么办？"))
      ]);
    case "prompt-cikti-sozlesmesi-testi":
      return results([
        check(format,t("Biçim","Format","Format","格式")),
        check(/required|field|zorunlu|alan|pflicht|feld|必填|字段/iu,t("Zorunlu alanlar","Required fields","Pflichtfelder","必填字段")),
        check(onError,t("Hata yanıtı","Error response","Fehlerausgabe","错误响应"))
      ],rules+" "+t("Geçerli ve eksik alanlı iki çıktıyı ayrıca deneyin.","Test a valid output and one missing a field.","Gültige Ausgabe und fehlendes Feld separat testen.","请分别测试完整输出和缺少字段的输出。"));
    case "ajan-gorev-ayristirici":
      return results(lines.map(line=>line+" → "+(action.test(line)?t("Onay bekle","Wait for approval","Freigabe abwarten","等待批准"):t("Sonucu gözden geçir","Inspect result","Ergebnis prüfen","核对结果"))));
    case "halusinasyon-risk-kontrol-listesi":
      return results(lines.map(line=>[line, /https?:\/\/\S+/i.test(line)?t("Bağlantıyı açıp doğrula","Check linked evidence","Beleg im Link prüfen","核对链接内容"):t("Kaynak adresi eksik","Source URL missing","Quelladresse fehlt","缺少来源链接"),
        /\d/.test(line)&&t("Tarihi ve birimi kontrol et","Check date and units","Datum und Einheit prüfen","核对日期和单位"),
        certainty.test(line)&&t("İstisnaları araştır","Look for exceptions","Ausnahmen prüfen","检查例外")].filter(Boolean).join(" · ")));
    case "rag-kaynak-kalite-puanlayici":
      return results(lines.map(line=>{
        const parts=line.split("|").map(s=>s.trim());
        if(parts.length!==5||parts.some(x=>!x))throw new Error(task.hint[locale]);
        const [name,kind,date,coverage,conflict]=parts;
        const dated=/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date);
        const score=[/^primary$/i.test(kind),dated,/^full text$/i.test(coverage),/^no conflict$/i.test(conflict)].filter(Boolean).length;
        return name+" · "+score+"/4 · "+parts.slice(1).join(" · ");
      }),t("Beyan edilen özellikler puanlanır. Tarih geçerliliği güncelliği veya doğruluğu kanıtlamaz.","Self-reported properties only. A valid date cannot establish freshness or truth.","Selbstauskunft. Ein gültiges Datum belegt weder Aktualität noch Wahrheit.","仅按输入属性打分。有效日期无法证明时效性或真实性。"));
    case "model-karsilastirma-rubrigi": {
      const pairs=lines.map(line=>{
        const [criterion,weight,extra]=line.split("=").map(x=>x.trim());
        if(!criterion||extra!==undefined||!/^\d{1,4}$/.test(weight)||!Number(weight))throw new Error(task.hint[locale]);
        return {criterion,weight:Number(weight)};
      });
      const sum=pairs.reduce((n,p)=>n+p.weight,0);
      return results(pairs.map(({criterion,weight})=>criterion+" · "+(weight/sum).toLocaleString(locale,{style:"percent",maximumFractionDigits:2})+" · A __/5 · B __/5"),
        t("Her puanı ağırlığıyla çarpıp sonuçları toplayın. Gizlilik gibi vazgeçilmez koşulları ayrıca değerlendirin.","Sum each rating times its weight. Check mandatory constraints such as privacy separately.","Werte mit den Gewichten multiplizieren und summieren. Pflichtkriterien separat prüfen.","将各评分乘以对应权重再相加。请单独检查隐私等强制条件。"));
    }
    default:throw new Error("Unknown review");
  }
}
