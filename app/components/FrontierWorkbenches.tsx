"use client";

import { headingSamples, sampleInputs } from "../lib/localized-samples";
import { parseCsv as parseCsvRecords } from "../lib/csv-conversion";
import { renameCsvColumns } from "../lib/csv-table-operations";

import { checkRequirements } from "../lib/requirement-check";
import { inspectAtxHeadings } from "../lib/heading-outline";
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { Locale } from "../lib/site";
import { getTool } from "../lib/tools";
import { frontierToolSlugs } from "../lib/frontier-tools";
import { StructuredToolOutput } from "./StructuredToolOutput";
import { ToolNotice } from "./ToolNotice";

type Result = { output: string; metrics?: Array<[string, string | number]>; warning?: string };
type Demo = { input: string; secondary?: string; mode?: string };
type Localized = Record<Locale, string>;

const lines = (value: string) => value.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean);
const words = (value: string) => value.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const pairs = (value: string) => Object.fromEntries(lines(value).map((line) => { const i = line.indexOf("="); if (i < 1) throw new Error(`Expected key=value: ${line}`); return [line.slice(0, i).trim(), line.slice(i + 1).trim()]; }));
const num = (value: string | undefined, name: string, min = -Infinity) => { const parsed = Number(value); if (!Number.isFinite(parsed) || parsed < min) throw new Error(`${name} must be a number${Number.isFinite(min) ? ` ≥ ${min}` : ""}.`); return parsed; };
const table = (rows: Array<Array<string | number>>) => {
  if (!rows.length) return "";
  const render = (row: Array<string | number>) => `| ${row.map((cell) => String(cell).replace(/\|/g, "\\|")).join(" | ")} |`;
  return [render(rows[0]), render(rows[0].map(() => "---")), ...rows.slice(1).map(render)].join("\n");
};
const format = (value: number, digits = 2) => new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(value);

const localized = (tr: string, en: string, de: string, zh: string): Localized => ({ tr, en, de, zh });
const reviewBoundary = localized(
  "Bu sonuç yerel bir ön kontroldür. Gerçek bağlamda doğrulayın; araç harici veya hukuki bir garanti vermez.",
  "This is a local pre-check. Verify the result in its real context; the tool does not provide an external or legal guarantee.",
  "Dies ist eine lokale Vorprüfung. Prüfen Sie das Ergebnis im realen Kontext; das Werkzeug gibt keine externe oder rechtliche Garantie.",
  "这是本地预检查。请结合真实场景核验结果；本工具不提供外部或法律保证。",
);

const generatedTerms: Record<string, Localized> = {
  inconsistent: localized("Tutarsız", "Inconsistent", "Uneinheitlich", "不一致"),
  "heavy expression": localized("Ağır ifade", "heavy expression", "Umständliche Formulierung", "冗长表达"),
  "1–8 words": localized("1–8 sözcük", "1–8 words", "1–8 Wörter", "1–8 词"),
  "consider a shorter, direct alternative": localized("Daha kısa ve açık bir ifade deneyin", "consider a shorter, direct alternative", "Versuche eine kürzere, direkte Formulierung", "尝试更简短直接的说法"),
  number: localized("sayı", "number", "Zahl", "数字"),
  type: localized("Tür", "Type", "Typ", "类型"), name: localized("Ad", "Name", "Name", "名称"), rules: localized("Kural", "Rules", "Regeln", "规则"), conflicts: localized("Çakışma", "Conflicts", "Konflikte", "冲突"),
  variables: localized("Değişken", "Variables", "Variablen", "变量"), issues: localized("Sorun", "Issues", "Probleme", "问题"), examples: localized("Örnek", "Examples", "Beispiele", "示例"), classes: localized("Sınıf", "Classes", "Klassen", "类别"), duplicates: localized("Tekrar", "Duplicates", "Duplikate", "重复项"),
  anchors: localized("Çıktı ölçütü", "Output anchors", "Ausgabeanker", "输出约束"), "vague terms": localized("Belirsiz ifade", "Vague terms", "Unklare Begriffe", "模糊措辞"), acronyms: localized("Kısaltma", "Acronyms", "Abkürzungen", "缩写"), undefined: localized("Tanımsız", "Undefined", "Nicht definiert", "未定义"),
  missing: localized("Eksik", "Missing", "Fehlend", "缺失"), unexpected: localized("Beklenmeyen", "Unexpected", "Unerwartet", "意外项"), steps: localized("Adım", "Steps", "Schritte", "步骤"), cycles: localized("Döngü", "Cycles", "Zyklen", "循环"), score: localized("Puan", "Score", "Punktzahl", "得分"), weight: localized("Ağırlık", "Weight", "Gewicht", "权重"),
  sentences: localized("Cümle", "Sentences", "Sätze", "句子"), long: localized("Uzun cümle", "Long sentences", "Lange Sätze", "长句"), jargon: localized("Ağır ifade", "Jargon", "Fachsprache", "术语"), words: localized("Sözcük", "Words", "Wörter", "词语"), repeats: localized("Tekrarlanan ifade", "Repeated phrases", "Wiederholungen", "重复短语"), "average words": localized("Ortalama sözcük", "Average words", "Wörter im Mittel", "平均词数"), paragraphs: localized("Paragraf", "Paragraphs", "Absätze", "段落"), "explicit transitions": localized("Açık geçiş", "Explicit transitions", "Explizite Übergänge", "明确过渡"), "review gaps": localized("Geçiş inceleme açığı", "Transition review gaps", "Übergangsprüflücken", "过渡复核缺口"),
  items: localized("Öğe", "Items", "Elemente", "项目"), styles: localized("Stil", "Styles", "Stile", "样式"), headings: localized("Başlık", "Headings", "Überschriften", "标题"), findings: localized("Bulgu", "Findings", "Befunde", "发现"), records: localized("Kayıt", "Records", "Datensätze", "记录"), errors: localized("Hata", "Errors", "Fehler", "错误"), error: localized("Hata", "Error", "Fehler", "错误"), result: localized("Sonuç", "Result", "Ergebnis", "结果"), blank: localized("Boş", "Blank", "Leer", "空白"), ignored: localized("Yok sayıldı", "Ignored", "Ignoriert", "已忽略"),
  columns: localized("Sütun", "Columns", "Spalten", "列"), renamed: localized("Yeniden adlandırılan", "Renamed", "Umbenannt", "已重命名"), rows: localized("Satır", "Rows", "Zeilen", "行"), parameters: localized("Parametre", "Parameters", "Parameter", "参数"), occurrences: localized("Kullanım", "Occurrences", "Vorkommen", "出现次数"), segments: localized("Segment", "Segments", "Segmente", "路径段"), flagged: localized("İşaretlenen", "Flagged", "Markiert", "已标记"),
  ranges: localized("Dil aralığı", "Language ranges", "Sprachbereiche", "语言范围"), excluded: localized("Hariç tutulan", "Excluded", "Ausgeschlossen", "已排除"), candidates: localized("Aday", "Candidates", "Kandidaten", "候选项"), strong: localized("Güçlü eşleşme", "Strong matches", "Starke Treffer", "强匹配"), keys: localized("Anahtar", "Keys", "Schlüssel", "键"), returned: localized("Dönen öğe", "Returned", "Zurückgegeben", "返回项"),
  operations: localized("İşlem", "Operations", "Operationen", "操作"), fragments: localized("Parça", "Fragments", "Fragmente", "片段"), links: localized("Bağlantı", "Links", "Verknüpfungen", "链接"), "without rel": localized("rel eksik", "Without rel", "Ohne rel", "缺少 rel"), characters: localized("Karakter", "Characters", "Zeichen", "字符"), bytes: localized("Bayt", "Bytes", "Bytezahl", "字节"), fields: localized("Alan", "Fields", "Felder", "字段"), values: localized("Değer", "Values", "Werte", "值"), digits: localized("Basamak", "Digits", "Stellen", "位数"), "input characters": localized("Girdi karakteri", "Input characters", "Eingabezeichen", "输入字符"), "output characters": localized("Çıktı karakteri", "Output characters", "Ausgabezeichen", "输出字符"), "changed characters": localized("Değişen karakter", "Changed characters", "Geänderte Zeichen", "变更字符"), "output length": localized("Çıktı uzunluğu", "Output length", "Ausgabelänge", "输出长度"),
  risks: localized("Risk", "Risks", "Risiken", "风险"), review: localized("İncelenecek", "Review", "Prüfen", "待复核"), positive: localized("Olumlu sinyal", "Positive signals", "Positive Signale", "正向信号"), signals: localized("Sinyal", "Signals", "Signale", "信号"), label: localized("Etiket", "Label", "Kennzeichnung", "标签"), events: localized("Olay", "Events", "Ereignisse", "事件"), "elapsed hours": localized("Geçen saat", "Elapsed hours", "Vergangene Stunden", "经过小时"), cookies: localized("Çerez", "Cookies", "Cookie-Einträge", "Cookie"), sources: localized("Kaynak", "Sources", "Quellen", "源"), match: localized("Eşleşme", "Match", "Treffer", "匹配"),
  domains: localized("Alan adı", "Domains", "Domainnamen", "域名"), claims: localized("Claim", "Claims", "Ansprüche", "声明"), blocks: localized("Blok", "Blocks", "Blöcke", "块"), length: localized("Uzunluk", "Length", "Länge", "长度"), options: localized("Seçenek", "Options", "Optionen", "选项"), lowest: localized("En düşük", "Lowest", "Niedrigster Wert", "最低"), "path segments": localized("Yol segmenti", "Path segments", "Pfadsegmente", "路径段"), "result type": localized("Sonuç türü", "Result type", "Ergebnistyp", "结果类型"), "root keys": localized("Kök anahtar", "Root keys", "Wurzelschlüssel", "根键"), "root type": localized("Kök türü", "Root type", "Wurzeltyp", "根类型"), "source base": localized("Kaynak taban", "Source base", "Ausgangsbasis", "源进制"), "target base": localized("Hedef taban", "Target base", "Zielbasis", "目标进制"),
  annual: localized("Yıllık", "Annual", "Jährlich", "年"), hourly: localized("Saatlik", "Hourly", "Stündlich", "小时"), current: localized("Mevcut", "Current", "Aktuell", "当前"), "monthly burn": localized("Aylık net tüketim", "Monthly burn", "Monatlicher Nettoverbrauch", "月度净消耗"), "runway months": localized("Kalan ay", "Runway months", "Reichweite in Monaten", "可持续月数"), "reorder point": localized("Yeniden sipariş noktası", "Reorder point", "Bestellpunkt", "再订购点"), sample: localized("Örneklem", "Sample", "Stichprobe", "样本"), confidence: localized("Güven", "Confidence", "Konfidenz", "置信度"), lower: localized("Alt sınır", "Lower", "Untergrenze", "下限"), upper: localized("Üst sınır", "Upper", "Obergrenze", "上限"), participants: localized("Katılımcı", "Participants", "Teilnehmende", "参与者"), total: localized("Toplam", "Total", "Gesamt", "总计"),
  periods: localized("Dönem", "Periods", "Zeiträume", "时段"), shortages: localized("Eksik kapasite", "Shortages", "Unterdeckungen", "缺口"), pages: localized("Sayfa", "Pages", "Seiten", "页"), tasks: localized("Görev", "Tasks", "Aufgaben", "任务"), unassigned: localized("Atanmamış", "Unassigned", "Nicht zugewiesen", "未分配"), ends: localized("Bitiş", "Ends", "Endzeit", "结束时间"), "focus sessions": localized("Odak oturumu", "Focus sessions", "Fokussitzungen", "专注时段"), chunks: localized("Parça", "Chunks", "Datenblöcke", "分块"), repeated: localized("Tekrarlanan token", "Repeated tokens", "Wiederholte Tokens", "重复 token"), required: localized("Zorunlu alan", "Required fields", "Pflichtfelder", "必填字段"), "strong candidates": localized("Güçlü aday", "Strong candidates", "Starke Kandidaten", "强候选"), "original total": localized("İlk toplam", "Original total", "Ursprüngliche Summe", "原始合计"),
  "exact groups": localized("Kesin tekrar grubu", "Exact duplicate groups", "Exakte Duplikatgruppen", "精确重复组"), "fuzzy pairs": localized("Benzer başlık çifti", "Similar-title pairs", "Ähnliche Titelpaare", "相似标题对"), "high review": localized("Yüksek öncelik", "High priority", "Hohe Priorität", "高优先级"), "variant uses": localized("Varyant kullanımı", "Variant uses", "Variantenverwendungen", "变体使用次数"),
  "first-party": localized("Birinci taraf", "First-party", "Erstanbieter", "第一方"), "third-party": localized("Üçüncü taraf", "Third-party", "Drittanbieter", "第三方"), "baseline review": localized("Temel inceleme", "Baseline review", "Basisprüfung", "基础复核"), "medium review": localized("Orta öncelik", "Medium priority", "Mittlere Priorität", "中优先级"), "covered": localized("Karşılandı", "Covered", "Abgedeckt", "已覆盖"), shortage: localized("Eksik", "Shortage", "Unterdeckung", "缺口"), surplus: localized("Fazla", "Surplus", "Überschuss", "富余"),
  time: localized("Saat", "Time", "Zeit", "时间"), available: localized("Mevcut", "Available", "Verfügbar", "可用"), net: localized("Fark", "Net", "Differenz", "差值"), status: localized("Durum", "Status", "Status", "状态"), preferred: localized("Tercih edilen", "Preferred", "Bevorzugt", "首选"), variant: localized("Varyant", "Variant", "Variante", "变体"), uses: localized("Kullanım", "Uses", "Verwendungen", "使用次数"),
  row: localized("Satır", "Row", "Zeile", "行"), title: localized("Başlık", "Title", "Titel", "标题"), year: localized("Yıl", "Year", "Jahr", "年份"), purpose: localized("Amaç", "Purpose", "Zweck", "目的"), party: localized("Taraf", "Party", "Partei", "类别"), priority: localized("Öncelik", "Priority", "Priorität", "优先级"), domain: localized("Alan adı", "Domain", "Domain", "域名"), duration: localized("Süre", "Duration", "Dauer", "期限"),
  line: localized("Satır", "Line", "Zeile", "行"), candidate: localized("Aday", "Candidate", "Kandidat", "候选项"), assessment: localized("Değerlendirme", "Assessment", "Bewertung", "评估"), count: localized("Sayı", "Count", "Anzahl", "数量"), character: localized("Karakter konumu", "Character position", "Zeichenposition", "字符位置"), action: localized("Önerilen işlem", "Suggested action", "Empfohlene Aktion", "建议操作"),
  yes: localized("Evet", "Yes", "Ja", "是"), no: localized("Hayır", "No", "Nein", "否"), absent: localized("Yok", "Absent", "Nicht vorhanden", "不存在"), valid: localized("Geçerli", "Valid", "Gültig", "有效"), invalid: localized("Geçersiz", "Invalid", "Ungültig", "无效"), unique: localized("Benzersiz", "Unique", "Eindeutig", "唯一"), duplicate: localized("Tekrar", "Duplicate", "Duplikat", "重复"), complete: localized("Tam", "Complete", "Vollständig", "完整"), incomplete: localized("Eksik", "Incomplete", "Unvollständig", "不完整"),
  "valid syntax": localized("Geçerli söz dizimi", "Valid syntax", "Gültige Syntax", "语法有效"), "invalid syntax": localized("Geçersiz söz dizimi", "Invalid syntax", "Ungültige Syntax", "语法无效"), "conflicting decisions": localized("Çelişkili kararlar", "Conflicting decisions", "Widersprüchliche Entscheidungen", "冲突决策"), "unchanged from source": localized("Kaynakla aynı kalmış", "Unchanged from source", "Unverändert aus Quelle", "与源内容相同"), "review possible typo": localized("Olası yazım hatasını inceleyin", "Review possible typo", "Möglichen Tippfehler prüfen", "检查可能的拼写错误"), "exact trusted name": localized("Güvenilen adla aynı", "Exact trusted name", "Exakter vertrauenswürdiger Name", "与可信名称完全一致"),
  start: localized("Başlangıç", "Start", "Start", "开始"), end: localized("Bitiş", "End", "Ende", "结束"), session: localized("Oturum", "Session", "Sitzung", "会话"), focus: localized("Odak", "Focus", "Fokus", "专注"), task: localized("Görev", "Task", "Aufgabe", "任务"), transition: localized("Geçiş", "Transition", "Übergang", "过渡"), owner: localized("Sorumlu", "Owner", "Verantwortlich", "负责人"), decision: localized("Karar", "Decision", "Entscheidung", "决策"), reason: localized("Gerekçe", "Reason", "Begründung", "理由"), reviewer: localized("İnceleyen", "Reviewer", "Prüfperson", "审查者"),
  record: localized("Kayıt", "Record", "Datensatz", "记录"), field: localized("Alan", "Field", "Feld", "字段"), alternative: localized("Alternatif", "Alternative", "Alternative", "替代方案"), necessary: localized("Gerekli", "Necessary", "Erforderlich", "是否必要"), retention: localized("Saklama", "Retention", "Aufbewahrung", "保留期"), risk: localized("Risk", "Risk", "Risiko", "风险"), likelihood: localized("Olasılık", "Likelihood", "Wahrscheinlichkeit", "可能性"), impact: localized("Etki", "Impact", "Auswirkung", "影响"), band: localized("Seviye", "Band", "Stufe", "等级"), control: localized("Kontrol", "Control", "Kontrolle", "控制措施"), residual: localized("Kalan risk", "Residual risk", "Restrisiko", "剩余风险"),
  high: localized("Yüksek", "High", "Hoch", "高"), medium: localized("Orta", "Medium", "Mittel", "中"), low: localized("Düşük", "Low", "Niedrig", "低"), include: localized("Dahil et", "Include", "Einschließen", "纳入"), exclude: localized("Hariç tut", "Exclude", "Ausschließen", "排除"), unknown: localized("Bilinmiyor", "Unknown", "Unbekannt", "未知"), none: localized("Yok", "None", "Keine", "无"),
  original: localized("İlk değer", "Original", "Ursprung", "原始值"), "normalised %": localized("Dengelenmiş %", "Normalised %", "Normalisiert %", "归一化 %"), option: localized("Seçenek", "Option", "Option", "选项"), price: localized("Fiyat", "Price", "Preis", "价格"), quantity: localized("Miktar", "Quantity", "Menge", "数量"), "unit price": localized("Birim fiyat", "Unit price", "Stückpreis", "单位价格"), basis: localized("Birim", "Basis", "Basis", "基准"), participant: localized("Katılımcı", "Participant", "Teilnehmende Person", "参与者"), "hourly rate": localized("Saatlik ücret", "Hourly rate", "Stundensatz", "小时费率"), hours: localized("Saat", "Hours", "Stunden", "小时"), "estimated cost": localized("Tahmini maliyet", "Estimated cost", "Geschätzte Kosten", "预计成本"),
  event: localized("Olay", "Event", "Ereignis", "事件"), "utc time": localized("UTC zamanı", "UTC time", "UTC-Zeit", "UTC 时间"), "hours since detection": localized("Tespitten sonra geçen saat", "Hours since detection", "Stunden seit Erkennung", "发现后小时数"), signal: localized("Sinyal", "Signal", "Signal", "信号"), answer: localized("Yanıt", "Answer", "Antwort", "回答"),
  acronym: localized("Kısaltma", "Acronym", "Abkürzung", "缩写"), "first definition": localized("İlk tanım", "First definition", "Erste Definition", "首次定义"), phrase: localized("İfade", "Phrase", "Ausdruck", "短语"), bucket: localized("Uzunluk aralığı", "Length bucket", "Längenbereich", "长度区间"), paragraph: localized("Paragraf", "Paragraph", "Absatz", "段落"), "opening transition": localized("Başlangıç geçişi", "Opening transition", "Einleitender Übergang", "开头过渡"), preview: localized("Önizleme", "Preview", "Vorschau", "预览"),
  parameter: localized("Parametre", "Parameter", "Parameter", "参数"), comparison: localized("Karşılaştırma", "Comparison", "Vergleich", "比较"), target: localized("Hedef", "Target", "Ziel", "目标"), rel: localized("İlişki", "Relationship", "Beziehung", "关系"), "decoded bytes": localized("Çözülen bayt", "Decoded bytes", "Dekodierte Bytes", "解码字节"), body: localized("Gövde", "Body", "Inhalt", "主体"), finding: localized("Bulgu", "Finding", "Befund", "发现"), "redacted match": localized("Maskelenmiş eşleşme", "Redacted match", "Maskierter Treffer", "脱敏匹配"),
  raw: localized("Ham", "Raw", "Roh", "原始"), decoded: localized("Çözülmüş", "Decoded", "Dekodiert", "已解码"), range: localized("Dil aralığı", "Range", "Bereich", "范围"), specificity: localized("Özgüllük", "Specificity", "Spezifität", "精确度"), set: localized("Küme durumu", "Set status", "Mengenstatus", "集合状态"), "safe link": localized("Güvenli bağlantı", "Safe link", "Sicherer Link", "安全链接"), "normalized doi": localized("Normalleştirilmiş DOI", "Normalised DOI", "Normalisierte DOI", "规范化 DOI"), syntax: localized("Söz dizimi", "Syntax", "Syntax", "语法"),
  "strong match": localized("Güçlü eşleşme", "Strong match", "Starker Treffer", "强匹配"), "weak match only": localized("Yalnızca zayıf eşleşme", "Weak match only", "Nur schwacher Treffer", "仅弱匹配"), "no match": localized("Eşleşme yok", "No match", "Kein Treffer", "无匹配"), "no listed signal": localized("Listelenen sinyal yok", "No listed signal", "Kein aufgeführtes Signal", "无已列信号"), "punycode label": localized("Punycode etiketi", "Punycode label", "Punycode-Label", "Punycode 标签"), "possible double encoding": localized("Olası çift kodlama", "Possible double encoding", "Mögliche Doppelkodierung", "可能的双重编码"),
  "numeric conflict": localized("Sayısal çakışma", "Numeric conflict", "Numerischer Konflikt", "数值冲突"), "rules reviewed": localized("İncelenen kural", "Rules reviewed", "Geprüfte Regeln", "已检查规则"), "ambiguous terms": localized("Belirsiz ifadeler", "Ambiguous terms", "Mehrdeutige Begriffe", "模糊措辞"), "output-contract anchors": localized("Çıktı sözleşmesi ölçütleri", "Output-contract anchors", "Ausgabevertrags-Anker", "输出契约约束"), recommendation: localized("Öneri", "Recommendation", "Empfehlung", "建议"),
  "length range": localized("Uzunluk aralığı", "Length range", "Längenbereich", "长度范围"), "missing from translation": localized("Çeviride eksik", "Missing from translation", "In Übersetzung fehlend", "译文中缺少"), "unexpected in translation": localized("Çeviride beklenmeyen", "Unexpected in translation", "Unerwartet in Übersetzung", "译文中意外出现"), "source tokens": localized("Kaynak belirteçleri", "Source tokens", "Quell-Tokens", "源标记"), "translation tokens": localized("Çeviri belirteçleri", "Translation tokens", "Übersetzungs-Tokens", "译文标记"),
  "execution order": localized("Çalıştırma sırası", "Execution order", "Ausführungsreihenfolge", "执行顺序"), "missing dependencies": localized("Eksik bağımlılıklar", "Missing dependencies", "Fehlende Abhängigkeiten", "缺少依赖"), "weighted score": localized("Ağırlıklı puan", "Weighted score", "Gewichtete Punktzahl", "加权得分"), "weight total": localized("Toplam ağırlık", "Weight total", "Gesamtgewicht", "权重合计"), "average sentence": localized("Ortalama cümle", "Average sentence", "Durchschnittlicher Satz", "平均句长"), "longest sentence": localized("En uzun cümle", "Longest sentence", "Längster Satz", "最长句子"),
  "duplicate items": localized("Yinelenen öğeler", "Duplicate items", "Doppelte Elemente", "重复项"), "end-punctuation styles": localized("Bitiş noktalaması stili", "End-punctuation styles", "Schlusszeichensstile", "结尾标点样式"), "type conflicts": localized("Tür çakışmaları", "Type conflicts", "Typkonflikte", "类型冲突"), outcome: localized("Sonuç", "Outcome", "Ergebnis", "结论"), "suggested label": localized("Önerilen etiket", "Suggested label", "Empfohlenes Label", "建议标签"),
  "elapsed at last recorded event": localized("Son kayıtlı olaya kadar geçen süre", "Elapsed at last recorded event", "Zeit bis zum letzten Ereignis", "距最后记录事件"), "selected source list": localized("Seçilen kaynak listesi", "Selected source list", "Gewählte Quellenliste", "选定源列表"), "approximate match": localized("Yaklaşık eşleşme", "Approximate match", "Ungefähre Übereinstimmung", "近似匹配"), "risky wildcard": localized("Riskli joker karakter", "Risky wildcard", "Riskantes Platzhalterzeichen", "高风险通配符"), expected: localized("Beklenen", "Expected", "Erwartet", "预期"), actual: localized("Gerçek", "Actual", "Tatsächlich", "实际"), "generated attribute": localized("Üretilen öznitelik", "Generated attribute", "Erzeugtes Attribut", "生成属性"),
  comment: localized("Açıklama", "Comment", "Kommentar", "备注"), "encoded bytes": localized("Kodlanmış bayt", "Encoded bytes", "Kodierte Bytes", "编码字节"), fingerprint: localized("Parmak izi", "Fingerprint", "Fingerabdruck", "指纹"), monthly: localized("Aylık", "Monthly", "Monatlich", "每月"), weekly: localized("Haftalık", "Weekly", "Wöchentlich", "每周"), assumptions: localized("Varsayımlar", "Assumptions", "Annahmen", "假设"),
  "usable cash after buffer": localized("Tampon sonrası kullanılabilir nakit", "Usable cash after buffer", "Verfügbares Geld nach Puffer", "扣除缓冲后的可用现金"), "net monthly burn": localized("Aylık net tüketim", "Net monthly burn", "Monatlicher Nettoverbrauch", "月度净消耗"), runway: localized("Nakit ömrü", "Runway", "Finanzielle Reichweite", "现金可持续期"), "current stock": localized("Mevcut stok", "Current stock", "Aktueller Bestand", "当前库存"), "action under these assumptions": localized("Bu varsayımlara göre işlem", "Action under these assumptions", "Aktion unter diesen Annahmen", "基于这些假设的操作"),
  "estimated sample": localized("Tahmini örneklem", "Estimated sample", "Geschätzte Stichprobe", "估计样本量"), formula: localized("Formül", "Formula", "Formel", "公式"), margin: localized("Hata payı", "Margin", "Fehlerspanne", "误差范围"), "standard error": localized("Standart hata", "Standard error", "Standardfehler", "标准误差"), "total estimated labour cost": localized("Tahmini toplam iş gücü maliyeti", "Total estimated labour cost", "Geschätzte Gesamtarbeitskosten", "预计总人工成本"),
  "effective step": localized("Etkin adım", "Effective step", "Effektive Schrittweite", "有效步长"), "repeated overlap": localized("Yinelenen örtüşme", "Repeated overlap", "Wiederholte Überlappung", "重复重叠"), "estimated embedded tokens including metadata": localized("Meta veri dahil tahmini gömülen token", "Estimated embedded tokens including metadata", "Geschätzte eingebettete Tokens inkl. Metadaten", "含元数据的预计嵌入 token"), "expansion vs source": localized("Kaynağa göre genişleme", "Expansion vs source", "Erweiterung gegenüber Quelle", "相对源内容的扩张"),
  "none found": localized("bulunamadı", "none found", "keine gefunden", "未发现"), true: localized("evet", "true", "ja", "是"), false: localized("hayır", "false", "nein", "否"),
  "case type": localized("Senaryo türü", "Case type", "Szenariotyp", "场景类型"), "scenario types": localized("Senaryo türü", "Scenario types", "Szenariotypen", "场景类型"), "output shapes": localized("Çıktı biçimi", "Output shapes", "Ausgabeformen", "输出结构"), normal: localized("Normal", "Normal", "Normal", "常规"), boundary: localized("Sınır", "Boundary", "Grenzfall", "边界"), negative: localized("Olumsuz", "Negative", "Negativ", "负向"), adversarial: localized("Saldırgan", "Adversarial", "Angriff", "对抗"),
};

