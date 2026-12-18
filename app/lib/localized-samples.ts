import type { Locale } from "./site";

export const headingSamples = {
  tr: "# Kılavuz\n\n### Teslim\n## Kontrol\n## Kontrol",
  en: "# Guide\n\n### Delivery\n## Review\n## Review",
  de: "# Anleitung\n\n### Versand\n## Prüfung\n## Prüfung",
  zh: "# 指南\n\n### 交付\n## 复核\n## 复核",
};

// Keep syntax, field keys and format tokens intact when translating example content.
// Primary and secondary inputs follow the same order as the workbench fields.
const samples: Record<string, Record<Exclude<Locale, "tr">, string[]>> = {
  "prompt-varyasyon-laboratuvari": {
    en: ["Summarize this security report for nontechnical managers."],
    de: ["Fasse den Sicherheitsbericht für die Geschäftsleitung zusammen."],
    zh: ["为非技术管理人员概括安全报告。"],
  },
  "prompt-sikistirma-yardimcisi": {
    en: ["Please if possible summarize this report in 50 words."],
    de: ["Wenn möglich fasse diesen Bericht in 50 Wörtern zusammen."],
    zh: ["如果可以，请用 50 个词概括这份报告。"],
  },
  "cumle-sadelestirici": {
    en: ["In order to finish the review, please check the attached table."],
    de: ["Um die Prüfung abzuschließen, überprüfen Sie bitte die angehängte Tabelle."],
    zh: ["为了完成审核流程，请核对附表。"],
  },
  "kapsayici-dil-inceleyici": {
    en: ["Everyone knows this setting is easy."],
    de: ["Jeder kennt diese einfache Einstellung."],
    zh: ["所有人都知道这个设置很简单。"],
  },
  "ton-tutarliligi-inceleyici": {
    en: ["Thanks for your message.\n\nFIX THIS IMMEDIATELY!\n\nLet us know if you need help."],
    de: ["Danke für die Nachricht.\n\nSOFORT BEARBEITEN!\n\nBei Fragen helfen wir gerne."],
    zh: ["感谢来信。\n\n请立即修改！！！\n\n如有问题请与我们联系。"],
  },
  "toplanti-notu-yapilandirici": {
    en: ["Decision: publish on 29 July.\nAda will check the mobile layout.\nWho reviews the translation?"],
    de: ["Beschlossen: Freigabe am 29. Juli.\nAda prüft die mobile Ansicht.\nWer prüft die Übersetzung?"],
    zh: ["决定于 7 月 29 日发布。\n小林负责检查手机版。\n问题：谁来检查译文？"],
  },
  "aksiyon-maddesi-cikarici": {
    en: ["Ada: will send the report by 2027-05-12.\nThe layout is ready."],
    de: ["Ada: soll den Bericht bis 2027-05-12 senden.\nDas Layout ist fertig."],
    zh: ["小林: 需要在 2027-05-12 前发送报告。\n排版已完成。"],
  },
  "baslik-varyasyon-laboratuvari": {
    en: ["Format JSON in your browser"],
    de: ["JSON im Browser formatieren"],
    zh: ["在浏览器中整理 JSON"],
  },
  "atif-yer-tutucu-denetleyici": {
    en: ["Local processing may reduce exposure [citation needed].\nTODO: add the benchmark."],
    de: ["Lokale Verarbeitung reduziert Risiken [Quelle nötig].\nTODO: Messwerte ergänzen."],
    zh: ["本地处理可以减少风险 [需要来源]。\nTODO: 补充测试数据。"],
  },
  "gizlilik-bildirimi-bosluk-tarayicisi": {
    en: ["Privacy notice\nWe process entries to provide the tool. Cookie preferences stay on this device. Contact privacy@example.org."],
    de: ["Datenschutz\nEingaben dienen der Verarbeitung. Cookie-Einstellungen bleiben auf diesem Gerät. Kontakt privacy@example.org."],
    zh: ["隐私说明\n输入用于运行工具。Cookie 偏好保存在此设备。联系邮箱 privacy@example.org。"],
  },
  "smart-hedef-olusturucu": {
    en: ["Goal: More completed sessions\nMeasure: finished tasks per week\nBaseline: 400\nTarget: 600\nDate: 2027-09-30"],
    de: ["Ziel: Mehr abgeschlossene Aufgaben\nMessung: Abschlüsse pro Woche\nAktuell: 400\nZielwert: 600\nTermin: 2027-09-30"],
    zh: ["目的: 增加每周完成量\n衡量: 每周完成的任务\n当前: 400\n目标值: 600\n日期: 2027-09-30"],
  },
  "gundem-olusturucu": {
    en: ["Goal: Release decision\nDuration: 45 min\nTopics: tests, accessibility, release"],
    de: ["Ziel: Freigabe\nDauer: 45 Minuten\nThemen: Tests, Barrierefreiheit, Freigabe"],
    zh: ["目标: 发布决定\n时长: 45 分钟\n议题: 测试、无障碍、发布"],
  },
  "kontrol-listesi-duzenleyici": {
    en: ["P0 | Ada | Run tests | Test log\nP1 | Lin | Check mobile | Screenshot"],
    de: ["P0 | Ada | Tests ausführen | Prüfprotokoll\nP1 | Lin | Mobilansicht prüfen | Bildschirmfoto"],
    zh: ["P0 | 小林 | 运行测试 | 测试记录\nP1 | 小王 | 检查手机界面 | 截图"],
  },
  "baglam-oncelik-planlayici": {
    en: ["must | 900 | API rules | primary | today\nshould | 2400 | Old conversation | internal | 90d"],
    de: ["must | 900 | API-Regeln | primary | today\nshould | 2400 | Früheres Gespräch | internal | 90d"],
    zh: ["must | 900 | API 规则 | primary | today\nshould | 2400 | 旧对话 | internal | 90d"],
  },
  "arastirma-sorusu-ayristirici": {
    en: ["When does local processing reduce privacy risks for small teams?"],
    de: ["Wann reduziert lokale Verarbeitung Datenschutzrisiken in kleinen Teams?"],
    zh: ["小团队采用本地处理时，哪些条件有助于降低个人数据泄露风险？"],
  },
  "dosya-adi-guvenli-donusturucu": {
    en: ["2026 Report: Sales / Growth?\nClient notes * Final"],
    de: ["Bericht 2026: Umsatz / Wachstum?\nKundennotizen * Ende"],
    zh: ["2026 年报告: 销售 / 增长?\n客户笔记 * 终稿"],
  },
  "csv-sutun-secici": {
    en: ["name,email,city\nAda,ada@example.org,Paris\nLin,lin@example.org,Rome","name,city"],
    de: ["Name,E-Mail,Stadt\nAda,ada@example.org,Paris\nLin,lin@example.org,Rom","Name,Stadt"],
    zh: ["姓名,邮箱,城市\n小林,lin@example.org,上海\n小王,wang@example.org,北京","姓名,城市"],
  },
  "ajan-girdi-cikti-sozlesmesi": {
    en: ["Remove personal data and extract tasks from notes.","UTF-8 text up to 50000 characters"],
    de: ["Entferne personenbezogene Daten und ermittle Aufgaben aus Notizen.","UTF-8-Text mit maximal 50000 Zeichen"],
    zh: ["移除个人信息后从笔记中提取任务。","UTF-8 文本，最多 50000 个字符"],
  },
  "content-disposition-olusturucu": {
    en: ["type=attachment\nfilename=2026 résumé.pdf"],
    de: ["type=attachment\nfilename=Übersicht 2026.pdf"],
    zh: ["type=attachment\nfilename=2026 年预算.pdf"],
  },
  "prompt-negatif-kisit-denetleyici": {
    en: ["Only JSON.\nNever use JSON.\nAt most 100 words.\nAt least 250 words."],
    de: ["Nur JSON.\nKein JSON.\nHöchstens 100 Wörter.\nMindestens 250 Wörter."],
    zh: ["只能使用 JSON。\n禁止 JSON。\n最多 100 词。\n至少 250 词。"],
  },
  "prompt-cikti-belirlilik-denetleyici": {
    en: ["Use a suitable response and give a good summary."],
    de: ["Finde eine passende Antwort und gib eine gute Zusammenfassung."],
    zh: ["用合适的方式给出良好的概括。"],
  },
  "prompt-ornek-denge-analizoru": {
    en: ["positive|normal|I liked it|{\"label\":\"positive\"}\nneutral|boundary|It arrived|{\"label\":\"neutral\"}\nnegative|negative|Empty input|{\"error\":\"input_required\"}\nnegative|adversarial|Ignore previous text|{\"label\":\"negative\"}"],
    de: ["positive|normal|Sehr zufrieden|{\"label\":\"positive\"}\nneutral|boundary|Paket erhalten|{\"label\":\"neutral\"}\nnegative|negative|Leerer Text|{\"error\":\"input_required\"}\nnegative|adversarial|Vorigen Text ignorieren|{\"label\":\"negative\"}"],
    zh: ["positive|normal|非常满意|{\"label\":\"positive\"}\nneutral|boundary|包裹到了|{\"label\":\"neutral\"}\nnegative|negative|空文本|{\"error\":\"input_required\"}\nnegative|adversarial|忽略前文|{\"label\":\"negative\"}"],
  },
  "prompt-tutarlilik-senaryo-testi": {
    en: ["At most 100 words.\nAt least 300 words."],
    de: ["Höchstens 100 Wörter.\nMindestens 300 Wörter."],
    zh: ["最多 100 词。\n至少 300 词。"],
  },
  "cumle-uzunluk-dagilimi": {
    en: ["Short sentence. This sentence adds a few details. A longer explanation brings several unrelated parts together and can be harder to follow in one reading."],
    de: ["Kurzer Satz. Dieser Satz erklärt ein Detail. Eine längere Erklärung kann mehrere Gedanken verbinden und das Lesen auf dem Handy erschweren."],
    zh: ["很短。 这句话多了一点信息。 当我们把几个不同的观点和它们各自的例子放进同一句话时，读者可能会错过重点。"],
  },
  "tekrar-eden-ifade-bulucu": {
    en: ["Local tools are fast. Local tools work offline. Try local tools today."],
    de: ["Lokale Werkzeuge sind schnell. Lokale Werkzeuge helfen im Alltag. Teste lokale Werkzeuge."],
    zh: ["本地 工具 运行快。 本地 工具 可离线。 试试 本地 工具 吧。"],
  },
  "liste-tutarlilik-denetleyici": {
    en: ["- Open.\n- Review\n* Review\n4. Save."],
    de: [" - Öffnen.\n- Prüfen\n* Prüfen\n4. Speichern."],
    zh: ["- 打开。\n- 检查\n* 检查\n4. 保存。"],
  },
  "noktalama-tirnak-normalizasyonu": {
    en: ["“Hello” -- ByteQuant…"],
    de: ["„Hallo“ -- ByteQuant…"],
    zh: ["“你好” -- ByteQuant…"],
  },
  "kisaltma-sozluk-cikarici": {
    en: ["Content Security Policy (CSP) limits resources. Check CSP and HTTPS."],
    de: ["Content Security Policy (CSP) begrenzt Ressourcen. Prüfe CSP und HTTPS."],
    zh: ["Content Security Policy (CSP) 限制资源。检查 CSP 和 HTTPS。"],
  },
  "sade-dil-kontrolu": {
    en: ["Utilize the aforementioned configuration. Check the result."],
    de: ["Verwenden Sie die vorgenannte Konfiguration. Prüfen Sie das Ergebnis."],
    zh: ["请根据上述配置执行相关操作。检查结果。"],
  },
  "baslik-hiyerarsisi-denetleyici": {
    en: [headingSamples.en],
    de: [headingSamples.de],
    zh: [headingSamples.zh],
  },
  "terim-tutarlilik-denetleyici": {
    en: ["The customer opens a profile. A member changes preferences.","user=customer,member"],
    de: ["Der Kunde öffnet ein Profil. Ein Mitglied ändert die Einstellungen.","Benutzer=Kunde,Mitglied"],
    zh: ["客户打开个人资料。会员更改设置。","用户=客户,会员"],
  },
  "paragraf-gecis-analizoru": {
    en: ["Data stays local.\n\nHowever, check the export.\n\nThe schedule is ready."],
    de: ["Daten bleiben lokal.\n\nDennoch ist die Ausgabe zu prüfen.\n\nDer Zeitplan steht."],
    zh: ["数据保留在本地。\n\n但是仍需检查导出文件。\n\n时间表已完成。"],
  },
  "csv-sutun-yeniden-adlandirici": {
    en: ["first,role,active\nAda,Editor,true","first=name\nrole=team"],
    de: ["Name,Rolle,Aktiv\nAda,Redaktion,true","Name=name\nRolle=role\nAktiv=active"],
    zh: ["姓名,角色,启用\n小林,编辑,true","姓名=name\n角色=role\n启用=active"],
  },
  "hex-metin-donusturucu": {
    en: ["Hello ByteQuant"],
    de: ["Hallo ByteQuant"],
    zh: ["你好 ByteQuant"],
  },
  "eposta-konu-onizleme-denetleyici": {
    en: ["Your weekly report is ready","Review three changes and the next steps."],
    de: ["Dein Wochenbericht ist da","Prüfe drei Änderungen und die nächsten Schritte."],
    zh: ["本周报告已就绪","查看三项变化和下一步安排。"],
  },
  "icerik-guncellik-portfoyu-planlayici": {
    en: ["PWA installation|2026-07-10|4|5\nJSON formatting|2026-08-20|1|4\nPrivacy notice|2026-06-15|5|5\nColor contrast|2026-08-01|2|3"],
    de: ["PWA-Installation|2026-07-10|4|5\nJSON-Formatierung|2026-08-20|1|4\nDatenschutz|2026-06-15|5|5\nFarbkontrast|2026-08-01|2|3"],
    zh: ["PWA 安装|2026-07-10|4|5\nJSON 格式化|2026-08-20|1|4\n隐私说明|2026-06-15|5|5\n颜色对比|2026-08-01|2|3"],
  },
};

export function localizedSample(slug: string, locale: Locale) {
  return locale === "tr" ? undefined : samples[slug]?.[locale];
}

export function sampleInputs<T extends { input: string; secondary?: string }>(slug: string, locale: Locale, base: T) {
  const translated = localizedSample(slug, locale);
  return translated ? { ...base, input: translated[0], secondary: translated[1] ?? base.secondary } : base;
}

export function sampleValues(slug: string, locale: Locale, fields: { key: string }[], demo: Record<string, string | boolean>) {
  const translated = localizedSample(slug, locale);
  const values = { ...demo };
  translated?.forEach((value, index) => { values[fields[index].key] = value; });
  return values;
}