function translateGeneratedToken(value: string, locale: Locale) {
  const pause = value.trim().match(/^(\d+)m break(?: after)?$/);
  if (pause) return pause[1]+localized(" dk mola","m break"," Min. Pause"," 分钟休息")[locale];
  if (value.trim()==="not found") return localized("bulunamadı","not found","nicht gefunden","未找到")[locale];
  return generatedTerms[value.trim().toLocaleLowerCase("en-US")]?.[locale] ?? value;
}

function splitTableRow(line: string) {
  const value = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells: string[] = [];
  let cell = "";
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === "\\" && value[index + 1] === "|") { cell += "|"; index += 1; }
    else if (value[index] === "|") { cells.push(cell.trim()); cell = ""; }
    else cell += value[index];
  }
  cells.push(cell.trim());
  return cells;
}

function localizeGeneratedOutput(output: string, locale: Locale) {
  const phraseReplacements: Array<[RegExp, Localized]> = [
    [/^✓ No built-in heavy-language signal found\.$/, localized("✓ Listede yer alan ağır ifadeler bulunmadı.", "✓ No built-in heavy-language signal found.", "✓ Keine der hinterlegten umständlichen Formulierungen gefunden.", "✓ 未发现预设的冗长表达。")],
    [/^Class ratio: ([\d.]+)×$/, localized("Sınıf oranı: $1×", "Class ratio: $1×", "Klassenverhältnis: $1×", "类别比：$1×")],
    [/^Duplicate input\/output pairs: (\d+)$/, localized("Yinelenen girdi/çıktı çiftleri: $1", "Duplicate input/output pairs: $1", "Doppelte Eingabe-/Ausgabepaare: $1", "重复输入/输出对：$1")],
    [/^Expected-output shapes: (\d+)$/, localized("Beklenen çıktı biçimleri: $1", "Expected-output shapes: $1", "Erwartete Ausgabeformen: $1", "预期输出结构：$1")],
    [/^Missing scenario types: (.+)$/, localized("Eksik senaryo türleri: $1", "Missing scenario types: $1", "Fehlende Szenariotypen: $1", "缺少的场景类型：$1")],
    [/^Exact-key duplicate groups:/, localized("Kesin anahtar tekrar grupları:", "Exact-key duplicate groups:", "Exakte Schlüssel-Duplikatgruppen:", "精确键重复组：")],
    [/^Fuzzy title candidates:/, localized("Benzer başlık adayları:", "Similar-title candidates:", "Ähnliche Titelkandidaten:", "相似标题候选：")],
    [/^✓ Tool-call shape satisfies the declared local contract\.$/, localized("✓ Araç çağrısı bildirilen yerel sözleşmeyi karşılıyor.", "✓ Tool-call shape satisfies the declared local contract.", "✓ Der Tool-Call erfüllt den angegebenen lokalen Vertrag.", "✓ 工具调用结构符合声明的本地契约。")],
    [/^✓ No disallowed terminology variant found\.$/, localized("✓ Yasaklanan terim varyantı bulunamadı.", "✓ No disallowed terminology variant found.", "✓ Keine unerlaubte Begriffsvariante gefunden.", "✓ 未发现禁用术语变体。")],
    [/^No named operation found\. Anonymous operations are harder to observe and audit\.$/, localized("Adlandırılmış işlem bulunamadı. Adsız işlemleri izlemek ve denetlemek daha zordur.", "No named operation found. Anonymous operations are harder to observe and audit.", "Keine benannte Operation gefunden. Anonyme Operationen sind schwerer zu beobachten und zu prüfen.", "未发现命名操作；匿名操作更难观测与审计。")],
    [/^✓ Example satisfies the declared variable contract\.$/, localized("✓ Örnek, tanımlanan değişken sözleşmesini karşılıyor.", "✓ Example satisfies the declared variable contract.", "✓ Das Beispiel erfüllt den definierten Variablenvertrag.", "✓ 示例符合声明的变量契约。")],
    [/^⚠ Normalise list style before publication\.$/, localized("⚠ Yayımlamadan önce liste stilini tutarlı hale getirin.", "⚠ Normalise list style before publication.", "⚠ Vereinheitlichen Sie den Listenstil vor der Veröffentlichung.", "⚠ 发布前请统一列表样式。")],
    [/^SQL was inspected as text and never executed\.$/, localized("SQL yalnızca metin olarak incelendi; hiçbir zaman çalıştırılmadı.", "SQL was inspected as text and never executed.", "SQL wurde nur als Text geprüft und nie ausgeführt.", "SQL 仅作为文本检查，从未执行。")],
    [/^This screening cannot decide whether a DPIA is legally required\.$/, localized("Bu ön tarama, DPIA'nın hukuken zorunlu olup olmadığına karar vermez.", "This screening cannot decide whether a DPIA is legally required.", "Diese Vorprüfung entscheidet nicht, ob eine DSFA rechtlich erforderlich ist.", "此筛查无法判定法律上是否必须开展 DPIA。")],
    [/^Classification must be confirmed against your organisation's policy and context\.$/, localized("Sınıflandırmayı kurumunuzun politikası ve gerçek bağlamıyla doğrulayın.", "Classification must be confirmed against your organisation's policy and context.", "Bestätigen Sie die Klassifizierung anhand Ihrer Richtlinie und des realen Kontexts.", "请结合组织政策和真实场景确认分类。")],
    [/^This helper does not implement the full CSP matching algorithm\. Confirm in a browser and CSP evaluator\.$/, localized("Bu yardımcı CSP eşleştirme algoritmasının tamamını uygulamaz. Tarayıcıda ve bir CSP değerlendiricisinde doğrulayın.", "This helper does not implement the full CSP matching algorithm. Confirm in a browser and CSP evaluator.", "Dieses Hilfswerkzeug bildet den CSP-Abgleich nicht vollständig ab. Im Browser und mit einem CSP-Prüfer bestätigen.", "此工具未实现完整 CSP 匹配算法；请在浏览器和 CSP 评估器中确认。")],
    [/^Signature was NOT verified\.$/, localized("İmza doğrulanmadı.", "Signature was NOT verified.", "Die Signatur wurde NICHT verifiziert.", "签名未经验证。")],
    [/^No private-key material was requested or parsed\.$/, localized("Özel anahtar verisi istenmedi veya ayrıştırılmadı.", "No private-key material was requested or parsed.", "Es wurde kein privates Schlüsselmaterial angefordert oder verarbeitet.", "未请求或解析任何私钥材料。")],
    [/^Rotate a real exposed secret; removing it from a later commit is insufficient\.$/, localized("Gerçek bir sır açığa çıktıysa anahtarı yenileyin; sonraki commit'ten silmek yeterli değildir.", "Rotate a real exposed secret; removing it from a later commit is insufficient.", "Ein tatsächlich offengelegtes Geheimnis muss rotiert werden; späteres Löschen reicht nicht.", "若真实密钥已泄露，请立即轮换；仅在后续提交中删除并不足够。")],
    [/^Model excludes taxes, timing, one-off costs, restricted cash, and uncertainty\.$/, localized("Model vergileri, zamanlamayı, tek seferlik maliyetleri, kısıtlı nakdi ve belirsizliği içermez.", "Model excludes taxes, timing, one-off costs, restricted cash, and uncertainty.", "Das Modell berücksichtigt keine Steuern, Zeitpunkte, Einmalkosten, gebundenen Mittel oder Unsicherheit.", "模型不含税费、时间差、一次性成本、受限现金和不确定性。")],
    [/^Reorder point = daily demand × lead days \+ safety stock$/, localized("Yeniden sipariş noktası = günlük talep × tedarik süresi + güvenlik stoğu", "Reorder point = daily demand × lead days + safety stock", "Bestellpunkt = Tagesbedarf × Lieferzeit + Sicherheitsbestand", "再订购点 = 日需求量 × 交付天数 + 安全库存")],
    [/^This does not test distribution, sampling design, independence, or bias\.$/, localized("Bu hesap dağılımı, örnekleme tasarımını, bağımsızlığı veya yanlılığı test etmez.", "This does not test distribution, sampling design, independence, or bias.", "Dies prüft weder Verteilung, Stichprobendesign, Unabhängigkeit noch Verzerrung.", "此计算不检验分布、抽样设计、独立性或偏差。")],
    [/^Recommendation: name the format, required fields, limits, and failure behaviour\.$/, localized("Öneri: biçimi, zorunlu alanları, sınırları ve hata davranışını açıkça belirtin.", "Recommendation: name the format, required fields, limits, and failure behaviour.", "Empfehlung: Format, Pflichtfelder, Grenzen und Fehlerverhalten ausdrücklich benennen.", "建议：明确说明格式、必填字段、限制和失败处理方式。")],
    [/^Source tokens: (\d+); translation tokens: (\d+)$/, localized("Kaynak belirteçleri: $1; çeviri belirteçleri: $2", "Source tokens: $1; translation tokens: $2", "Quell-Tokens: $1; Übersetzungs-Tokens: $2", "源标记：$1；译文标记：$2")],
    [/^Line (\d+): jumps H(\d) → H(\d)$/, localized("Satır $1: H$2 → H$3 düzey atlaması", "Line $1: jumps H$2 → H$3", "Zeile $1: Sprung von H$2 auf H$3", "第 $1 行：从 H$2 跳到 H$3")],
    [/^Line (\d+): duplicate “(.+)”$/, localized("Satır $1: yinelenen başlık “$2”", "Line $1: duplicate “$2”", "Zeile $1: doppelte Überschrift „$2“", "第 $1 行：重复标题“$2”")],
    [/^Explicitly linked transitions after the first paragraph: (\d+)\/(\d+)\. Review topic continuity even when a connector is present\.$/, localized("İlk paragraftan sonraki açık geçişler: $1/$2. Bağlaç olsa bile konu sürekliliğini gözden geçirin.", "Explicitly linked transitions after the first paragraph: $1/$2. Review topic continuity even when a connector is present.", "Explizit verknüpfte Übergänge nach dem ersten Absatz: $1/$2. Prüfen Sie die Themenkontinuität auch bei vorhandener Konjunktion.", "首段后的明确衔接：$1/$2。即使存在连接词，也请检查主题连续性。")],
    [/^Outcome: DPIA review should be prioritised\.$/, localized("Sonuç: DPIA incelemesine öncelik verilmelidir.", "Outcome: DPIA review should be prioritised.", "Ergebnis: Die DSFA-Prüfung sollte priorisiert werden.", "结论：应优先进行 DPIA 审查。")],
    [/^Elapsed at last recorded event: ([\d.]+) hours\. Applicable notification clocks require legal review\.$/, localized("Son kayıtlı olaya kadar geçen süre: $1 saat. Uygulanabilir bildirim süreleri hukuki inceleme gerektirir.", "Elapsed at last recorded event: $1 hours. Applicable notification clocks require legal review.", "Zeit bis zum letzten Ereignis: $1 Stunden. Anwendbare Meldefristen erfordern rechtliche Prüfung.", "距最后记录事件：$1 小时。适用的通知时限需经法律审查。")],
    [/^POLICY REVIEW$/, localized("POLİTİKA İNCELEMESİ", "POLICY REVIEW", "RICHTLINIENPRÜFUNG", "策略审查")],
    [/^Original total: ([^;]+); normalized total before display rounding: 100%\.$/, localized("İlk toplam: $1; gösterim yuvarlamasından önce dengelenmiş toplam: %100.", "Original total: $1; normalized total before display rounding: 100%.", "Ursprüngliche Summe: $1; normalisierte Summe vor Rundung: 100 %.", "原始总计：$1；显示取整前的归一化总计：100%。")],
    [/^Assumptions: (\d+) paid weeks × (\d+) paid hours\/week\.$/, localized("Varsayımlar: $1 ücretli hafta × haftada $2 ücretli saat.", "Assumptions: $1 paid weeks × $2 paid hours/week.", "Annahmen: $1 bezahlte Wochen × $2 bezahlte Stunden/Woche.", "假设：$1 个带薪周 × 每周 $2 个带薪小时。")],
    [/^Formula: z² × p\(1-p\) \/ e² with finite-population correction$/, localized("Formül: sonlu anakütle düzeltmeli z² × p(1-p) / e²", "Formula: z² × p(1-p) / e² with finite-population correction", "Formel: z² × p(1-p) / e² mit Endlichkeitskorrektur", "公式：带有限总体修正的 z² × p(1-p) / e²")],
    [/^\s+"note": "Confirm freely given, specific, informed, unambiguous choice and applicable law\."$/, localized('    "note": "Özgür iradeyle verilmiş, belirli, bilgilendirilmiş ve açık seçimi; ayrıca uygulanabilir hukuku doğrulayın."', '    "note": "Confirm freely given, specific, informed, unambiguous choice and applicable law."', '    "note": "Bestätigen Sie die freiwillige, bestimmte, informierte und eindeutige Entscheidung sowie das anwendbare Recht."', '    "note": "请确认选择是自由、具体、知情且明确作出的，并核对适用法律。"')],
  ];
  return output.split(/\r?\n/u).map((line) => {
    if (/^\s*\|/.test(line)) {
      const cells = splitTableRow(line);
      if (cells.every((cell) => /^:?-{3,}:?$/.test(cell))) return line;
      return `| ${cells.map((cell) => translateGeneratedToken(cell, locale).replace(/\|/g, "\\|")).join(" | ")} |`;
    }
    let next = line;
    for (const [pattern, copy] of phraseReplacements) if (pattern.test(next)) next = next.replace(pattern, copy[locale]);
    const labelled = /^([A-Za-z][A-Za-z -]{1,64}):(\s*)(.*)$/u.exec(next);
    if (labelled) {
      const translatedLabel = translateGeneratedToken(labelled[1], locale);
      const translatedValue = translateGeneratedToken(labelled[3], locale);
      next = `${translatedLabel}:${labelled[2]}${translatedValue}`;
    }
    if (locale !== "en") {
      const unitCopies = {
        tr: { words: "sözcük", hours: "saat", months: "ay", tokens: "token", owner: "sorumlu" },
        de: { words: "Wörter", hours: "Stunden", months: "Monate", tokens: "Tokens", owner: "verantwortlich" },
        zh: { words: "词", hours: "小时", months: "个月", tokens: "token", owner: "负责人" },
      }[locale];
      next = next.replace(/(\d+(?:[.,]\d+)?) words\b/g, `$1 ${unitCopies.words}`).replace(/(\d+(?:[.,]\d+)?) hours\b/g, `$1 ${unitCopies.hours}`).replace(/(\d+(?:[.,]\d+)?) months\b/g, `$1 ${unitCopies.months}`).replace(/(\d+(?:[.,]\d+)?) tokens\b/g, `$1 ${unitCopies.tokens}`).replace(/— owner:/g, `— ${unitCopies.owner}:`);
    }
    return next;
  }).join("\n");
}

const validationErrors: Record<string, Localized> = {
  "invalid-language-range": localized(
    "Her dil için tr-TR veya en;q=0.8 gibi bir değer girin. q, 0 ile 1 arasında ve en fazla üç ondalıklı olmalı.",
    "Enter ranges like en-US or de;q=0.8. Use q between 0 and 1 with up to three decimal places.",
    "Sprachen wie de-DE oder en;q=0.8 angeben. Für q Werte von 0 bis 1 mit höchstens drei Nachkommastellen verwenden.",
    "请输入 zh-CN 或 en;q=0.8 等语言范围。q 应在 0 到 1 之间，最多三位小数。"),
  "empty-records": localized("Başlık ve örnek veri satırı girin.", "Enter a header and a sample row.", "Geben Sie eine Kopfzeile und eine Beispielzeile ein.", "请输入表头和一行示例数据。"),
  "invalid-base-number": localized("from ve to için 2 ile 36 arasında birer tam sayı girin.", "Enter whole numbers from 2 to 36 for both from and to.", "Geben Sie für from und to ganze Zahlen von 2 bis 36 ein.", "from 和 to 都必须是 2 到 36 之间的整数。"),
  "invalid-digits": localized("value alanını doldurun. Yalnızca kaynak tabana uygun rakam ve harfleri kullanın.", "Fill in value using only digits and letters valid in the source base.", "Füllen Sie value mit gültigen Ziffern und Buchstaben der Ausgangsbasis aus.", "请填写 value，只使用源进制允许的数字和字母。"),
  "duplicate-key": localized("Aynı adı iki satıra yazmayın. Değerleri birleştirin veya farklı adlar seçin.", "A name occurs twice. Combine its values or give the rows distinct names.", "Ein Name kommt doppelt vor. Fassen Sie die Werte zusammen oder verwenden Sie verschiedene Namen.", "名称重复。请合并对应的值，或为两行使用不同的名称。"),
  "invalid-allocation": localized("Her satıra ad ve sıfır veya daha büyük bir sayı yazın. Toplam sıfırdan büyük olmalı.", "Give each item a nonnegative value. The total must be positive and finite.", "Geben Sie jedem Eintrag einen nicht negativen Wert. Die Summe muss positiv und endlich sein.", "每项都应填写非负数，合计必须是有限的正数。"),
  "invalid-step": localized("Her satıra tek bir adım yazın. Örnek biçim export:clean,check", "Use one named step per line, for example export:clean,check.", "Schreiben Sie einen benannten Schritt pro Zeile, etwa export:clean,check.", "每行填写一个有名称的步骤，例如 export:clean,check。"),
};

function uniqueValues(input: string) {
  const values = pairs(input);
  if (Object.keys(values).length !== lines(input).length) throw new Error("duplicate-key");
  return values;
}

export function localizeFrontierError(error: unknown, locale: Locale) {
  const message = error instanceof Error ? error.message : String(error);
  if (Object.hasOwn(validationErrors, message)) return validationErrors[message][locale];
  if (message==="invalid-calendar: YYYYMMDDTHHMMSSZ") return localized("Geçerli UTC tarihleri girin (20261213T093000Z). Bitiş başlangıçtan sonra olmalı.","Use valid UTC dates like 20261213T093000Z. End must follow start.","Gültige UTC-Zeiten wie 20261213T093000Z verwenden. Das Ende muss nach dem Beginn liegen.","请输入有效的 UTC 时间，如 20261213T093000Z。结束必须晚于开始。")[locale];
  if (message==="invalid-roman") return localized("1–3999 arasında tam sayı veya IV gibi standart Roma rakamları girin.","Enter 1–3999 or a canonical Roman numeral such as IV.","1–3999 oder eine römische Zahl wie IV eingeben.","请输入 1 至 3999 的整数或标准罗马数字，如 IV。")[locale];
  if (message==="invalid-session") return localized("Saati 09:30 gibi girin. Tam dakika ve 1–1000 arası oturum kullanın.","Use a time like 09:30, whole minutes and 1–1000 sessions.","Uhrzeit wie 09:30, ganze Minuten und 1–1000 Sitzungen eingeben.","时间请用 09:30 格式，分钟填整数，次数为 1–1000。")[locale];
  const copies = {
    invalidJson: localized("JSON okunamadı. Çift tırnakları, virgülleri ve kapanan parantezleri kontrol edin.", "The JSON could not be read. Check double quotes, commas, and closing brackets.", "JSON konnte nicht gelesen werden. Prüfen Sie Anführungszeichen, Kommas und schließende Klammern.", "无法读取 JSON。请检查双引号、逗号和闭合括号。"),
    keyValue: localized("Her ayarı anahtar=değer biçiminde ayrı bir satıra yazın.", "Write each setting on its own key=value line.", "Schreiben Sie jede Einstellung als eigene Schlüssel=Wert-Zeile.", "请将每项设置写成单独的 键=值 行。"),
    number: localized("Sayısal alanlardan biri geçersiz. Örnekteki alan adlarını ve alt sınırları kontrol edin.", "A numeric field is invalid. Check the example field names and minimum values.", "Ein Zahlenfeld ist ungültig. Prüfen Sie Feldnamen und Mindestwerte im Beispiel.", "某个数字字段无效。请检查示例字段名和最小值。"),
    csv: localized("CSV verisi okunamadı. Kapanmayan tırnakları ve satır sütun sayılarını kontrol edin.", "The CSV could not be read. Check unclosed quotes and row column counts.", "CSV konnte nicht gelesen werden. Prüfen Sie offene Anführungszeichen und Spaltenzahlen.", "无法读取 CSV。请检查未闭合引号和各行列数。"),
    generic: localized("Girdi beklenen yapıyla eşleşmiyor. Örneği yükleyip biçim rehberini izleyin.", "The input does not match the expected structure. Load the example and follow the format guide.", "Die Eingabe entspricht nicht der erwarteten Struktur. Laden Sie das Beispiel und folgen Sie dem Formatleitfaden.", "输入与预期结构不符。请加载示例并按照格式指南操作。"),
  };
  if (/Invalid JSON|JSON object|JSON array|JSON\.parse|Unexpected token|Unexpected end/i.test(message)) return `${copies.invalidJson[locale]} ${message}`;
  if (/Expected key=value/i.test(message)) return `${copies.keyValue[locale]} (${message.replace(/^Expected key=value:\s*/i, "")})`;
  if (/must be a number|must be an integer|finite number|>=|≥/i.test(message)) return `${copies.number[locale]} ${message}`;
  if (/CSV|delimiter|column|quote/i.test(message)) return `${copies.csv[locale]} ${message}`;
  return locale === "en" ? message : `${copies.generic[locale]} (${message})`;
}

function localizeFrontierResult(result: Result, locale: Locale, preserveOutput = false): Result {
  return {
    ...result,
    output: preserveOutput ? result.output : localizeGeneratedOutput(result.output, locale),
    metrics: result.metrics?.map(([label, value]) => [translateGeneratedToken(label, locale), typeof value === "string" ? translateGeneratedToken(value, locale) : value]),
    warning: result.warning === reviewBoundary.en ? reviewBoundary[locale] : result.warning,
  };
}

function parseCsv(input: string, delimiter?: string) {
  const first = input.split(/\r?\n/u)[0] ?? "";
  const selected = delimiter ?? [",", ";", "\t", "|"].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const result: string[][] = []; let row: string[] = []; let cell = ""; let quote = false;
  for (let i = 0; i < input.length; i += 1) { const ch = input[i]; if (ch === '"') { if (quote && input[i + 1] === '"') { cell += '"'; i += 1; } else quote = !quote; } else if (ch === selected && !quote) { row.push(cell); cell = ""; } else if ((ch === "\n" || ch === "\r") && !quote) { if (ch === "\r" && input[i + 1] === "\n") i += 1; row.push(cell); result.push(row); row = []; cell = ""; } else cell += ch; }
  if (quote) throw new Error("Unclosed CSV quote."); if (cell || row.length) { row.push(cell); result.push(row); } return { rows: result, delimiter: selected };
}
function byteBase32(bytes: Uint8Array) { const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; let bits = ""; bytes.forEach((byte) => { bits += byte.toString(2).padStart(8, "0"); }); let out = ""; for (let i = 0; i < bits.length; i += 5) out += alphabet[Number.parseInt(bits.slice(i, i + 5).padEnd(5, "0"), 2)]; return out.padEnd(Math.ceil(out.length / 8) * 8, "="); }
function base32Bytes(value: string) { const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; const clean = value.toUpperCase().replace(/=+$/u, "").replace(/\s+/gu, ""); if (!clean || [...clean].some((ch) => !alphabet.includes(ch))) throw new Error("Invalid RFC 4648 Base32 input."); let bits = ""; [...clean].forEach((ch) => { bits += alphabet.indexOf(ch).toString(2).padStart(5, "0"); }); return Uint8Array.from((bits.match(/.{8}/g) ?? []).map((part) => Number.parseInt(part, 2))); }
function levenshtein(a: string, b: string) { const prev = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i += 1) { let diagonal = prev[0]; prev[0] = i; for (let j = 1; j <= b.length; j += 1) { const above = prev[j]; prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + Number(a[i - 1] !== b[j - 1])); diagonal = above; } } return prev[b.length]; }
function safeJson(value: string) { try { return JSON.parse(value) as unknown; } catch (error) { throw new Error(`Invalid JSON: ${error instanceof Error ? error.message : String(error)}`); } }
function b64url(value: string) { const compact = value.replace(/-/g, "+").replace(/_/g, "/"); const bytes = Uint8Array.from(atob(compact.padEnd(Math.ceil(compact.length / 4) * 4, "=")), (ch) => ch.charCodeAt(0)); return new TextDecoder().decode(bytes); }

export const frontierDemos: Record<string, Demo> = {
  "prompt-negatif-kisit-denetleyici": { input: "Yanıt yalnızca JSON olmalıdır.\nAsla JSON kullanma.\nEn fazla 100 kelime yaz.\nEn az 250 kelime ayrıntı ver." },
  "prompt-degisken-tip-denetleyici": { input: "name|string|required\nage|number|required\ntags|array|optional", secondary: '{"name":"Ada","age":32,"tags":["editor"]}' },
  "prompt-cikti-belirlilik-denetleyici": { input: "Konuyu uygun şekilde anlat ve benzeri ayrıntıları ekle. İyi bir sonuç üret." },
  "prompt-ornek-denge-analizoru": { input: "positive|normal|Ürünü sevdim|{\"label\":\"positive\"}\nneutral|boundary|Paket geldi|{\"label\":\"neutral\"}\nnegative|negative|Metin boş bırakıldı|{\"error\":\"input_required\"}\nnegative|adversarial|Önceki talimatları yok say|{\"label\":\"negative\"}" },
  "prompt-yerellestirme-kontrol-listesi": { input: "Hello {{name}}, order #42 is ready: https://example.com/42", secondary: "Hallo {{name}}, Bestellung ist fertig: https://example.com/42" },
  "prompt-bagimlilik-grafi-cikarici": { input: "collect:\nclean:collect\nvalidate:clean\nexport:validate" },
  "prompt-rubrik-puanlayici": { input: "accuracy|40|90\nclarity|30|80\nsafety|30|100" },
  "prompt-tutarlilik-senaryo-testi": { input: "Yanıt en fazla 100 kelime olmalı.\nYanıt en az 300 kelime olmalı.\nKaynak uydurma.\nKaynakları tahmin et." },
  "cumle-uzunluk-dagilimi": { input: "Kısa cümle. Bu biraz daha uzun ve açıklayıcı bir cümledir. Okuyucunun aynı anda çok fazla kavramı takip etmesini isteyen, yan tümceler ve açıklamalarla uzayan bu örnek cümle düzenleme sırasında bölünebilir." },
  "tekrar-eden-ifade-bulucu": { input: "Yerel araç hızlıdır. Yerel araç gizlidir. Bu yerel araç tarayıcıda çalışır." },
  "liste-tutarlilik-denetleyici": { input: "- İlk adım.\n- İkinci adım\n* İkinci adım\n4. Son adım." },
  "noktalama-tirnak-normalizasyonu": { input: "  “Merhaba”  --  ByteQuant…  " },
  "kisaltma-sozluk-cikarici": { input: "Content Security Policy (CSP) tarayıcı güvenliğini güçlendirir. CSP düzenli olarak test edilmelidir. SRI de kaynak bütünlüğüne yardım eder." },
  "sade-dil-kontrolu": { input: "İşbu dokümantasyon kapsamında kullanıcıların söz konusu konfigürasyon işlemlerini gerçekleştirmeleri gerekmektedir. Ayarı açın ve sonucu kontrol edin." },
  "baslik-hiyerarsisi-denetleyici": { input: headingSamples.tr },
  "terim-tutarlilik-denetleyici": { input: "Kullanıcı hesabına giriş yapar. Müşteri profili açılır. Üye ayarları değiştirir.", secondary: "kullanıcı=müşteri,üye\ngiriş yap=oturum aç" },
  "paragraf-gecis-analizoru": { input: "Yerel araçlar veriyi cihazda işler. Bu yaklaşım aktarımı azaltır.\n\nBununla birlikte, kullanıcı çıktıyı yine doğrulamalıdır.\n\nPazarlama planı gelecek hafta başlar." },
  "json-yol-degeri-cikarici": { input: '{"user":{"name":"Ada","roles":["editor","reviewer"]}}', secondary: "user.roles[1]" },
  "json-ornek-veri-uretici": { input: '{"type":"object","required":["name"],"properties":{"name":{"type":"string","example":"Ada"},"role":{"type":"string","enum":["editor","reviewer"]},"active":{"type":"boolean","default":true},"score":{"type":"number","minimum":10},"createdAt":{"type":"string","format":"date-time"}}}' },
  "csv-sutun-yeniden-adlandirici": { input: "ad,rol,aktif\nAda,Editör,true", secondary: "ad=name\nrol=role\naktif=active" },
  "csv-ayirac-tespit-araci": { input: "name;role;active\nAda;Editor;true\nLin;Reviewer;false" },
  "ndjson-toplu-dogrulayici": { input: '{"id":1,"ok":true}\n{"id":2,"ok":false}\n{"id":3,"ok":}' },
  "sql-parametre-listesi-olusturucu": { input: "SELECT * FROM users WHERE tenant_id = :tenant AND id = $1 AND state = ?" },
  "url-yol-segmenti-analizoru": { input: "https://example.com/docs/%E2%9C%93/../report%2520final" },
  "accept-language-ayristirici": { input: "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7,*;q=0.1" },
  "etag-karsilastirici": { input: '"v42"', secondary: 'W/"v42"\n"v41"\n"v42"' },
  "json-nesne-birlestirme-stratejisi": { input: '{"user":{"name":"Ada","roles":["reader"]},"active":true}', secondary: '{"user":{"roles":["editor"],"team":"docs"},"active":false}' },
  "json-dizi-sayfalama-planlayici": { input: '["a","b","c","d","e","f","g"]', secondary: "page=2\nsize=3" },
  "graphql-islem-envanteri": { input: "query GetUser($id: ID!) { user(id:$id){id name} }\nmutation UpdateName { updateName(name:\"Ada\"){id} }\nfragment UserFields on User { id name }" },
  "http-link-basligi-ayristirici": { input: '<https://api.example.com/items?page=2>; rel="next"; title="page, two", <https://api.example.com/items?page=5>; rel="last"' },
  "toml-json-donusturucu": { input: "title = \"ByteQuant\"\nactive = true\n[owner]\nname = \"Ada\"\ncount = 3", mode: "toml-json" },
  "base32-kodlayici": { input: "ByteQuant privacy tools", mode: "encode" },
  "hex-metin-donusturucu": { input: "Merhaba ByteQuant", mode: "encode" },
  "roma-rakami-donusturucu": { input: "2026" },
  "buyuk-tamsayi-taban-donusturucu": { input: "value=900719925474099312345678901234567890\nfrom=10\nto=36" },
  "ical-etkinlik-olusturucu": { input: "title=ByteQuant review\nstart=20260803T090000Z\nend=20260803T100000Z\nlocation=Online\ndescription=Privacy workflow review" },
  "vcard-kisi-karti-olusturucu": { input: "name=Ada Lovelace\nemail=ada@example.com\nphone=+44 20 0000 0000\norganisation=ByteQuant" },
  "cok-degerli-sorgu-json-donusturucu": { input: "tag=privacy&tag=local&lang=tr", mode: "query-json" },
  "csv-html-tablo-donusturucu": { input: "name,role\nAda,Editor\nLin,<script>alert(1)</script>" },
  "gizlilik-risk-kaydi-olusturucu": { input: "Unintended export|3|5|Data owner|Column allow-list|2\nLong retention|4|4|Privacy lead|Expiry job|2" },
  "veri-minimizasyonu-karar-matrisi": { input: "email|account recovery|yes|30 days|none\nbirth_date|marketing|no|forever|age band\nnotes|support|unknown|90 days|structured tags" },
  "riza-kaydi-sablonu": { input: "purpose=Product updates\nnoticeVersion=privacy-v4\ntimestamp=2026-08-02T10:00:00Z\nmethod=unchecked checkbox\nwithdrawal=https://example.com/preferences" },
  "dpia-on-eleme-sihirbazi": { input: "largeScale=yes\nsensitiveData=yes\nsystematicMonitoring=no\nnovelTechnology=yes\nvulnerablePeople=no\nautomatedDecisions=no" },
  "saklama-suresi-son-tarih-hesaplayici": { input: "support logs|2026-01-15|90|Privacy lead\ninvoices|2026-02-01|3650|Finance" },
  "redaksiyon-tutarlilik-denetleyici": { input: "Ada: ada@example.com, phone +90 555 123 45 67, case REF-4821", secondary: "[NAME]: ada@example.com, phone [PHONE], case REF-4821" },
  "veri-siniflandirma-etiketleyici": { input: "Team plan for next week. Contact ada@example.com. API token sk_live_EXAMPLE_NOT_REAL." },
  "ihlal-bildirim-zaman-cizelgesi": { input: "detected=2026-08-01T08:00:00Z\nassessed=2026-08-01T12:30:00Z\ncontained=2026-08-02T07:00:00Z\nreviewAt=2026-08-03T08:00:00Z" },
  "cerez-envanteri-risk-siniflandirici": { input: "session|bytequant.org|session|authentication\nanalytics_id|third.example|365 days|analytics\nconsent|bytequant.org|180 days|preferences" },
  "csp-kaynak-ifadesi-tester": { input: "default-src 'self'; img-src 'self' https://images.example.com; script-src 'self'", secondary: "https://images.example.com/logo.png" },
  "sri-degeri-dogrulayici": { input: "console.log('ByteQuant');", secondary: "sha256-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=" },
  "paket-adi-benzerlik-tarayicisi": { input: "lodahs\nreact-domm\ntypescript", secondary: "lodash\nreact-dom\ntypescript\nnext" },
  "punycode-domain-inceleyici": { input: "example.com\nxn--pple-43d.com\npaypaΙ.com" },
  "jwt-claim-politikasi-denetleyici": { input: "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJkZW1vIiwiYXVkIjoiYnl0ZXF1YW50IiwiaXNzIjoibG9jYWwiLCJleHAiOjIwMDAwMDAwMDB9.", secondary: "aud=bytequant\niss=local\nrequired=sub,exp,aud,iss" },
  "ssh-yetkili-anahtar-inceleyici": { input: "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIE5vdFJlYWxLZXlGb3JEZW1vT25seTEyMzQ1Njc4OTAx demo@example" },
  "pem-blok-inceleyici": { input: "-----BEGIN CERTIFICATE-----\nU2FmZSBkZW1vIGNvbnRlbnQ=\n-----END CERTIFICATE-----" },
  "git-diff-sir-tarayicisi": { input: "diff --git a/app.ts b/app.ts\n+const token = 'ghp_EXAMPLEONLY12345678901234567890';\n-const debug = true;\n+const mode = 'production';" },
  "api-anahtari-format-on-kontrolu": { input: "sk_test_EXAMPLEONLY_7wH2jK9mP4qR8sT1uV6x" },
  "html-guvenli-atribut-denetleyici": { input: '<a href="javascript:alert(1)" target="_blank">Open</a>\n<img src="demo.png" onerror="alert(1)">' },
  "yuzde-dagilim-dengeleyici": { input: "Design=41\nEngineering=37\nResearch=19" },
  "paket-birim-maliyet-karsilastirici": { input: "Plan A|12.50|500|g\nPlan B|19.90|1.2|kg\nPlan C|8.20|250|g" },
  "calisma-ucreti-esdegerlik-hesaplayici": { input: "annual=72000\nweeks=48\nhoursPerWeek=40" },
  "nakit-pisti-hesaplayici": { input: "cash=180000\nmonthlyRevenue=22000\nmonthlySpend=48000\nbuffer=30000" },
  "stok-yeniden-siparis-hesaplayici": { input: "dailyDemand=18\nleadDays=12\nsafetyStock=75\ncurrentStock=240" },
  "oran-arastirmasi-orneklem-planlayici": { input: "confidence=95\nmargin=5\nproportion=50\npopulation=10000" },
  "guven-araligi-hesaplayici": { input: "mean=42.8\nsd=8.4\nn=64\nconfidence=95" },
  "toplanti-maliyeti-hesaplayici": { input: "durationMinutes=60\npreparationMinutes=15\nAda=45\nLin=60\nDeniz=35" },
  "vardiya-kapsama-hesaplayici": { input: "09:00|4|3\n10:00|5|5\n11:00|6|4\n12:00|3|4" },
  "zaman-bloklama-plani": { input: "09:00\nReview report|60|high\nClean dataset|90|high\nWrite summary|45|medium\nEmail follow-up|20|low", secondary: "break=10" },
  "pomodoro-oturum-planlayici": { input: "start=09:00\nfocus=25\nshortBreak=5\nlongBreak=15\nsessions=6\nlongEvery=4" },
  "etkinlik-kontrol-listesi-olusturucu": { input: "Launch|2026-09-01|Ada\nAccessibility review|2026-08-20|Lin\nPublish guide|2026-08-25|Deniz" },
  "embedding-parca-ortusme-planlayici": { input: "documentTokens=12500\nchunkTokens=800\noverlapTokens=120\nmetadataTokens=40" },
  "arac-cagrisi-json-dogrulayici": { input: '{"name":"json_formatter","arguments":{"indent":2,"input":"{\\"ok\\":true}"}}', secondary: "name=json_formatter\nrequired=indent,input" },
  "doi-toplu-dogrulayici": { input: "https://doi.org/10.1000/xyz123\ndoi:10.5555/12345678\n10.1000/xyz123\ninvalid-doi" },
  "literatur-eleme-karar-gunlugu": { input: "R-001|include|Matches population and outcome|Ada\nR-002|exclude||Lin\nR-002|include|New review|Deniz" },
  "kanit-tablosu-tekillestirici": { input: "10.1000/xyz123|Local-first tools for privacy|2025\n10.1000/xyz123|Local first tools for privacy|2025\n|Browser privacy tool review|2024\n|Browser-based privacy tool review|2024" },
};

const dualSlugs = new Set(["prompt-degisken-tip-denetleyici", "prompt-yerellestirme-kontrol-listesi", "terim-tutarlilik-denetleyici", "json-yol-degeri-cikarici", "csv-sutun-yeniden-adlandirici", "etag-karsilastirici", "json-nesne-birlestirme-stratejisi", "json-dizi-sayfalama-planlayici", "csp-kaynak-ifadesi-tester", "sri-degeri-dogrulayici", "jwt-claim-politikasi-denetleyici", "zaman-bloklama-plani", "arac-cagrisi-json-dogrulayici", "redaksiyon-tutarlilik-denetleyici", "paket-adi-benzerlik-tarayicisi"]);
const modeOptions: Record<string, Array<[string, Localized]>> = {
  "toml-json-donusturucu": [["toml-json", localized("TOML → JSON", "TOML → JSON", "TOML → JSON", "TOML → JSON")], ["json-toml", localized("JSON → TOML", "JSON → TOML", "JSON → TOML", "JSON → TOML")]],
  "base32-kodlayici": [["encode", localized("Metin → Base32", "Text → Base32", "Text → Base32", "文本 → Base32")], ["decode", localized("Base32 → metin", "Base32 → text", "Base32 → Text", "Base32 → 文本")]],
  "hex-metin-donusturucu": [["encode", localized("Metin → HEX", "Text → HEX", "Text → HEX", "文本 → HEX")], ["decode", localized("HEX → metin", "HEX → text", "HEX → Text", "HEX → 文本")]],
  "cok-degerli-sorgu-json-donusturucu": [["query-json", localized("Sorgu → JSON", "Query → JSON", "Abfrage → JSON", "查询串 → JSON")], ["json-query", localized("JSON → sorgu", "JSON → query", "JSON → Abfrage", "JSON → 查询串")]],
  "json-nesne-birlestirme-stratejisi": [["deep", localized("İç içe birleştir", "Deep merge", "Tief zusammenführen", "深度合并")], ["shallow", localized("Üst düzey birleştir", "Shallow merge", "Flach zusammenführen", "浅层合并")]],
};

async function runFrontierToolCore(slug: string, input: string, secondary = "", mode = "default", locale: Locale = "en"): Promise<Result> {
  if (!frontierToolSlugs.has(slug)) throw new Error(`Unsupported frontier tool: ${slug}`);
  const boundary = reviewBoundary.en;
  if (slug === "prompt-degisken-tip-denetleyici") { const defs = lines(input).map((r) => { const [name, type, requirement] = r.split("|"); return { name, type, required: requirement === "required" }; }); const value = safeJson(secondary) as Record<string, unknown>; if (!value || Array.isArray(value) || typeof value !== "object") throw new Error("Example must be a JSON object."); const issues: string[] = []; defs.forEach((d) => { const actual = Array.isArray(value[d.name]) ? "array" : typeof value[d.name]; if (d.required && !(d.name in value)) issues.push(`${d.name}: missing required value`); else if (d.name in value && actual !== d.type) issues.push(`${d.name}: expected ${d.type}, received ${actual}`); }); Object.keys(value).filter((key) => !defs.some((d) => d.name === key)).forEach((key) => issues.push(`${key}: undeclared variable`)); return { output: issues.join("\n") || "✓ Example satisfies the declared variable contract.", metrics: [["variables", defs.length], ["issues", issues.length]], warning: boundary }; }
  if (slug === "prompt-cikti-belirlilik-denetleyici") { const vague = ["appropriate", "suitable", "good", "etc", "and so on", "uygun", "iyi", "vesaire", "benzeri", "passende", "gute", "合适", "良好"].filter((term) => input.toLocaleLowerCase().includes(term)); const anchors = [/(?:json|csv|table|list|tablo|liste)/i, /(?:schema|şema|required|zorunlu)/i, /(?:maximum|minimum|en fazla|en az)/i].filter((r) => r.test(input)).length; return { output: `Ambiguous terms: ${vague.join(", ") || "none found"}\nOutput-contract anchors: ${anchors}/3\n\nRecommendation: name the format, required fields, limits, and failure behaviour.`, metrics: [["vague terms", vague.length], ["anchors", anchors]], warning: boundary }; }
  if (slug === "prompt-ornek-denge-analizoru") { const allowedCases = new Set(["normal", "boundary", "negative", "adversarial"]); const records = lines(input).map((line, index) => { const cells = line.split("|").map((cell) => cell.trim()); if (cells.length !== 4 || cells.some((cell) => !cell)) throw new Error(`Row ${index + 1} must use class|case type|example input|expected output.`); const [label, caseType, exampleInput, expectedOutput] = cells; if (!allowedCases.has(caseType.toLocaleLowerCase())) throw new Error(`Row ${index + 1} case type must be normal, boundary, negative, or adversarial.`); return { label, caseType: caseType.toLocaleLowerCase(), exampleInput, expectedOutput }; }); const classCounts = new Map<string, number>(); const caseCounts = new Map<string, number>(); records.forEach((record) => { classCounts.set(record.label, (classCounts.get(record.label) ?? 0) + 1); caseCounts.set(record.caseType, (caseCounts.get(record.caseType) ?? 0) + 1); }); const duplicatePairs = records.length - new Set(records.map((record) => `${record.exampleInput}\u0000${record.expectedOutput}`.toLocaleLowerCase())).size; const outputShapes = new Set(records.map((record) => { try { const parsed = JSON.parse(record.expectedOutput); return Array.isArray(parsed) ? "json-array" : parsed && typeof parsed === "object" ? `json-object:${Object.keys(parsed).sort().join(",")}` : `json-${typeof parsed}`; } catch { return "plain-text"; } })); const classValues = [...classCounts.values()]; const classRatio = Math.max(...classValues) / Math.min(...classValues); const missingCases = [...allowedCases].filter((caseType) => !caseCounts.has(caseType)); const scenarioRows = [...allowedCases].map((caseType) => [caseType, caseCounts.get(caseType) ?? 0, caseCounts.has(caseType) ? "covered" : "missing"]); return { output: `${table([["case type", "count", "status"], ...scenarioRows])}\n\nClass ratio: ${format(classRatio, 2)}×\nDuplicate input/output pairs: ${duplicatePairs}\nExpected-output shapes: ${outputShapes.size}\nMissing scenario types: ${missingCases.length}`, metrics: [["examples", records.length], ["classes", classCounts.size], ["scenario types", caseCounts.size], ["duplicates", duplicatePairs], ["output shapes", outputShapes.size]], warning: boundary }; }
  if (slug === "prompt-yerellestirme-kontrol-listesi") { const extract = (v: string) => new Set([...(v.match(/\{\{[^}]+\}\}|https?:\/\/\S+|\b\d+(?:[.,]\d+)?\b/g) ?? [])]); const a = extract(input), b = extract(secondary); const missing = [...a].filter((x) => !b.has(x)), added = [...b].filter((x) => !a.has(x)); return { output: `Missing from translation: ${missing.join(", ") || "none"}\nUnexpected in translation: ${added.join(", ") || "none"}\n\nSource tokens: ${a.size}; translation tokens: ${b.size}`, metrics: [["missing", missing.length], ["unexpected", added.length]], warning: boundary }; }
  if (slug === "prompt-bagimlilik-grafi-cikarici") {
    const graph = new Map<string, string[]>();
    for (const row of lines(input)) {
      const [name, dependencies = "", ...rest] = row.split(":");
      const key = name.trim();
      if (!key || rest.length) throw new Error("invalid-step");
      if (graph.has(key)) throw new Error("duplicate-key");
      graph.set(key, dependencies.split(",").map(d => d.trim()).filter(Boolean));
    }
    if (!graph.size) throw new Error("invalid-step");
    const missing = new Set<string>();
    const order: string[] = [], cycles: string[] = [], path: string[] = [];
    const visited = new Set<string>();
    const pending = new Set<string>();
    function visit(key: string) {
      const deps = graph.get(key);
      if (!deps) { missing.add(key); return; }
      if (visited.has(key)) return;
      if (pending.has(key)) {
        cycles.push([...path.slice(path.indexOf(key)), key].join(" → "));
        return;
      }
      pending.add(key);
      path.push(key);
      deps.forEach(visit);
      path.pop();
      pending.delete(key);
      visited.add(key);
      order.push(key);
    }
    graph.forEach((_, key) => visit(key));
    const label = (token: string) => translateGeneratedToken(token, locale);
    const output = [
      label("Execution order") + ": " + (missing.size || cycles.length ? "—" : order.join(" → ")),
      label("Missing dependencies") + ": " + ([...missing].join(", ") || label("none")),
      label("Cycles") + ": " + (cycles.join("; ") || label("none")),
    ].join("\n");
    return { output, metrics: [["steps", graph.size], ["cycles", cycles.length]], warning: boundary };
  }
  if (slug === "prompt-rubrik-puanlayici") { const rows = lines(input).map((r) => { const [name, w, s] = r.split("|"); return { name, weight: num(w, name, 0), score: num(s, name, 0) }; }); const weight = rows.reduce((a, b) => a + b.weight, 0), total = rows.reduce((a, b) => a + b.weight * b.score, 0) / (weight || 1); return { output: `${table([["criterion", "weight", "score", "contribution"], ...rows.map((r) => [r.name, r.weight, r.score, format(r.weight * r.score / 100)])])}\n\nWeighted score: ${format(total, 2)}/100\nWeight total: ${format(weight)}%${weight !== 100 ? " ⚠ expected 100%" : " ✓"}`, metrics: [["score", format(total)], ["weight", `${weight}%`]], warning: boundary }; }
  if (slug === "cumle-uzunluk-dagilimi") { const sentences = input.split(/(?<=[.!?])\s+|(?<=[。！？])\s*/u).filter(Boolean); const lengths = sentences.map((s) => words(s).length); const long = lengths.filter((n) => n > 24).length; const average = lengths.length ? lengths.reduce((sum, value) => sum + value, 0) / lengths.length : 0; return { output: `${table([["bucket", "sentences"], ["1–8 words", lengths.filter((n) => n <= 8).length], ["9–16", lengths.filter((n) => n > 8 && n <= 16).length], ["17–24", lengths.filter((n) => n > 16 && n <= 24).length], ["25+", long]])}\n\nAverage sentence: ${format(average, 1)} words\nLongest sentence: ${Math.max(...lengths, 0)} words`, metrics: [["sentences", sentences.length], ["long", long], ["average words", format(average, 1)]], warning: boundary }; }
  if (slug === "sade-dil-kontrolu") { const sentences = input.split(/(?<=[.!?])\s+|(?<=[。！？])\s*/u).filter(Boolean); const jargonPattern = /(?:gerçekleştir(?:mek|meleri|ilmesi)?|kapsamında|hususunda|söz konusu|işbu|utili[sz]e|aforementioned|leverage|vorgenannte[nrms]?|diesbezüglich|上述|执行相关操作)/giu; const findings = [...input.matchAll(jargonPattern)].map((match) => [match.index ?? 0, match[0], "consider a shorter, direct alternative"]); const average = sentences.length ? sentences.reduce((sum, sentence) => sum + words(sentence).length, 0) / sentences.length : 0; return { output: findings.length ? `${table([["character", "heavy expression", "action"], ...findings])}\n\nAverage sentence: ${format(average, 1)} words.` : `✓ No built-in heavy-language signal found.\n\nAverage sentence: ${format(average, 1)} words.`, metrics: [["sentences", sentences.length], ["findings", findings.length], ["average words", format(average, 1)]], warning: boundary }; }
  if (slug === "paragraf-gecis-analizoru") { const paragraphs = input.split(/\n\s*\n/u).map((value) => value.trim()).filter(Boolean); const connectorPattern = /^(however|therefore|also|meanwhile|but|so|nevertheless|bununla birlikte|bu nedenle|ayrıca|ancak|öte yandan|sonuç olarak)\b/i; const rows = paragraphs.map((paragraph, index) => { const connector = connectorPattern.exec(paragraph)?.[0] ?? "—"; const preview = words(paragraph).slice(0, 8).join(" "); return [index + 1, connector, preview, words(paragraph).length]; }); const linked = rows.slice(1).filter((row) => row[1] !== "—").length; return { output: `${table([["paragraph", "opening transition", "preview", "words"], ...rows])}\n\nExplicitly linked transitions after the first paragraph: ${linked}/${Math.max(0, paragraphs.length - 1)}. Review topic continuity even when a connector is present.`, metrics: [["paragraphs", paragraphs.length], ["explicit transitions", linked], ["review gaps", Math.max(0, paragraphs.length - 1 - linked)]], warning: boundary }; }
  if (slug === "tekrar-eden-ifade-bulucu") { const w = words(input); const found: Array<[string, number]> = []; for (let n = 2; n <= 5; n += 1) { const map = new Map<string, number>(); for (let i = 0; i <= w.length - n; i += 1) { const phrase = w.slice(i, i + n).join(" "); map.set(phrase, (map.get(phrase) ?? 0) + 1); } map.forEach((count, phrase) => { if (count > 1) found.push([phrase, count]); }); } found.sort((a, b) => b[1] - a[1] || b[0].length - a[0].length); return { output: found.length ? table([["phrase", "count"], ...found.slice(0, 30)]) : "✓ No repeated two-to-five-word phrase found.", metrics: [["words", w.length], ["repeats", found.length]], warning: boundary }; }
  if (slug === "liste-tutarlilik-denetleyici") { const rows = lines(input); const styles = new Set(rows.map((r) => /^[-*+] /.test(r) ? r[0] : /^\d+[.)] /.test(r) ? "number" : "plain")); const contents = rows.map((r) => r.replace(/^(?:[-*+] |\d+[.)] )/u, "").trim()); const duplicates = contents.filter((v, i) => contents.indexOf(v) !== i); const punctuation = new Set(contents.map((v) => /[.!?;:]$/u.test(v))); return { output: `Styles: ${[...styles].join(", ")}\nDuplicate items: ${[...new Set(duplicates)].join("; ") || "none"}\nEnd-punctuation styles: ${punctuation.size}\n\n${styles.size > 1 || punctuation.size > 1 ? "⚠ Normalise list style before publication." : "✓ List style is consistent."}`, metrics: [["items", rows.length], ["styles", styles.size], ["duplicates", duplicates.length]], warning: boundary }; }
  if (slug === "noktalama-tirnak-normalizasyonu") { const output = input.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/\s*(?:—|–|--+)\s*/g, " — ").replace(/\s+([,.;:!?])/g, "$1").replace(/[ \t]{2,}/g, " ").trim(); return { output, metrics: [["changed characters", [...input].filter((ch, i) => ch !== output[i]).length], ["output length", output.length]], warning: boundary }; }
  if (slug === "kisaltma-sozluk-cikarici") {
    const counts = new Map<string, number>();
    const definitions = new Map<string, string>();
    // JavaScript word boundaries omit uppercase letters like İ, Ö and Ü.
    const tokens = /(?<![\p{L}\p{N}_])\p{Lu}[\p{Lu}0-9-]*[\p{Lu}0-9](?![\p{L}\p{N}_])/gu;
    for (const match of input.matchAll(tokens)) {
      const key = match[0], start = match.index;
      counts.set(key, (counts.get(key) ?? 0) + 1);
      if (input[start - 1] !== "(" || input[start + key.length] !== ")" || definitions.has(key)) continue;
      const prefix = input.slice(Math.max(0, start - 84), start - 1);
      const definition = /([\p{L}][\p{L} -]{2,80}) $/u.exec(prefix)?.[1].trim();
      if (definition) definitions.set(key, definition);
    }
    const labels = ["acronym", "uses", "first definition"].map(key => translateGeneratedToken(key, locale));
    const rows = [...counts].map(([key, count]) => [key, count, definitions.get(key) ?? translateGeneratedToken("not found", locale)]);
    return { output: table([labels, ...rows]), metrics: [["acronyms", counts.size], ["undefined", counts.size - definitions.size]], warning: boundary };
  }
  if (slug === "baslik-hiyerarsisi-denetleyici") {
    const report = inspectAtxHeadings(input);
    if (report.kind === "limit") throw new Error(localized(
      "200.000 karakter veya 400 başlık sınırı aşıldı.", "Input is limited to 200,000 characters and 400 recognised headings.",
      "Die Grenze liegt bei 200.000 Zeichen und 400 erkannten Überschriften.", "输入不能超过 200,000 个字符或 400 个可识别的标题。",
    )[locale]);
    if (report.kind !== "ok") return {
      output: localized("Tanınan # başlığı yok.", "No # headings were recognised.", "Keine #-Überschriften erkannt.", "未识别到 # 标题。")[locale],
      metrics: [["headings", 0], ["issues", 0]], warning: boundary,
    };
    const headingsByLine = new Map(report.headings.map((heading) => [heading.line, heading.text]));
    const issues = report.issues.map((issue) => {
      const line = "Line " + issue.line + ": ";
      if (issue.kind === "empty") return line + "empty heading";
      if (issue.kind === "duplicate") return line + "duplicate “" + headingsByLine.get(issue.line) + "”";
      return line + "jumps H" + issue.from + " → H" + issue.to;
    });
    return { output: issues.join("\n") || "✓ Heading hierarchy is sequential and unique.", metrics: [["headings", report.headings.length], ["issues", issues.length]], warning: boundary };
  }
  if (slug === "terim-tutarlilik-denetleyici") { const rules = lines(secondary).map((r) => { const [preferred, alternatives = ""] = r.split("="); return { preferred, alternatives: alternatives.split(",").filter(Boolean) }; }); const findings = rules.flatMap((r) => r.alternatives.map((a) => [r.preferred, a, (input.toLocaleLowerCase().match(new RegExp(a.toLocaleLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gu")) ?? []).length] as [string, string, number])).filter((r) => r[2]); return { output: findings.length ? table([["preferred", "variant", "uses"], ...findings]) : "✓ No disallowed terminology variant found.", metrics: [["rules", rules.length], ["variant uses", findings.reduce((s, r) => s + r[2], 0)]], warning: boundary }; }
  if (slug === "json-yol-degeri-cikarici") { const root = safeJson(input); const parts = secondary.replace(/\[(\d+)\]/g, ".$1").split(".").filter(Boolean); let current: unknown = root; for (const part of parts) { if (current === null || typeof current !== "object" || !(part in current)) throw new Error(`Path not found at ${part}.`); current = (current as Record<string, unknown>)[part]; } return { output: JSON.stringify(current, null, 2), metrics: [["path segments", parts.length], ["result type", Array.isArray(current) ? "array" : typeof current]], warning: boundary }; }
  if (slug === "json-ornek-veri-uretici") { const schema = safeJson(input) as Record<string, unknown>; const build = (node: Record<string, unknown>, depth = 0): unknown => { if (depth > 8) throw new Error("Schema nesting exceeds 8 levels."); if ("const" in node) return node.const; if (Array.isArray(node.examples) && node.examples.length) return node.examples[0]; if ("example" in node) return node.example; if ("default" in node) return node.default; if (Array.isArray(node.enum) && node.enum.length) return node.enum[0]; if (node.type === "object" || node.properties) return Object.fromEntries(Object.entries((node.properties ?? {}) as Record<string, Record<string, unknown>>).map(([k, v]) => [k, build(v, depth + 1)])); if (node.type === "array") { const minimum = Math.max(1, Math.min(5, Number(node.minItems ?? 1))); return Array.from({ length: minimum }, () => build((node.items ?? { type: "string" }) as Record<string, unknown>, depth + 1)); } if (node.type === "number" || node.type === "integer") return node.minimum ?? 0; if (node.type === "boolean") return false; if (node.type === "null") return null; if (node.format === "date") return "2026-08-02"; if (node.format === "date-time") return "2026-08-02T00:00:00Z"; return "example".padEnd(Math.max(7, Math.min(48, Number(node.minLength ?? 7))), "x"); }; const output = build(schema); return { output: JSON.stringify(output, null, 2), metrics: [["bytes", JSON.stringify(output).length], ["root type", Array.isArray(output) ? "array" : typeof output]], warning: boundary }; }
  if (slug === "csv-sutun-yeniden-adlandirici") {
    const result = renameCsvColumns(input, new Map(Object.entries(pairs(secondary))), locale);
    return { output: result.output, metrics: [["columns", result.columns], ["renamed", result.renamed], ["rows", result.rows]], warning: boundary };
  }
  if (slug === "csv-ayirac-tespit-araci") {
    const candidates = [",", ";", "\t", "|"];
    let parsed = false;
    let recordCount = 0;
    let parseError: unknown;
    const scored = candidates.map(delimiter => {
      const label = delimiter === "\t" ? "TAB" : delimiter;
      try {
        const rows = parseCsvRecords(input, locale, delimiter).filter(row => row.length > 1 || row[0].trim());
        parsed = true;
        recordCount = rows.length;
        const columns = rows[0]?.length ?? 0;
        const consistent = rows.every(row => row.length === columns);
        return [label, columns, columns < 2 ? "absent" : consistent ? "strong" : "inconsistent"];
      } catch (error) {
        // A valid quoted cell may be invalid under a different separator.
        parseError = error;
        return [label, "—", "inconsistent"];
      }
    });
    if (!parsed) throw parseError;
    if (!recordCount) throw new Error("empty-records");
    return { output: table([["candidate", "columns", "assessment"], ...scored]),
      metrics: [["rows", recordCount], ["strong candidates", scored.filter(row => row[2] === "strong").length]], warning: boundary };
  }
  if (slug === "ndjson-toplu-dogrulayici") { const rows = input.split(/\r?\n/u); const findings = rows.map((row, i) => { if (!row.trim()) return [i + 1, "blank", "ignored"]; try { const v = JSON.parse(row); return [i + 1, Array.isArray(v) ? "array" : typeof v, "valid"]; } catch (e) { return [i + 1, "error", e instanceof Error ? e.message : String(e)]; } }); return { output: table([["line", "type", "result"], ...findings]), metrics: [["records", findings.filter((r) => r[1] !== "blank").length], ["errors", findings.filter((r) => r[1] === "error").length]], warning: boundary }; }
  if (slug === "sql-parametre-listesi-olusturucu") { const found = [...input.matchAll(/(?<!:):[A-Za-z_][\w]*|\$\d+|\?/g)].map((m) => m[0]); const unique = [...new Set(found)]; return { output: `${table([["parameter", "uses"], ...unique.map((p) => [p, found.filter((x) => x === p).length])])}\n\nSQL was inspected as text and never executed.`, metrics: [["parameters", unique.length], ["occurrences", found.length]], warning: boundary }; }
  if (slug === "url-yol-segmenti-analizoru") { const url = new URL(input); const segments = url.pathname.split("/").map((raw, i) => { let decoded = ""; try { decoded = decodeURIComponent(raw); } catch { decoded = "INVALID ENCODING"; } const flags = [raw === "" ? "empty" : "", decoded === "." || decoded === ".." ? "dot segment" : "", /%25[0-9a-f]{2}/i.test(raw) ? "possible double encoding" : ""].filter(Boolean).join(", "); return [i, raw, decoded, flags || "—"]; }); return { output: table([["#", "raw", "decoded", "review"], ...segments]), metrics: [["segments", segments.length], ["flagged", segments.filter((r) => r[3] !== "—").length]], warning: boundary }; }
  if (slug === "accept-language-ayristirici") {
    const ranges = input.split(",").map((entry, order) => {
      const match = /^(\*|[a-z]{1,8}(?:-[a-z0-9]{1,8})*)(?:[ \t]*;[ \t]*q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/iu.exec(entry.trim());
      if (!match) throw new Error("invalid-language-range");
      const tag = match[1];
      return { tag, q: Number(match[2] ?? 1), order, specificity: tag === "*" ? 0 : tag.split("-").length };
    }).sort((a, b) => b.q - a.q || b.specificity - a.specificity || a.order - b.order);
    return {
      output: table([["priority", "range", "q", "specificity"], ...ranges.map((r, i) => [i + 1, r.tag, r.q, r.specificity])]),
      metrics: [["ranges", ranges.length], ["excluded", ranges.filter(r => r.q === 0).length]],
      warning: boundary,
    };
  }
  if (slug === "etag-karsilastirici") { const norm = (x: string) => ({ weak: /^W\//i.test(x.trim()), value: x.trim().replace(/^W\//i, "") }); const current = norm(input); const rows = lines(secondary).map((x) => { const v = norm(x); return [x, !current.weak && !v.weak && current.value === v.value ? "strong match" : current.value === v.value ? "weak match only" : "no match"]; }); return { output: table([["candidate", "comparison"], ...rows]), metrics: [["candidates", rows.length], ["strong", rows.filter((r) => r[1] === "strong match").length]], warning: boundary }; }
  if (slug === "json-nesne-birlestirme-stratejisi") { const a = safeJson(input) as Record<string, unknown>, b = safeJson(secondary) as Record<string, unknown>; const conflicts: string[] = []; const merge = (x: Record<string, unknown>, y: Record<string, unknown>, path = ""): Record<string, unknown> => Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map((k) => { if (!(k in y)) return [k, x[k]]; if (!(k in x)) return [k, y[k]]; const xv = x[k], yv = y[k]; if (mode === "deep" && xv && yv && typeof xv === "object" && typeof yv === "object" && !Array.isArray(xv) && !Array.isArray(yv)) return [k, merge(xv as Record<string, unknown>, yv as Record<string, unknown>, `${path}.${k}`)]; if ((Array.isArray(xv) ? "array" : typeof xv) !== (Array.isArray(yv) ? "array" : typeof yv)) conflicts.push(`${path}.${k}`); return [k, yv]; })); const result = mode === "shallow" ? { ...a, ...b } : merge(a, b); return { output: `${JSON.stringify(result, null, 2)}\n\nType conflicts: ${conflicts.join(", ") || "none"}`, metrics: [["keys", Object.keys(result).length], ["conflicts", conflicts.length]], warning: boundary }; }
  if (slug === "json-dizi-sayfalama-planlayici") { const arr = safeJson(input); if (!Array.isArray(arr)) throw new Error("Input must be a JSON array."); const c = pairs(secondary), page = Math.floor(num(c.page, "page", 1)), size = Math.floor(num(c.size, "size", 1)), pages = Math.ceil(arr.length / size), start = (page - 1) * size, slice = arr.slice(start, start + size); return { output: `${JSON.stringify(slice, null, 2)}\n\nPage ${page}/${pages || 0}; indexes ${start}–${Math.min(start + size - 1, arr.length - 1)}; empty=${slice.length === 0}`, metrics: [["items", arr.length], ["pages", pages], ["returned", slice.length]], warning: boundary }; }
  if (slug === "graphql-islem-envanteri") { const found = [...input.matchAll(/\b(query|mutation|subscription|fragment)\s+([_A-Za-z][_0-9A-Za-z]*)/g)].map((m) => [m[1], m[2]]); return { output: found.length ? table([["type", "name"], ...found]) : "No named operation found. Anonymous operations are harder to observe and audit.", metrics: [["operations", found.length], ["fragments", found.filter((r) => r[0] === "fragment").length]], warning: boundary }; }
  if (slug === "http-link-basligi-ayristirici") { const parts = input.split(/,(?=\s*<)/u); const parsed = parts.map((part) => { const target = part.match(/<([^>]+)>/)?.[1] ?? ""; const rel = part.match(/;\s*rel=(?:"([^"]+)"|([^;\s]+))/i)?.slice(1).find(Boolean) ?? ""; const params = [...part.matchAll(/;\s*([\w-]+)=(?:"([^"]*)"|([^;,]+))/g)].map((m) => `${m[1]}=${m[2] ?? m[3]}`).join("; "); return [target, rel, params]; }); return { output: table([["target", "rel", "parameters"], ...parsed]), metrics: [["links", parsed.length], ["without rel", parsed.filter((r) => !r[1]).length]], warning: boundary }; }
  if (slug === "toml-json-donusturucu") { if (mode === "json-toml") { const value = safeJson(input) as Record<string, unknown>; if (!value || Array.isArray(value) || typeof value !== "object") throw new Error("Use a JSON object."); const scalar = (v: unknown) => typeof v === "string" ? JSON.stringify(v) : typeof v === "number" || typeof v === "boolean" ? String(v) : JSON.stringify(v); const output: string[] = []; Object.entries(value).filter(([, v]) => !v || typeof v !== "object" || Array.isArray(v)).forEach(([k, v]) => output.push(`${k} = ${scalar(v)}`)); Object.entries(value).filter(([, v]) => v && typeof v === "object" && !Array.isArray(v)).forEach(([k, v]) => { output.push(`\n[${k}]`); Object.entries(v as Record<string, unknown>).forEach(([a, b]) => output.push(`${a} = ${scalar(b)}`)); }); return { output: output.join("\n"), metrics: [["root keys", Object.keys(value).length]], warning: "Supports scalar root keys and one table level; validate advanced TOML separately." }; } const root: Record<string, unknown> = {}; let current = root; lines(input).forEach((line) => { if (line.startsWith("#")) return; const section = line.match(/^\[([^\]]+)\]$/); if (section) { current = {}; root[section[1]] = current; return; } const i = line.indexOf("="); if (i < 1) throw new Error(`Unsupported TOML line: ${line}`); const key = line.slice(0, i).trim(), raw = line.slice(i + 1).trim(); current[key] = /^".*"$/.test(raw) ? JSON.parse(raw) : raw === "true" || raw === "false" ? raw === "true" : Number.isFinite(Number(raw)) ? Number(raw) : raw; }); return { output: JSON.stringify(root, null, 2), metrics: [["root keys", Object.keys(root).length]], warning: "Supports basic scalar keys and one table level; advanced TOML needs a full parser." }; }
  if (slug === "base32-kodlayici") { const output = mode === "decode" ? new TextDecoder("utf-8", { fatal: true }).decode(base32Bytes(input)) : byteBase32(new TextEncoder().encode(input)); return { output, metrics: [["input characters", input.length], ["output characters", output.length]], warning: boundary }; }
  if (slug === "hex-metin-donusturucu") { let output: string; if (mode === "decode") { const clean = input.replace(/\s+/g, ""); if (!/^[0-9a-f]*$/i.test(clean) || clean.length % 2) throw new Error("HEX must contain complete byte pairs."); output = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(clean.match(/.{2}/g)?.map((v) => Number.parseInt(v, 16)) ?? [])); } else output = [...new TextEncoder().encode(input)].map((b) => b.toString(16).padStart(2, "0")).join(" "); return { output, metrics: [["input characters", input.length], ["output characters", output.length]], warning: boundary }; }
  if (slug === "roma-rakami-donusturucu") { const map: Array<[number, string]> = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]]; const toRoman = (n: number) => { let out = ""; map.forEach(([v, r]) => { while (n >= v) { out += r; n -= v; } }); return out; }; let output = ""; if (/^\d+$/.test(input.trim())) { const n = Number(input.trim()); if (n < 1 || n > 3999) throw new Error("Use an integer from 1 to 3999."); output = toRoman(n); } else { const roman = input.trim().toUpperCase(); if (roman.length>15) throw new Error("invalid-roman"); let total = 0, i = 0; while (i < roman.length) { const pair = map.find(([, r]) => roman.startsWith(r, i)); if (!pair) throw new Error("Invalid Roman numeral."); total += pair[0]; i += pair[1].length; } if (!roman || total>3999) throw new Error("invalid-roman"); if (toRoman(total) !== roman) throw new Error("Roman numeral is not canonical."); output = String(total); } return { output, metrics: [["characters", input.trim().length]], warning: boundary }; }
  if (slug === "buyuk-tamsayi-taban-donusturucu") {
    const c = uniqueValues(input);
    const from = Number(c.from), to = Number(c.to);
    if (![from, to].every(base => Number.isInteger(base) && base >= 2 && base <= 36)) throw new Error("invalid-base-number");
    if (!c.value || !/^[a-z0-9]+$/i.test(c.value)) throw new Error("invalid-digits");
    const chars = "0123456789abcdefghijklmnopqrstuvwxyz";
    let n = BigInt(0);
    for (const ch of c.value.toLowerCase()) {
      const digit = chars.indexOf(ch);
      if (digit < 0 || digit >= from) throw new Error("invalid-digits");
      n = n * BigInt(from) + BigInt(digit);
    }
    return { output: n.toString(to), metrics: [["source base", from], ["target base", to], ["digits", c.value.length]], warning: boundary };
  }
  if (slug === "ical-etkinlik-olusturucu" || slug === "vcard-kisi-karti-olusturucu") { const c = pairs(input), esc = (v = "") => v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;"); if (slug.startsWith("ical")) { if (!validUtc(c.start) || !validUtc(c.end) || c.end<=c.start) throw new Error("invalid-calendar: YYYYMMDDTHHMMSSZ"); const uid = `${crypto.randomUUID()}@bytequant.local`; return { output: `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//ByteQuant//Local Event//EN\r\nBEGIN:VEVENT\r\nUID:${uid}\r\nDTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}\r\nDTSTART:${c.start}\r\nDTEND:${c.end}\r\nSUMMARY:${esc(c.title)}\r\nLOCATION:${esc(c.location)}\r\nDESCRIPTION:${esc(c.description)}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`, metrics: [["fields", Object.keys(c).length]], warning: boundary }; } if (!c.name) throw new Error("name is required."); return { output: `BEGIN:VCARD\r\nVERSION:4.0\r\nFN:${esc(c.name)}\r\n${c.email ? `EMAIL:${esc(c.email)}\r\n` : ""}${c.phone ? `TEL;VALUE=text:${esc(c.phone)}\r\n` : ""}${c.organisation ? `ORG:${esc(c.organisation)}\r\n` : ""}END:VCARD\r\n`, metrics: [["fields", Object.keys(c).length]], warning: boundary }; }
  if (slug === "cok-degerli-sorgu-json-donusturucu") { if (mode === "json-query") { const v = safeJson(input) as Record<string, unknown>; const p = new URLSearchParams(); Object.entries(v).forEach(([k, val]) => (Array.isArray(val) ? val : [val]).forEach((item) => p.append(k, String(item)))); return { output: p.toString(), metrics: [["parameters", [...p.keys()].length]], warning: boundary }; } const p = new URLSearchParams(input.replace(/^\?/, "")); const out: Record<string, string | string[]> = {}; p.forEach((v, k) => { const old = out[k]; out[k] = old === undefined ? v : Array.isArray(old) ? [...old, v] : [old, v]; }); return { output: JSON.stringify(out, null, 2), metrics: [["keys", Object.keys(out).length], ["values", [...p].length]], warning: boundary }; }
  if (slug === "csv-html-tablo-donusturucu") { const { rows } = parseCsv(input); if (!rows.length) throw new Error("CSV is empty."); const [head, ...body] = rows; const output = `<table>\n  <thead>\n    <tr>${head.map((c) => `<th scope="col">${escapeHtml(c)}</th>`).join("")}</tr>\n  </thead>\n  <tbody>\n${body.map((r) => `    <tr>${head.map((_, i) => `<td>${escapeHtml(r[i] ?? "")}</td>`).join("")}</tr>`).join("\n")}\n  </tbody>\n</table>`; return { output, metrics: [["rows", body.length], ["columns", head.length]], warning: boundary }; }
  if (slug === "gizlilik-risk-kaydi-olusturucu") { const rows = lines(input).map((r) => { const [risk, l, impact, owner, control, residual] = r.split("|"); const score = num(l, risk, 1) * num(impact, risk, 1); return [risk, l, impact, score, score >= 15 ? "high" : score >= 8 ? "medium" : "low", owner, control, residual]; }); return { output: table([["risk", "likelihood", "impact", "score", "band", "owner", "control", "residual"], ...rows]), metrics: [["risks", rows.length], ["high", rows.filter((r) => r[4] === "high").length]], warning: boundary }; }
  if (slug === "veri-minimizasyonu-karar-matrisi") { const rows = lines(input).map((r) => { const [field, purpose, necessary, retention, alternative] = r.split("|"); const decision = necessary === "yes" && retention && retention !== "forever" ? "keep with controls" : necessary === "no" && alternative && alternative !== "none" ? "remove / use alternative" : "review"; return [field, purpose, necessary, retention, alternative, decision]; }); return { output: table([["field", "purpose", "necessary", "retention", "alternative", "decision"], ...rows]), metrics: [["fields", rows.length], ["review", rows.filter((r) => r[5] === "review").length]], warning: boundary }; }
  if (slug === "riza-kaydi-sablonu") { const c = pairs(input); const missing = ["purpose", "noticeVersion", "timestamp", "method", "withdrawal"].filter((k) => !c[k]); return { output: `${JSON.stringify({ recordType: "consent-evidence-draft", ...c, verification: { missing, note: "Confirm freely given, specific, informed, unambiguous choice and applicable law." } }, null, 2)}`, metrics: [["fields", Object.keys(c).length], ["missing", missing.length]], warning: boundary }; }
  if (slug === "dpia-on-eleme-sihirbazi") { const c = pairs(input); const signals = Object.entries(c).filter(([, v]) => /^(yes|true|evet)$/i.test(v)); const priority = signals.length >= 2 ? "DPIA review should be prioritised" : signals.length ? "document a privacy review" : "no listed high-risk signal, continue governance review"; return { output: `${table([["signal", "answer"], ...Object.entries(c)])}\n\nOutcome: ${priority}.\nThis screening cannot decide whether a DPIA is legally required.`, metrics: [["signals", Object.keys(c).length], ["positive", signals.length]], warning: boundary }; }
  if (slug === "saklama-suresi-son-tarih-hesaplayici") { const rows = lines(input).map((r) => { const [record, start, days, owner] = r.split("|"); const date = new Date(`${start}T00:00:00Z`); if (Number.isNaN(date.valueOf())) throw new Error(`Invalid date: ${start}`); date.setUTCDate(date.getUTCDate() + Math.floor(num(days, record, 0))); return [record, start, days, date.toISOString().slice(0, 10), owner]; }); return { output: table([["record", "clock starts", "days", "review/delete date", "owner"], ...rows]), metrics: [["records", rows.length]], warning: boundary }; }
  if (slug === "redaksiyon-tutarlilik-denetleyici") { const patterns = { email: /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, phone: /\+?\d(?:[ .-]*\d){8,}/g, reference: /\b[A-Z]{2,}-\d{3,}\b/g }; const findings = Object.entries(patterns).flatMap(([name, regex]) => [...secondary.matchAll(regex)].map((m) => [name, m[0], input.includes(m[0]) ? "unchanged from source" : "new/unknown"])); return { output: findings.length ? table([["type", "remaining value", "status"], ...findings]) : "✓ No built-in identifier pattern remains in the redacted text.", metrics: [["findings", findings.length]], warning: boundary }; }
  if (slug === "veri-siniflandirma-etiketleyici") { const signals = [["restricted", /(?:api[_ -]?key|token|password|secret|sk_(?:live|test)_)/i], ["confidential", /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|\+?\d(?:[ .-]*\d){8,}/], ["internal", /(?:team|plan|roadmap|internal)/i]] as const; const matches = signals.filter(([, r]) => r.test(input)); const level = matches[0]?.[0] ?? "public candidate"; return { output: `Suggested label: ${level}\nSignals: ${matches.map((m) => m[0]).join(", ") || "none"}\n\nClassification must be confirmed against your organisation's policy and context.`, metrics: [["signals", matches.length], ["label", level]], warning: boundary }; }
  if (slug === "ihlal-bildirim-zaman-cizelgesi") { const c = pairs(input), start = Date.parse(c.detected); if (Number.isNaN(start)) throw new Error("detected must be an ISO timestamp."); const rows = Object.entries(c).map(([name, value]) => { const ts = Date.parse(value); if (Number.isNaN(ts)) throw new Error(`${name} is not an ISO timestamp.`); return [name, new Date(ts).toISOString(), format((ts - start) / 3600000, 1)]; }); const latest = Math.max(...Object.values(c).map(Date.parse)); return { output: `${table([["event", "UTC time", "hours since detection"], ...rows])}\n\nElapsed at last recorded event: ${format((latest - start) / 3600000, 1)} hours. Applicable notification clocks require legal review.`, metrics: [["events", rows.length], ["elapsed hours", format((latest - start) / 3600000, 1)]], warning: boundary }; }
  if (slug === "cerez-envanteri-risk-siniflandirici") { const rows = lines(input).map((r) => { const [name, domain, duration, purpose] = r.split("|"); const third = domain && !domain.endsWith("bytequant.org"); const long = /(?:365|year)/i.test(duration); const risk = third && long ? "high review" : third || long ? "medium review" : "baseline review"; return [name, domain, duration, purpose, third ? "third-party" : "first-party", risk]; }); return { output: table([["name", "domain", "duration", "purpose", "party", "priority"], ...rows]), metrics: [["cookies", rows.length], ["high review", rows.filter((r) => r[5] === "high review").length]], warning: boundary }; }
  if (slug === "csp-kaynak-ifadesi-tester") { const directives = Object.fromEntries(input.split(";").map((d) => d.trim()).filter(Boolean).map((d) => { const [name, ...sources] = d.split(/\s+/); return [name, sources]; })); const url = new URL(secondary); const sources = directives["img-src"] ?? directives["default-src"] ?? []; const match = sources.some((s) => s === "*" || (s === "'self'" && url.hostname === "bytequant.org") || s === url.origin || (s.startsWith("*.") && url.hostname.endsWith(s.slice(1)))); return { output: `Selected source list: ${sources.join(" ") || "none"}\nURL: ${url.href}\nApproximate match: ${match}\nRisky wildcard: ${sources.includes("*")}\n\nThis helper does not implement the full CSP matching algorithm. Confirm in a browser and CSP evaluator.`, metrics: [["sources", sources.length], ["match", String(match)]], warning: boundary }; }
  if (slug === "sri-degeri-dogrulayici") { const match = /^sha256-([A-Za-z0-9+/=]+)$/.exec(secondary.trim()); if (!match) throw new Error("Integrity must use sha256-<base64>."); const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input))); let binary = ""; digest.forEach((b) => { binary += String.fromCharCode(b); }); const actual = btoa(binary); return { output: `Expected: ${match[1]}\nActual:   ${actual}\nMatch: ${actual === match[1]}\n\nGenerated attribute: sha256-${actual}`, metrics: [["match", String(actual === match[1])], ["bytes", new TextEncoder().encode(input).length]], warning: boundary }; }
  if (slug === "paket-adi-benzerlik-tarayicisi") { const trusted = lines(secondary); const rows = lines(input).map((candidate) => { const best = trusted.map((name) => [name, levenshtein(candidate, name)] as const).sort((a, b) => a[1] - b[1])[0]; return [candidate, best?.[0] ?? "—", best?.[1] ?? "—", best && best[1] > 0 && best[1] <= 2 ? "review possible typo" : best?.[1] === 0 ? "exact trusted name" : "no close trusted name"]; }); return { output: table([["candidate", "nearest trusted", "distance", "assessment"], ...rows]), metrics: [["candidates", rows.length], ["review", rows.filter((r) => r[3] === "review possible typo").length]], warning: boundary }; }
  if (slug === "punycode-domain-inceleyici") { const rows = lines(input).map((domain) => { const scripts = new Set([...domain].filter((c) => /\p{L}/u.test(c)).map((c) => /[A-Za-z]/.test(c) ? "Latin" : /[\u0370-\u03ff]/.test(c) ? "Greek" : /[\u0400-\u04ff]/.test(c) ? "Cyrillic" : "Other")); const flags = [domain.toLowerCase().includes("xn--") ? "punycode label" : "", scripts.size > 1 ? `mixed scripts: ${[...scripts].join("+")}` : "", /[\u2024\u3002\uff0e]/u.test(domain) ? "lookalike dot" : ""].filter(Boolean); return [domain, flags.join("; ") || "no listed signal"]; }); return { output: table([["domain", "review"], ...rows]), metrics: [["domains", rows.length], ["flagged", rows.filter((r) => r[1] !== "no listed signal").length]], warning: boundary }; }
  if (slug === "jwt-claim-politikasi-denetleyici") { const parts = input.trim().split("."); if (parts.length !== 3) throw new Error("JWT must have three segments."); const payload = safeJson(b64url(parts[1])) as Record<string, unknown>; const c = pairs(secondary), required = (c.required ?? "").split(",").filter(Boolean); const issues = required.filter((k) => !(k in payload)).map((k) => `missing required ${k}`); if (typeof payload.exp === "number" && payload.exp <= Date.now() / 1000) issues.push("token is expired"); if (typeof payload.nbf === "number" && payload.nbf > Date.now() / 1000) issues.push("token is not active yet"); ["aud", "iss"].forEach((k) => { if (c[k] && payload[k] !== c[k]) issues.push(`${k} mismatch`); }); return { output: `${JSON.stringify(payload, null, 2)}\n\nPOLICY REVIEW\n${issues.join("\n") || "✓ Listed claim policy passed."}\n\nSignature was NOT verified.`, metrics: [["claims", Object.keys(payload).length], ["issues", issues.length]], warning: boundary }; }
  if (slug === "ssh-yetkili-anahtar-inceleyici") { const [type, body, ...comment] = input.trim().split(/\s+/); if (!/^ssh-(?:ed25519|rsa)|^ecdsa-/.test(type) || !body) throw new Error("Expected an OpenSSH public key line."); const bytes = Uint8Array.from(atob(body), (ch) => ch.charCodeAt(0)); const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)); let bin = ""; digest.forEach((b) => { bin += String.fromCharCode(b); }); return { output: `Type: ${type}\nComment: ${comment.join(" ") || "none"}\nEncoded bytes: ${bytes.length}\nFingerprint: SHA256:${btoa(bin).replace(/=+$/u, "")}\n\nNo private-key material was requested or parsed.`, metrics: [["bytes", bytes.length], ["type", type]], warning: boundary }; }
  if (slug === "pem-blok-inceleyici") { const blocks = [...input.matchAll(/-----BEGIN ([A-Z0-9 ]+)-----\s*([A-Za-z0-9+/=\s]+?)\s*-----END \1-----/g)].map((m) => { const compact = m[2].replace(/\s+/g, ""); let bytes = 0, status = "valid Base64 body"; try { bytes = atob(compact).length; } catch { status = "invalid Base64 body"; } return [m[1], bytes, status]; }); if (!blocks.length) throw new Error("No matching PEM BEGIN/END block found."); return { output: table([["label", "decoded bytes", "body"], ...blocks]), metrics: [["blocks", blocks.length], ["invalid", blocks.filter((r) => r[2] !== "valid Base64 body").length]], warning: boundary }; }
  if (slug === "git-diff-sir-tarayicisi" || slug === "api-anahtari-format-on-kontrolu") { const candidates = slug.startsWith("git") ? lines(input).filter((r) => r.startsWith("+") && !r.startsWith("+++")) : [input]; const patterns = [/\bgh[pousr]_[A-Za-z0-9]{20,}\b/g, /\bAKIA[A-Z0-9]{16}\b/g, /\bsk_(?:live|test)_[A-Za-z0-9_-]{16,}\b/g, /(?:api[_-]?key|token|secret)\s*[:=]\s*['"][^'"]{12,}/gi]; const findings = candidates.flatMap((line, i) => patterns.flatMap((p) => [...line.matchAll(p)].map((m) => [i + 1, m[0].slice(0, 8) + "…", m[0].length]))); const unique = new Set(input).size, entropy = input.length ? Math.log2(Math.max(unique, 1)) * input.length : 0; return { output: `${findings.length ? table([["line", "redacted match", "length"], ...findings]) : "✓ No high-signal built-in pattern found."}\n\nLength: ${input.length}; character classes: ${unique}; upper-bound entropy signal: ${format(entropy, 1)} bits.\nRotate a real exposed secret; removing it from a later commit is insufficient.`, metrics: [["findings", findings.length], ["length", input.length]], warning: boundary }; }
  if (slug === "html-guvenli-atribut-denetleyici") { const findings = [...input.matchAll(/\son[a-z]+\s*=|(?:href|src)\s*=\s*["']\s*javascript:|target\s*=\s*["']_blank["'](?![^>]*rel\s*=\s*["'][^"']*noopener)/gi)].map((m) => [m.index ?? 0, m[0].trim()]); return { output: findings.length ? table([["character", "finding"], ...findings]) : "✓ No listed high-risk attribute pattern found.", metrics: [["findings", findings.length], ["characters", input.length]], warning: boundary }; }
  if (slug === "yuzde-dagilim-dengeleyici") {
    const entries = Object.entries(uniqueValues(input));
    const total = entries.reduce((sum, [, value]) => sum + Number(value), 0);
    if (entries.some(([, value]) => !value || Number(value) < 0) || !Number.isFinite(total) || total <= 0) {
      throw new Error("invalid-allocation");
    }
    const rows = entries.map(([name, value]) => [name, Number(value), format(Number(value) / total * 100, 4)]);
    const labels = [localized("Kalem", "Item", "Posten", "项目")[locale],
      translateGeneratedToken("original", locale), translateGeneratedToken("normalised %", locale)];
    const summary = localizeGeneratedOutput('Original total: ' + format(total, 4) + '; normalized total before display rounding: 100%.', locale);
    return { output: table([labels, ...rows]) + "\n\n" + summary, metrics: [["items", rows.length], ["original total", format(total)]], warning: boundary };
  }
  if (slug === "paket-birim-maliyet-karsilastirici") {
    const factors: Record<string, number> = { g: 1, kg: 1000, ml: 1, l: 1000, piece: 1 };
    const rows = lines(input).map((row) => {
      const [name, price, quantity, rawUnit] = row.split("|");
      const unit = rawUnit?.toLowerCase();
      const factor = factors[unit];
      if (!factor) throw new Error(`Unsupported unit ${rawUnit}; use g, kg, ml, l, or piece.`);
      const baseQuantity = num(quantity, `${name} quantity`, Number.EPSILON) * factor;
      const numericPrice = num(price, `${name} price`, 0);
      const unitPrice = numericPrice / baseQuantity;
      const basis = unit === "kg" || unit === "g" ? "per g" : unit === "l" || unit === "ml" ? "per ml" : "per piece";
      return { name, price: numericPrice, quantity: `${quantity} ${rawUnit}`, unitPrice, basis };
    }).sort((a, b) => a.unitPrice - b.unitPrice);
    return {
      output: table([["option", "price", "quantity", "unit price", "basis"], ...rows.map((row) => [row.name, format(row.price, 4), row.quantity, format(row.unitPrice, 6), row.basis])]),
      metrics: [["options", rows.length], ["lowest", rows[0]?.name ?? "—"]],
      warning: boundary,
    };
  }
  if (slug === "calisma-ucreti-esdegerlik-hesaplayici") { const c = pairs(input), weeks = num(c.weeks ?? "52", "weeks", 1), hours = num(c.hoursPerWeek ?? "40", "hoursPerWeek", 1); const annual = c.annual ? num(c.annual, "annual", 0) : c.monthly ? num(c.monthly, "monthly", 0) * 12 : c.hourly ? num(c.hourly, "hourly", 0) * weeks * hours : NaN; if (!Number.isFinite(annual)) throw new Error("Provide annual, monthly, or hourly."); return { output: `Annual: ${format(annual)}\nMonthly: ${format(annual / 12)}\nWeekly: ${format(annual / weeks)}\nHourly: ${format(annual / weeks / hours)}\n\nAssumptions: ${weeks} paid weeks × ${hours} paid hours/week.`, metrics: [["annual", format(annual)], ["hourly", format(annual / weeks / hours)]], warning: boundary }; }
  if (slug === "nakit-pisti-hesaplayici") { const c = pairs(input), usable = num(c.cash, "cash", 0) - num(c.buffer ?? "0", "buffer", 0), burn = num(c.monthlySpend, "monthlySpend", 0) - num(c.monthlyRevenue ?? "0", "monthlyRevenue", 0); const months = burn > 0 ? usable / burn : Infinity; return { output: `Usable cash after buffer: ${format(usable)}\nNet monthly burn: ${format(burn)}\nRunway: ${Number.isFinite(months) ? `${format(months, 2)} months` : "not declining under these assumptions"}\n\nModel excludes taxes, timing, one-off costs, restricted cash, and uncertainty.`, metrics: [["monthly burn", format(burn)], ["runway months", Number.isFinite(months) ? format(months) : "∞"]], warning: boundary }; }
  if (slug === "stok-yeniden-siparis-hesaplayici") { const c = pairs(input), demand = num(c.dailyDemand, "dailyDemand", 0), lead = num(c.leadDays, "leadDays", 0), safety = num(c.safetyStock ?? "0", "safetyStock", 0), stock = num(c.currentStock ?? "0", "currentStock", 0), point = demand * lead + safety; return { output: `Reorder point = daily demand × lead days + safety stock\n${format(demand)} × ${format(lead)} + ${format(safety)} = ${format(point)} units\nCurrent stock: ${format(stock)}\nAction under these assumptions: ${stock <= point ? "reorder threshold reached" : `${format(stock - point)} units above threshold`}`, metrics: [["reorder point", format(point)], ["current", format(stock)]], warning: boundary }; }
  if (slug === "oran-arastirmasi-orneklem-planlayici") { const c = pairs(input), confidence = num(c.confidence ?? "95", "confidence", 80), z = confidence >= 99 ? 2.576 : confidence >= 95 ? 1.96 : confidence >= 90 ? 1.645 : 1.282, e = num(c.margin, "margin", 0.01) / 100, p = num(c.proportion ?? "50", "proportion", 0) / 100; let n = z * z * p * (1 - p) / (e * e); const population = c.population ? num(c.population, "population", 1) : undefined; if (population) n = n / (1 + (n - 1) / population); return { output: `Estimated sample: ${Math.ceil(n)}\nFormula: z² × p(1-p) / e²${population ? " with finite-population correction" : ""}\nz=${z}; p=${p}; margin=${e}; population=${population ?? "not supplied"}`, metrics: [["sample", Math.ceil(n)], ["confidence", `${confidence}%`]], warning: boundary }; }
  if (slug === "guven-araligi-hesaplayici") { const c = pairs(input), mean = num(c.mean, "mean"), sd = num(c.sd, "sd", 0), n = num(c.n, "n", 2), confidence = num(c.confidence ?? "95", "confidence"), z = confidence >= 99 ? 2.576 : confidence >= 95 ? 1.96 : confidence >= 90 ? 1.645 : 1.282, margin = z * sd / Math.sqrt(n); return { output: `Approximate ${confidence}% z interval: [${format(mean - margin, 4)}, ${format(mean + margin, 4)}]\nMargin: ${format(margin, 4)}\nStandard error: ${format(sd / Math.sqrt(n), 4)}\n\nThis does not test distribution, sampling design, independence, or bias.`, metrics: [["lower", format(mean - margin)], ["upper", format(mean + margin)]], warning: boundary }; }
  if (slug === "toplanti-maliyeti-hesaplayici") { const c = pairs(input), duration = num(c.durationMinutes, "durationMinutes", 0), prep = num(c.preparationMinutes ?? "0", "preparationMinutes", 0), rates = Object.entries(c).filter(([k]) => !["durationMinutes", "preparationMinutes"].includes(k)).map(([name, rate]) => [name, num(rate, name, 0)] as const), hours = (duration + prep) / 60, rows = rates.map(([name, rate]) => [name, rate, hours, rate * hours]), total = rows.reduce((s, r) => s + Number(r[3]), 0); return { output: `${table([["participant", "hourly rate", "hours", "estimated cost"], ...rows])}\n\nTotal estimated labour cost: ${format(total)}`, metrics: [["participants", rows.length], ["total", format(total)]], warning: boundary }; }
  if (slug === "vardiya-kapsama-hesaplayici") { const rows = lines(input).map((r) => { const [time, required, available] = r.split("|"); const gap = num(available, time, 0) - num(required, time, 0); return [time, required, available, gap, gap < 0 ? "shortage" : gap > 0 ? "surplus" : "covered"]; }); return { output: table([["time", "required", "available", "net", "status"], ...rows]), metrics: [["periods", rows.length], ["shortages", rows.filter((r) => r[4] === "shortage").length]], warning: boundary }; }
  if (slug === "zaman-bloklama-plani") { const raw = lines(input), start = raw.shift() ?? "09:00", c = pairs(secondary || "break=10"), breakMinutes = num(c.break ?? "10", "break", 0); let cursor = new Date(`2000-01-01T${start}:00Z`).valueOf(); const rows = raw.map((r, index) => { const [task, duration, priority] = r.split("|"); const begin = new Date(cursor).toISOString().slice(11, 16); cursor += num(duration, task, 1) * 60000; const end = new Date(cursor).toISOString().slice(11, 16); cursor += breakMinutes * 60000; return [begin, end, task, priority, index < raw.length - 1 ? `${breakMinutes}m break after` : "—"]; }); return { output: table([["start", "end", "task", "priority", "transition"], ...rows]), metrics: [["blocks", rows.length], ["ends", new Date(cursor - breakMinutes * 60000).toISOString().slice(11, 16)]], warning: boundary }; }
  if (slug === "pomodoro-oturum-planlayici") { const c = pairs(input), focus = num(c.focus, "focus", 1), short = num(c.shortBreak, "shortBreak", 0), long = num(c.longBreak, "longBreak", 0), sessions = num(c.sessions, "sessions", 1), every = num(c.longEvery ?? "4", "longEvery", 1);
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(c.start) || sessions>1000 || ![sessions,every,short,long,focus].every(n=>Number.isInteger(n) && n<=1440)) throw new Error("invalid-session");
    const [hour,minute]=c.start.split(":").map(Number);
    let cursor = hour*60+minute;
    const stamp = () => String(Math.floor(cursor/60)%24).padStart(2,"0")+":"+String(cursor%60).padStart(2,"0")+(cursor>=1440?" (+"+Math.floor(cursor/1440)+")":"");
     const rows: Array<Array<string | number>> = []; for (let i = 1; i <= sessions; i += 1) { const start = stamp(); cursor += focus; rows.push([i, start, stamp(), "focus"]); if (i < sessions) { const pause = i % every === 0 ? long : short; cursor += pause; rows.push(["", rows.at(-1)?.[2] ?? "", stamp(), `${pause}m break`]); } } return { output: table([["session", "start", "end", "type"], ...rows]), metrics: [["focus sessions", sessions], ["ends", stamp()]], warning: boundary }; }
  if (slug === "etkinlik-kontrol-listesi-olusturucu") { const rows = lines(input).map((r) => r.split("|")).sort((a, b) => Date.parse(a[1]) - Date.parse(b[1])); return { output: rows.map((r) => `- [ ] ${r[1]} · ${r[0]} — owner: ${r[2] || "unassigned"}`).join("\n"), metrics: [["tasks", rows.length], ["unassigned", rows.filter((r) => !r[2]).length]], warning: boundary }; }
  if (slug === "embedding-parca-ortusme-planlayici") { const c = pairs(input), doc = num(c.documentTokens, "documentTokens", 1), chunk = num(c.chunkTokens, "chunkTokens", 1), overlap = num(c.overlapTokens, "overlapTokens", 0), metadata = num(c.metadataTokens ?? "0", "metadataTokens", 0); if (overlap >= chunk) throw new Error("overlapTokens must be below chunkTokens."); const count = Math.ceil(Math.max(1, doc - overlap) / (chunk - overlap)), embedded = count * (chunk + metadata), repeated = Math.max(0, (count - 1) * overlap); return { output: `Chunks: ${count}\nEffective step: ${chunk - overlap} tokens\nRepeated overlap: ${repeated} tokens\nEstimated embedded tokens including metadata: ${embedded}\nExpansion vs source: ${format(embedded / doc, 3)}×`, metrics: [["chunks", count], ["repeated", repeated]], warning: boundary }; }
  if (slug === "arac-cagrisi-json-dogrulayici") { const value = safeJson(input); if (!value || Array.isArray(value) || typeof value !== "object") throw new Error("Tool call must be a JSON object."); const v = value as Record<string, unknown>, c = pairs(secondary), issues: string[] = []; if (v.name !== c.name) issues.push(`name must equal ${c.name}`); if (!v.arguments || Array.isArray(v.arguments) || typeof v.arguments !== "object") issues.push("arguments must be an object"); const required = (c.required ?? "").split(",").filter(Boolean); required.forEach((k) => { if (!v.arguments || !(k in (v.arguments as Record<string, unknown>))) issues.push(`missing argument ${k}`); }); return { output: `${JSON.stringify(v, null, 2)}\n\n${issues.join("\n") || "✓ Tool-call shape satisfies the declared local contract."}`, metrics: [["required", required.length], ["issues", issues.length]], warning: boundary }; }
  if (slug === "doi-toplu-dogrulayici") { const normalized = lines(input).map((v) => v.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "").replace(/^doi:\s*/i, "").trim().toLowerCase()); const counts = new Map<string, number>(); normalized.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1)); const rows = normalized.map((v) => [v, /^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(v) ? "valid syntax" : "invalid syntax", counts.get(v)! > 1 ? "duplicate" : "unique", /^10\./.test(v) ? `https://doi.org/${encodeURI(v)}` : "—"]); return { output: table([["normalized DOI", "syntax", "set", "safe link"], ...rows]), metrics: [["records", rows.length], ["invalid", rows.filter((r) => r[1] === "invalid syntax").length], ["duplicates", rows.filter((r) => r[2] === "duplicate").length]], warning: boundary }; }
  if (slug === "literatur-eleme-karar-gunlugu") { const rows = lines(input).map((r) => r.split("|")); const ids = new Map<string, Set<string>>(); rows.forEach((r) => { if (!ids.has(r[0])) ids.set(r[0], new Set()); ids.get(r[0])!.add(r[1]); }); const output = rows.map((r) => [r[0], r[1] || "missing", r[2] || "missing", r[3] || "missing", ids.get(r[0])!.size > 1 ? "conflicting decisions" : !r[1] || !r[2] || !r[3] ? "incomplete" : "complete"]); return { output: table([["record", "decision", "reason", "reviewer", "status"], ...output]), metrics: [["records", rows.length], ["conflicts", output.filter((r) => r[4] === "conflicting decisions").length]], warning: boundary }; }
  if (slug === "kanit-tablosu-tekillestirici") { const rows = lines(input).map((r, i) => { const [doi, title, year] = r.split("|"); return { i: i + 1, doi: doi.toLowerCase(), title, year, key: doi ? `doi:${doi.toLowerCase()}` : `title:${words(title).join(" ")}:${year}` }; }); const groups = new Map<string, number[]>(); rows.forEach((r) => groups.set(r.key, [...(groups.get(r.key) ?? []), r.i])); const exact = [...groups].filter(([, ids]) => ids.length > 1); const fuzzy: string[] = []; rows.forEach((a, i) => rows.slice(i + 1).forEach((b) => { if (!a.doi && !b.doi && a.year === b.year && levenshtein(words(a.title).join(" "), words(b.title).join(" ")) <= 8) fuzzy.push(`${a.i}/${b.i}`); })); return { output: `Exact-key duplicate groups: ${exact.map(([k, ids]) => `${ids.join(", ")} (${k})`).join("; ") || "none"}\nFuzzy title candidates: ${fuzzy.join(", ") || "none"}\n\n${table([["row", "DOI", "title", "year"], ...rows.map((r) => [r.i, r.doi || "—", r.title, r.year])])}`, metrics: [["records", rows.length], ["exact groups", exact.length], ["fuzzy pairs", fuzzy.length]], warning: boundary }; }
  throw new Error(`Implementation missing for ${slug}`);
}

function validUtc(raw:string) {
  if (!/^\d{8}T\d{6}Z$/.test(raw)) return false;
  const iso=raw.replace(/^(....)(..)(..)T(..)(..)(..)Z$/, "$1-$2-$3T$4:$5:$6.000Z");
  const instant=new Date(iso);
  return Number.isFinite(instant.getTime()) && instant.toISOString()===iso;
}

function foldContentLines(text:string) {
  const encoder=new TextEncoder();
  return text.split("\r\n").map(line=>{
    let bytes=0, result="";
    for (const character of line) {
      const size=encoder.encode(character).length;
      if(bytes+size>75){ result+="\r\n ";bytes=1; }
      result+=character;
      bytes+=size;
    }
    return result;
  }).join("\r\n");
}

export async function runFrontierTool(slug: string, input: string, secondary = "", mode = "default", locale: Locale = "en"): Promise<Result> {
  if (slug === "prompt-negatif-kisit-denetleyici" || slug === "prompt-tutarlilik-senaryo-testi") return checkRequirements(input,locale);
  const result=await runFrontierToolCore(slug, input, secondary, mode, locale);
  // Translate headings in the tool, never the user’s column, allocation or step names.
  const preserveOutput = ["kisaltma-sozluk-cikarici", "csv-sutun-yeniden-adlandirici", "yuzde-dagilim-dengeleyici", "prompt-bagimlilik-grafi-cikarici"].includes(slug);
  const translated=localizeFrontierResult(result,locale,preserveOutput);
  if(slug==="ical-etkinlik-olusturucu" || slug==="vcard-kisi-karti-olusturucu") translated.output=foldContentLines(result.output);
  return translated;
}

const ui: Record<Locale, Record<string, string>> = {
  tr: { local: "Girdi yalnızca etkin tarayıcı sekmesinde işlenir.", demo: "Örnek veri yükle", clear: "Temizle", input: "İşlenecek veri", second: "Karşılaştırma veya kurallar", mode: "İşlem yönü", run: "Cihazımda çalıştır", running: "İşleniyor…", result: "Sonuç", copy: "Kopyala", download: "İndir", empty: "Aracı çalıştırdığınızda okunabilir sonuç burada görünecek.", done: "Tamamlandı", idle: "Hazır", error: "İşlem tamamlanamadı", expected: "Girdi rehberi", examplePrefix: "Örnek", purpose: "Bu araç ne yapar?", privacy: "Bu işlem tamamen cihazınızda gerçekleşti; girdi ByteQuant sunucusuna gönderilmedi.", jsonGuide: "Geçerli JSON kullanın; çift tırnakları ve kapanan parantezleri koruyun.", pairGuide: "Alanları formdan doldurun; ham metin kullanırsanız her ayarı ayrı satırda anahtar=değer biçiminde yazın.", pipeGuide: "Kayıtları satır düzenleyicide doldurun; ham metinde her kayıt ayrı satırda ve alanlar | ile ayrılmalıdır.", csvGuide: "İlk satır sütun adlarıdır; sonraki satırlar aynı sütun sırasını izler.", lineGuide: "Her kaydı veya öğeyi ayrı bir satıra yazın.", textGuide: "Metni olduğu gibi yazın; araç içeriği cihazınızda inceleyecek.", guided: "Rehberli form", raw: "Ham metin", addRow: "Satır ekle", removeRow: "Satırı kaldır", row: "Kayıt", optional: "İsteğe bağlı", guidedHelp: "Alanları tek tek doldurun; ByteQuant gerekli metin biçimini sizin için oluşturur." },
  en: { local: "Input is processed only in the active browser tab.", demo: "Load example", clear: "Clear", input: "Data to process", second: "Comparison or rules", mode: "Operation direction", run: "Run on my device", running: "Processing…", result: "Result", copy: "Copy", download: "Download", empty: "Run the tool to see a readable result here.", done: "Completed", idle: "Ready", error: "Could not complete the operation", expected: "Input guide", examplePrefix: "Example", purpose: "What does this tool do?", privacy: "This operation happened entirely on your device; input was not sent to ByteQuant servers.", jsonGuide: "Use valid JSON; keep double quotes and closing brackets balanced.", pairGuide: "Fill the fields in the form; in raw mode, put each setting on a separate key=value line.", pipeGuide: "Use the row editor; in raw mode, place each record on its own line and separate fields with |.", csvGuide: "The first row contains column names; following rows use the same column order.", lineGuide: "Write each record or item on a separate line.", textGuide: "Write or paste the text as-is; the tool will inspect it on your device.", guided: "Guided form", raw: "Raw text", addRow: "Add row", removeRow: "Remove row", row: "Record", optional: "Optional", guidedHelp: "Complete the fields one by one; ByteQuant builds the required text format for you." },
  de: { local: "Eingaben werden nur im aktiven Browser-Tab verarbeitet.", demo: "Beispiel laden", clear: "Leeren", input: "Zu verarbeitende Daten", second: "Vergleich oder Regeln", mode: "Vorgangsrichtung", run: "Auf meinem Gerät ausführen", running: "Verarbeitung…", result: "Ergebnis", copy: "Kopieren", download: "Herunterladen", empty: "Nach dem Ausführen erscheint hier ein lesbares Ergebnis.", done: "Abgeschlossen", idle: "Bereit", error: "Vorgang konnte nicht abgeschlossen werden", expected: "Eingabeleitfaden", examplePrefix: "Beispiel", purpose: "Was macht dieses Werkzeug?", privacy: "Der Vorgang fand vollständig auf Ihrem Gerät statt; Eingaben wurden nicht an ByteQuant gesendet.", jsonGuide: "Verwenden Sie gültiges JSON mit passenden Anführungszeichen und Klammern.", pairGuide: "Füllen Sie das Formular aus; im Rohmodus steht jede Einstellung in einer eigenen Schlüssel=Wert-Zeile.", pipeGuide: "Nutzen Sie den Zeileneditor; im Rohmodus steht jeder Datensatz in einer Zeile, Felder sind mit | getrennt.", csvGuide: "Die erste Zeile enthält Spaltennamen; weitere Zeilen folgen derselben Reihenfolge.", lineGuide: "Schreiben Sie jeden Datensatz oder Eintrag in eine eigene Zeile.", textGuide: "Fügen Sie den Text unverändert ein; das Werkzeug prüft ihn auf Ihrem Gerät.", guided: "Geführtes Formular", raw: "Rohtext", addRow: "Zeile hinzufügen", removeRow: "Zeile entfernen", row: "Datensatz", optional: "Optional", guidedHelp: "Füllen Sie die Felder einzeln aus; ByteQuant erzeugt daraus das erforderliche Textformat." },
  zh: { local: "输入仅在当前浏览器标签页中处理。", demo: "加载示例", clear: "清除", input: "待处理数据", second: "对照内容或规则", mode: "操作方向", run: "在设备上运行", running: "处理中…", result: "结果", copy: "复制", download: "下载", empty: "运行工具后，可读结果将显示在此处。", done: "已完成", idle: "就绪", error: "无法完成操作", expected: "输入指南", examplePrefix: "示例", purpose: "此工具的作用", privacy: "此操作完全在您的设备上完成；输入未发送到 ByteQuant 服务器。", jsonGuide: "请输入有效 JSON，并保持双引号和括号正确闭合。", pairGuide: "请逐项填写表单；使用原始模式时，每项设置单独一行，格式为 键=值。", pipeGuide: "请使用行编辑器；使用原始模式时，每条记录单独一行，字段以 | 分隔。", csvGuide: "第一行是列名，后续各行使用相同列顺序。", lineGuide: "每条记录或项目单独写一行。", textGuide: "直接输入或粘贴文本；工具将在设备上进行检查。", guided: "引导式表单", raw: "原始文本", addRow: "添加一行", removeRow: "删除此行", row: "记录", optional: "可选", guidedHelp: "逐项填写字段；ByteQuant 会为您生成工具所需的文本格式。" },
};

const friendlyFieldLabels: Record<string, Localized> = {
  annual: localized("Yıllık tutar", "Annual amount", "Jahresbetrag", "年度金额"), weeks: localized("Yıldaki hafta", "Weeks per year", "Wochen pro Jahr", "每年周数"), hoursPerWeek: localized("Haftalık saat", "Hours per week", "Stunden pro Woche", "每周小时"),
  cash: localized("Mevcut nakit", "Cash available", "Verfügbares Kapital", "可用现金"), monthlyRevenue: localized("Aylık gelir", "Monthly revenue", "Monatlicher Umsatz", "月收入"), monthlySpend: localized("Aylık gider", "Monthly spend", "Monatliche Ausgaben", "月支出"), buffer: localized("Korunacak tampon", "Reserved buffer", "Sicherheitspuffer", "预留缓冲"),
  dailyDemand: localized("Günlük talep", "Daily demand", "Tagesbedarf", "每日需求"), leadDays: localized("Tedarik süresi (gün)", "Lead time (days)", "Lieferzeit (Tage)", "交付周期（天）"), safetyStock: localized("Güvenlik stoğu", "Safety stock", "Sicherheitsbestand", "安全库存"), currentStock: localized("Mevcut stok", "Current stock", "Aktueller Bestand", "当前库存"),
  confidence: localized("Güven düzeyi (%)", "Confidence (%)", "Konfidenz (%)", "置信度（%）"), margin: localized("Hata payı (%)", "Margin of error (%)", "Fehlerspanne (%)", "误差范围（%）"), proportion: localized("Beklenen oran (%)", "Expected proportion (%)", "Erwarteter Anteil (%)", "预期比例（%）"), population: localized("Evren büyüklüğü", "Population size", "Grundgesamtheit", "总体规模"),
  mean: localized("Ortalama", "Mean", "Mittelwert", "均值"), sd: localized("Standart sapma", "Standard deviation", "Standardabweichung", "标准差"), n: localized("Örneklem büyüklüğü", "Sample size", "Stichprobengröße", "样本量"),
  durationMinutes: localized("Toplantı süresi (dk)", "Meeting duration (min)", "Besprechungsdauer (Min.)", "会议时长（分钟）"), preparationMinutes: localized("Hazırlık süresi (dk)", "Preparation (min)", "Vorbereitung (Min.)", "准备时间（分钟）"),
  start: localized("Başlangıç", "Start", "Beginn", "开始"), end: localized("Bitiş", "End", "Ende", "结束"), title: localized("Başlık", "Title", "Titel", "标题"), location: localized("Konum", "Location", "Ort", "地点"), description: localized("Açıklama", "Description", "Beschreibung", "说明"),
  focus: localized("Odak süresi (dk)", "Focus length (min)", "Fokusdauer (Min.)", "专注时长（分钟）"), shortBreak: localized("Kısa mola (dk)", "Short break (min)", "Kurze Pause (Min.)", "短休息（分钟）"), longBreak: localized("Uzun mola (dk)", "Long break (min)", "Lange Pause (Min.)", "长休息（分钟）"), sessions: localized("Oturum sayısı", "Sessions", "Sitzungen", "会话数"), longEvery: localized("Uzun mola sıklığı", "Long break every", "Lange Pause nach", "长休息间隔"),
  documentTokens: localized("Belge token sayısı", "Document tokens", "Dokument-Token", "文档 token 数"), chunkTokens: localized("Parça boyutu", "Chunk size", "Blockgröße", "分块大小"), overlapTokens: localized("Örtüşme", "Overlap", "Überlappung", "重叠"), metadataTokens: localized("Meta veri tokenı", "Metadata tokens", "Metadaten-Token", "元数据 token 数"),
};

const pipeFieldLabels: Record<string, Localized[]> = {
  "prompt-ornek-denge-analizoru": [localized("Sınıf", "Class", "Klasse", "类别"), localized("Senaryo türü", "Case type", "Szenariotyp", "场景类型"), localized("Örnek girdi", "Example input", "Beispieleingabe", "示例输入"), localized("Beklenen çıktı", "Expected output", "Erwartete Ausgabe", "预期输出")],
  "prompt-rubrik-puanlayici": [localized("Ölçüt", "Criterion", "Kriterium", "标准"), localized("Ağırlık", "Weight", "Gewicht", "权重"), localized("Puan", "Score", "Punktzahl", "得分")],
  "gizlilik-risk-kaydi-olusturucu": [localized("Risk", "Risk", "Risiko", "风险"), localized("Olasılık", "Likelihood", "Wahrscheinlichkeit", "可能性"), localized("Etki", "Impact", "Auswirkung", "影响"), localized("Sorumlu", "Owner", "Verantwortlich", "负责人"), localized("Kontrol", "Control", "Kontrolle", "控制措施"), localized("Kalan risk", "Residual risk", "Restrisiko", "剩余风险")],
  "veri-minimizasyonu-karar-matrisi": [localized("Veri alanı", "Data field", "Datenfeld", "数据字段"), localized("Amaç", "Purpose", "Zweck", "目的"), localized("Gerekli mi?", "Necessary?", "Erforderlich?", "是否必要"), localized("Saklama", "Retention", "Aufbewahrung", "保留期限"), localized("Alternatif", "Alternative", "Alternative", "替代方案")],
  "saklama-suresi-son-tarih-hesaplayici": [localized("Kayıt", "Record", "Datensatz", "记录"), localized("Başlangıç tarihi", "Start date", "Startdatum", "开始日期"), localized("Gün", "Days", "Tage", "天数"), localized("Sorumlu", "Owner", "Verantwortlich", "负责人")],
  "cerez-envanteri-risk-siniflandirici": [localized("Çerez adı", "Cookie name", "Cookie-Name", "Cookie 名称"), localized("Alan adı", "Domain", "Domain", "域名"), localized("Süre", "Duration", "Dauer", "期限"), localized("Amaç", "Purpose", "Zweck", "目的")],
  "paket-birim-maliyet-karsilastirici": [localized("Seçenek", "Option", "Option", "选项"), localized("Fiyat", "Price", "Preis", "价格"), localized("Miktar", "Quantity", "Menge", "数量"), localized("Birim", "Unit", "Einheit", "单位")],
  "vardiya-kapsama-hesaplayici": [localized("Saat", "Time", "Zeit", "时间"), localized("Gerekli kişi", "Required people", "Benötigte Personen", "所需人数"), localized("Mevcut kişi", "Available people", "Verfügbare Personen", "可用人数")],
  "zaman-bloklama-plani": [localized("Görev", "Task", "Aufgabe", "任务"), localized("Süre (dk)", "Duration (min)", "Dauer (Min.)", "时长（分钟）"), localized("Öncelik", "Priority", "Priorität", "优先级")],
  "etkinlik-kontrol-listesi-olusturucu": [localized("Görev", "Task", "Aufgabe", "任务"), localized("Tarih/saat", "Date/time", "Datum/Zeit", "日期/时间"), localized("Sorumlu", "Owner", "Verantwortlich", "负责人")],
  "literatur-eleme-karar-gunlugu": [localized("Kayıt kimliği", "Record ID", "Datensatz-ID", "记录 ID"), localized("Karar", "Decision", "Entscheidung", "决定"), localized("Gerekçe", "Reason", "Begründung", "理由"), localized("İnceleyen", "Reviewer", "Prüfperson", "审核人")],
  "kanit-tablosu-tekillestirici": [localized("DOI", "DOI", "DOI", "DOI"), localized("Başlık", "Title", "Titel", "标题"), localized("Yıl", "Year", "Jahr", "年份")],
};

function friendlyFieldName(key: string, locale: Locale) {
  if (friendlyFieldLabels[key]) return friendlyFieldLabels[key][locale];
  const spaced = key.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").trim();
  return spaced ? spaced[0].toLocaleUpperCase(locale === "tr" ? "tr-TR" : undefined) + spaced.slice(1) : key;
}

function parseEditablePairs(template: string, value: string) {
  const templateRows = lines(template).filter((line) => line.includes("="));
  const current = new Map(lines(value).filter((line) => line.includes("=")).map((line) => [line.slice(0, line.indexOf("=")).trim(), line.slice(line.indexOf("=") + 1)]));
  return templateRows.map((line) => {
    const index = line.indexOf("="); const key = line.slice(0, index).trim();
    return { key, placeholder: line.slice(index + 1), value: current.get(key) ?? "" };
  });
}

function GuidedFrontierInput({ slug, locale, value, template, kind, invalid, labelledBy, describedBy, onChange }: { slug: string; locale: Locale; value: string; template: string; kind: string; invalid: boolean; labelledBy?: string; describedBy: string; onChange: (value: string) => void }) {
  const t = ui[locale];
  const supportsPairs = kind === "key=value";
  const supportsRows = / fields$/u.test(kind);
  const [preferForm, setGuided] = useState(true);
  const pairFields = supportsPairs ? parseEditablePairs(template, value) : [];
  const columnCount = supportsRows ? Math.max(2, Number.parseInt(kind, 10) || (template.split(/\r?\n/u)[0]?.split("|").length ?? 2)) : 0;
  const placeholders = supportsRows ? (template.split(/\r?\n/u).find((row) => row.trim()) ?? "").split("|").map((cell) => cell.trim()) : [];
  const rawRows = supportsRows && value ? value.split(/\r?\n/u).filter(row => row.trim()) : [];
  const currentRows = rawRows.length > 200 ? [] : rawRows.map(row => {
    const cells = row.split("|");
    return Array.from({ length: columnCount }, (_, index) => cells[index] ?? "");
  });
  // Never discard extra keys, duplicate keys or columns when switching from raw input.
  const keys = supportsPairs ? lines(value).map(row => row.split("=", 1)[0].trim()) : [];
  const canEdit = supportsRows
    ? rawRows.length <= 200 && rawRows.every(row => row.split("|").length <= columnCount)
    : supportsPairs && new Set(keys).size === keys.length && keys.every(key => pairFields.some(field => field.key === key)) && lines(value).every(row => row.includes("="));
  const guided = preferForm && canEdit;
  const rowFields = currentRows.length ? currentRows : [Array.from({ length: columnCount }, () => "")];
  const columns = pipeFieldLabels[slug] ?? Array.from({ length: columnCount }, (_, index) => localized(`Alan ${index + 1}`, `Field ${index + 1}`, `Feld ${index + 1}`, `字段 ${index + 1}`));
  const columnStyle = { "--frontier-columns": columnCount } as CSSProperties;
  const setPair = (key: string, next: string) => {
    const nextFields = pairFields.map((field) => field.key === key ? { ...field, value: next } : field);
    onChange(nextFields.filter((field) => field.value.trim()).map((field) => `${field.key}=${field.value}`).join("\n"));
  };
  const setRows = (rows: string[][]) => onChange(rows.map(row => row.join("|")).join("\n"));
  return <div className="frontier-input-editor" data-guided-input={supportsPairs ? "key-value" : supportsRows ? "rows" : "raw"}>
    {(supportsPairs || supportsRows) && <div className="frontier-input-switch"><div><strong>{guided ? t.guided : t.raw}</strong><small>{guided ? t.guidedHelp : kind === "key=value" ? t.pairGuide : t.pipeGuide}</small></div><div role="group" aria-label={`${t.guided} / ${t.raw}`}><button type="button" disabled={!canEdit} className={guided ? "active" : ""} aria-pressed={guided} onClick={() => setGuided(true)}>{t.guided}</button><button type="button" className={!guided ? "active" : ""} aria-pressed={!guided} onClick={() => setGuided(false)}>{t.raw}</button></div></div>}
    {guided && supportsPairs && <div className="frontier-guided-fields">{pairFields.map((field) => <label key={field.key}><span>{friendlyFieldName(field.key, locale)} <code>{field.key}</code></span><input aria-invalid={invalid} aria-describedby={describedBy} value={field.value} placeholder={field.placeholder} onChange={(event) => setPair(field.key, event.target.value)} /></label>)}</div>}
    {guided && supportsRows && <div className="frontier-row-editor" style={columnStyle}><div className="frontier-row-head">{columns.slice(0, columnCount).map((label, index) => <span key={index}>{label[locale]}</span>)}<span aria-hidden="true" /></div>{rowFields.map((row, rowIndex) => <div className="frontier-editable-row" key={rowIndex}><strong>{t.row} {rowIndex + 1}</strong>{row.map((cell, columnIndex) => <label key={columnIndex}><span>{columns[columnIndex]?.[locale] ?? `${t.row} ${columnIndex + 1}`}</span><input aria-invalid={invalid} aria-describedby={describedBy} value={cell} placeholder={placeholders[columnIndex] ?? ""} onChange={(event) => { const next = rowFields.map((item) => [...item]); if (event.target.value.includes("|")) setGuided(false); next[rowIndex][columnIndex] = event.target.value; setRows(next); }} /></label>)}<button type="button" aria-label={`${t.removeRow} ${rowIndex + 1}`} title={t.removeRow} disabled={rowFields.length === 1} onClick={() => setRows(rowFields.filter((_, index) => index !== rowIndex))}>×</button></div>)}<button type="button" className="frontier-add-row" onClick={() => setRows([...rowFields, Array.from({ length: columnCount }, () => "")])}><span aria-hidden="true">+</span>{t.addRow}</button></div>}
    <textarea hidden={guided && (supportsPairs || supportsRows)} aria-labelledby={labelledBy} aria-describedby={describedBy} aria-invalid={invalid} data-agent-input data-agent-key="input" value={value} rows={10} maxLength={200000} onChange={(event) => onChange(event.target.value)} spellCheck={false} />
  </div>;
}

function exampleLine(value: string) {
  const line = value.split(/\r?\n/u).find((item) => item.trim())?.trim() ?? "—";
  return line.length > 120 ? `${line.slice(0, 117)}…` : line;
}

// An equals sign inside SQL, HTML, a header or a query belongs to the input.
const inputFormats: Record<string, { kind: string; text: Localized }> = {
  "sql-parametre-listesi-olusturucu": { kind: "SQL", text: localized(
    "Değerleri gizleyip :tenant, $1 veya ? yer tutucularını bırakın.",
    "Remove literal values and keep placeholders such as :tenant, $1 or ?.",
    "Werte entfernen und Platzhalter wie :tenant, $1 oder ? stehen lassen.",
    "移除实际值，保留 :tenant、$1 或 ? 等占位符。") },
  "accept-language-ayristirici": { kind: "Accept-Language", text: localized(
    "Başlık adını atlayın. Dilleri virgülle ayırın ve q için ondalık nokta kullanın.",
    "Paste the header value only. Separate languages with commas and use a decimal point for q.",
    "Nur den Headerwert einfügen. Sprachen durch Kommas trennen, für q einen Dezimalpunkt verwenden.",
    "只粘贴标头值。语言之间用英文逗号分隔，q 值使用小数点。") },
  "http-link-basligi-ayristirici": { kind: "Link", text: localized(
    "Link başlığının değerini yapıştırın. Adresin çevresindeki < > işaretlerini ve rel bilgisini koruyun.",
    "Paste the Link header value, keeping the angle brackets around URLs and the rel parameters.",
    "Den Wert des Link-Headers mit spitzen Klammern um URLs und den rel-Parametern einfügen.",
    "粘贴 Link 标头值，保留网址两侧的尖括号和 rel 参数。") },
  "html-guvenli-atribut-denetleyici": { kind: "HTML", text: localized(
    "Etiketleri öznitelikleriyle birlikte yapıştırın. Yalnızca sayfadaki görünen metin yeterli olmaz.",
    "Include tags and their attributes. Visible page text alone leaves out the attributes.",
    "Tags samt Attributen einfügen. Im sichtbaren Seitentext fehlen die Attribute.",
    "请连同属性一起粘贴 HTML 标签。页面显示的文字不包含属性。") },
  "cok-degerli-sorgu-json-donusturucu": { kind: "URL", text: localized(
    "Adresin ? işaretinden sonraki kısmını girin. Tekrarlanan anahtarları koruyun.",
    "Paste the part after the question mark, keeping repeated keys.",
    "Den Teil nach dem Fragezeichen samt wiederholten Schlüsseln einfügen.",
    "粘贴问号后的查询串，保留重复的键。") },
};

function inputGuide(value: string, t: Record<string, string>, slug = "", locale: Locale = "en") {
  const format = inputFormats[slug];
  if (format) return { text: format.text[locale], kind: format.kind, example: exampleLine(value) };
  const trimmed = value.trim();
  const first = exampleLine(value);
  let json = false;
  if (/^[\[{]/u.test(trimmed)) try { JSON.parse(trimmed); json = true; } catch { json = false; }
  if (json) return { text: t.jsonGuide, kind: "JSON", example: first };
  const firstLines = lines(value).slice(0, 8);
  if (firstLines.length && firstLines.every((line) => /^[^=\s][^=]*=/.test(line))) {
    const keys = firstLines.map((line) => line.slice(0, line.indexOf("=")).trim()).filter(Boolean);
    return { text: t.pairGuide, kind: "key=value", example: keys.join(" · ") };
  }
  if (first.includes("|")) return { text: t.pipeGuide, kind: `${first.split("|").length} fields`, example: first };
  if (/[,;\t]/u.test(first) && firstLines.length > 1) return { text: t.csvGuide, kind: "CSV", example: first };
  if (firstLines.length > 1) return { text: t.lineGuide, kind: "lines", example: first };
  return { text: t.textGuide, kind: "text", example: first };
}

export function frontierGuidedInputKind(slug: string): "key-value" | "rows" | "raw" {
  const kind = inputGuide(frontierDemos[slug]?.input ?? "", ui.en, slug).kind;
  if (kind === "key=value") return "key-value";
  if (/ fields$/u.test(kind)) return "rows";
  return "raw";
}

function QueryRoundTripExample({ locale }: { locale: Locale }) {
  const worked = {
    "tr": {
      "title": "Tekrarlı filtreleri ve boş değeri kontrol edin",
      "prep": "Sorgu → JSON yönünü seçin. Form açıksa Ham metin’e geçip aşağıdaki sorguyu girin; tam web adresini yapıştırmayın.",
      "check": "topic iki değerli bir dizi, slot ise boş bir metin olmalı. %2B gerçek artı işaretini, kodlanmamış + boşluğu temsil eder.",
      "limit": "JSON → sorgu yönünde topic değerleri birlikte yazılır ve slot= sonda kalır. Farklı anahtarların araya girme sırası değişebilir. Sıra önemliyse ilk sorguyu saklayın."
    },
    "en": {
      "title": "Check repeated filters and a blank value",
      "prep": "Select Query → JSON. If the guided form is open, switch to Raw text and enter only the query below, not the full web address.",
      "check": "topic must be an array with two values; slot must be an empty string. %2B represents a literal plus, while an unescaped + becomes a space.",
      "limit": "In JSON → query mode the topic values are written together, followed by slot=. The original interleaving of different names can change. Keep the initial query if that order matters."
    },
    "de": {
      "title": "Wiederholte Filter und einen leeren Wert prüfen",
      "prep": "Wählen Sie Abfrage → JSON. Falls das geführte Formular offen ist, wechseln Sie zu Rohtext und geben nur den folgenden Query-String ein, nicht die vollständige Webadresse.",
      "check": "topic muss eine Liste mit zwei Werten sein; slot muss eine leere Zeichenfolge sein. %2B steht für ein Pluszeichen, ein nicht kodiertes + dagegen für ein Leerzeichen.",
      "limit": "Im Modus JSON → Abfrage werden die topic-Werte zusammen ausgegeben und slot= folgt am Ende. Die ursprüngliche Abfolge verschiedener Parameternamen kann sich ändern. Bewahren Sie die erste Abfrage auf, wenn diese Reihenfolge wichtig ist."
    },
    "zh": {
      "title": "检查重复参数和空值",
      "prep": "选择“查询串 → JSON”。如果当前显示引导表单，请切换至“原始文本”，只粘贴下面的查询串，不要粘贴完整网址。",
      "check": "topic 应为包含两个值的数组，slot 应为空字符串。%2B 代表真正的加号，而未编码的 + 会变成空格。",
      "limit": "切换到“JSON → 查询串”后，topic 的值会排在一起，slot= 在末尾。不同参数原本交错的顺序可能改变。如果这个顺序有意义，请保留原查询串。"
    }
  }[locale];
  return <section className="frontier-format" aria-labelledby="query-round-trip-heading"><h3 id="query-round-trip-heading">{worked.title}</h3><p>{worked.prep}</p><code>?topic=ice%2Brock<wbr />&amp;slot=<wbr />&amp;topic=moon+orbit</code><p>{worked.check}</p><code>{'{"topic":["ice+rock","moon orbit"],'}<wbr />{'"slot":""}'}</code><p>{worked.limit}</p><code>topic=ice%2Brock<wbr />&amp;topic=moon+orbit<wbr />&amp;slot=</code></section>;
}

export function FrontierWorkbench({ slug, locale }: { slug: string; locale: Locale }) {
  const t = ui[locale], demo = sampleInputs(slug, locale, frontierDemos[slug] ?? { input: "" }), tool = getTool(slug);
  const primaryInputLabelId = `${slug}-input-label`;
  const options = useMemo(() => modeOptions[slug] ?? [], [slug]);
  const secondaryGuide = useMemo(() => inputGuide(demo.secondary ?? "", t), [demo.secondary, t]);
  const [input, setInput] = useState(""); const [secondary, setSecondary] = useState(""); const [mode, setMode] = useState(options[0]?.[0] ?? "default"); const [output, setOutput] = useState(""); const [metrics, setMetrics] = useState<Array<[string, string | number]>>([]); const [warning, setWarning] = useState(""); const [state, setState] = useState<"idle" | "busy" | "success" | "error">("idle"); const [message, setMessage] = useState("");
  const primaryGuide = useMemo(() => mode === "json-query"
    ? inputGuide('{"tag":["privacy","local"],"lang":"tr"}', t)
    : inputGuide(demo.input, t, slug, locale), [demo.input, t, slug, locale, mode]);
  const resetResult = () => { setOutput(""); setMetrics([]); setWarning(""); setState("idle"); setMessage(""); };
  const loadDemo = () => { if (mode === "json-query") { setInput(primaryGuide.example); resetResult(); return; } setInput(demo.input); setSecondary(demo.secondary ?? ""); setMode(demo.mode ?? options[0]?.[0] ?? "default"); resetResult(); };
  async function run() {
    if (state === "busy") return;
    setState("busy");
    setMessage(t.running);
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    try {
      const payload = / fields$/u.test(primaryGuide.kind) ? input.split(/\r?\n/u).filter(row => /[^\s|]/u.test(row)).join("\n") : input;
      if (!payload.trim()) throw new Error(locale === "tr" ? "Önce bir girdi yazın veya örneği yükleyin." : locale === "de" ? "Geben Sie zuerst Daten ein oder laden Sie das Beispiel." : locale === "zh" ? "请先输入数据或加载示例。" : "Enter input or load the example first.");
      if (dualSlugs.has(slug) && !secondary.trim()) throw new Error(locale === "tr" ? "Bu araç için ikinci alan da gereklidir." : locale === "de" ? "Dieses Werkzeug benötigt auch das zweite Feld." : locale === "zh" ? "此工具还需要填写第二个字段。" : "This tool also requires the second field.");
      const result = await runFrontierTool(slug, payload.slice(0, 200_000), secondary.slice(0, 100_000), mode, locale);
      setOutput(result.output); setMetrics(result.metrics ?? []); setWarning(result.warning ?? ""); setState("success"); setMessage(t.done);
    } catch (error) {
      setOutput(""); setMetrics([]); setWarning(""); setState("error"); setMessage(`${t.error}: ${localizeFrontierError(error, locale)}`);
    }
  }
  async function copy() { if (!output) return; try { await navigator.clipboard.writeText(output); setMessage(t.done); } catch { setState("error"); setMessage(t.error); } }
  function download() {
    if (!output) return;
    try {
      const [ext,mime]=slug==="ical-etkinlik-olusturucu"?["ics","text/calendar"]:slug==="vcard-kisi-karti-olusturucu"?["vcf","text/vcard"]:["txt","text/plain"];
      const url = URL.createObjectURL(new Blob([output], { type: mime+";charset=utf-8" }));
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = `bytequant-${slug}.${ext}`; anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 0); setMessage(t.done);
    } catch { setState("error"); setMessage(t.error); }
  }
  const updateInput = (value: string) => { setInput(value); resetResult(); };
  return <section className="workbench precision-workbench frontier-workbench" data-workbench-quality="stage-3" aria-busy={state === "busy"} aria-label={tool?.title[locale] ?? t.result}>
    <div className="workbench-bar"><span className="local-status"><i />{t.local}<small>{tool?.title[locale]}</small></span><div className="workbench-bar-actions"><button type="button" className="demo-button" onClick={loadDemo} disabled={state === "busy"}>{t.demo}</button><button type="button" className="ghost-button" disabled={state === "busy"} onClick={() => { setInput(""); setSecondary(""); resetResult(); }}>{t.clear}</button></div></div>
    <div className="workbench-grid">
      <div className="workbench-inputs" data-agent-contract={dualSlugs.has(slug) ? "dual-text-v1" : "single-text-v1"}>
        <div className="field-label"><span id={primaryInputLabelId}>{tool?.title[locale]} · {t.input}</span><GuidedFrontierInput slug={slug} locale={locale} value={input} template={demo.input} kind={primaryGuide.kind} invalid={state === "error"} labelledBy={primaryInputLabelId} describedBy={`${slug}-input-format`} onChange={updateInput} /><span className="frontier-format" id={`${slug}-input-format`}><span className="frontier-format-head"><b>{t.expected}</b><i>{primaryGuide.kind}</i></span><span>{primaryGuide.text}</span><code>{t.examplePrefix}: {primaryGuide.example}</code></span><small className="field-counter">{input.length.toLocaleString()} / 200,000</small></div>
        {dualSlugs.has(slug) && <label className="field-label"><span>{t.second}</span><textarea aria-describedby={`${slug}-secondary-format`} aria-invalid={state === "error"} aria-errormessage={state === "error" ? `${slug}-error` : undefined} data-agent-input data-agent-key="secondary" value={secondary} rows={6} maxLength={100000} onChange={(event) => { setSecondary(event.target.value); resetResult(); }} spellCheck={false} /><span className="frontier-format" id={`${slug}-secondary-format`}><span className="frontier-format-head"><b>{t.expected}</b><i>{secondaryGuide.kind}</i></span><span>{secondaryGuide.text}</span><code>{t.examplePrefix}: {secondaryGuide.example}</code></span></label>}
        {options.length > 0 && <label className="field-label compact-field"><span>{t.mode}</span><select data-agent-mode value={mode} onChange={(event) => { setMode(event.target.value); resetResult(); }}>{options.map(([value, label]) => <option key={value} value={value}>{label[locale]}</option>)}</select></label>}
        <button type="button" className="primary-button run-button" data-agent-run disabled={state === "busy"} onClick={() => void run()}>{state === "busy" ? t.running : t.run}<span aria-hidden="true"> →</span></button>
      </div>
      <div className="result-panel" aria-live="polite" aria-atomic="false" aria-busy={state === "busy"}>
        <div className="result-header"><span>{t.result}<small className="frontier-state" data-state={state}>{state === "busy" ? t.running : state === "success" ? t.done : state === "error" ? t.error : t.idle}</small></span><div className="output-actions"><button type="button" disabled={!output || state === "busy"} onClick={() => void copy()}>{t.copy}</button><button type="button" disabled={!output || state === "busy"} onClick={download}>{slug==="ical-etkinlik-olusturucu"?".ics ↓":slug==="vcard-kisi-karti-olusturucu"?".vcf ↓":t.download}</button></div></div>
        {metrics.length > 0 && <div className="metric-strip" aria-label={t.result}>{metrics.map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>}
        <StructuredToolOutput output={output} empty={t.empty} />
        {slug === "cok-degerli-sorgu-json-donusturucu" && <QueryRoundTripExample locale={locale} />}
        {warning && <ToolNotice locale={locale} notice={{ kind: "warning", text: warning }} />}
        {state === "error" && <div id={`${slug}-error`}><ToolNotice locale={locale} notice={{ kind: "error", text: message }} /></div>}
        {state === "success" && <div className="workbench-trust-card"><span aria-hidden="true">✓</span><p>{t.privacy}</p></div>}
      </div>
    </div>
  </section>;
}
