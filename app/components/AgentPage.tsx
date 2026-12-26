import { ReadingQuestions } from "./ReadingQuestions";
import "./AgentReadingDesk.css";
import { AgentOrbit } from "./AgentOrbit";
import { ModelSources } from "./ModelSources";
import Link from "next/link";
import { absoluteUrl, languageTag, organizationId, pathFor, siteUrl, websiteId, type Locale } from "../lib/site";
import { AgentConversation } from "./AgentConversation";
import { AgentVisualStudioLoader } from "./AgentVisualStudioLoader";
import { SchemaScript } from "./SchemaScript";
import { SiteShell } from "./SiteShell";

const content = {
  tr: {
    eyebrow: "BYTEQUANT AI · CİHAZINIZDA ÇALIŞIR",
    title: "Sohbet edin; gerektiğinde araçları sizin için işe koysun",
    intro: "Günlük bir soru sorun, bir işi anlatın veya görselinizi cihazınızda düzenleyin. ByteQuant AI bağlamı hatırlar, uygun araçları seçer ve desteklenen işlemleri aynı ekranda tamamlar. Daha doğal konuşma için cihazınıza uygun açık kaynak model yalnız onayınızla hazırlanır.",
    start: "Sohbete başla", visual: "Görsel düzenle", workspace: "Görsel akış kur",
    steps: [["1", "Anlat", "Hedefi ve varsa örnek veriyi kendi cümlelerinizle yazın."], ["2", "Planı görün", "Araçları, sırayı ve güvenlik notlarını kontrol edin."], ["3", "Devam edin", "Metin akışı otomatik tamamlansın veya doldurulmuş aracı açın."]],
    howTitle: "Hangi yanıt nereden geliyor?", howIntro: "İsterseniz hızlı hesaplarla başlayın. Kaynağı belirli bir bilgi veya daha serbest bir yanıt gerektiğinde diğer seçenekleri kullanın.",
    cards: [["01", "Hızlı Mod", "Bir tarihi, oranı veya ölçüyü yazın. Uygun hesaplar model indirmeden yapılır."], ["02", "Web araştırması", "“Kutup ışıkları nedir?” diye sorun. Özetin yanındaki numaralar sizi ilgili kaynağa götürür."], ["03", "Yerel Qwen", "Desteklenen tarayıcılarda GPU ya da CPU ile taslak hazırlayın. Model yanıtını kaynakla karşılaştırın."], ["04", "Dosya ve araçlar", "Metni ekleyin veya dosya türünü söyleyin. Hangi verinin işleneceğine siz karar verin."]],
    privacyTitle: "Sohbet ve web araştırması",
    privacy: ["Web araması varsayılan olarak açıktır. Hızlı Mod’un yanıtlayamadığı uygun sorularda veya arama istediğinizde konu ve IP adresiniz Wikipedia, Wikidata, Crossref ve konuya göre Open Library, OpenAlex, Europe PMC ya da Stack Overflow ile paylaşılır. Küresel deprem listesi USGS’den sorgu metni gönderilmeden alınır. Hava için MET Norway’e şehir merkezi koordinatları, kur için Frankfurter’a para birimi kodları ve tarih iletilir. Bu hizmetler IP adresini de görür. Ekler ve önceki konuşmalar gönderilmez. Arama terimine özel bilgi eklemeyin. Web menüsünden “Yalnızca cihaz”ı seçerek aramayı kapatabilirsiniz.", "Planlama, otomasyon ve cihaz içi model çıkarımı hedef metnini veya araç girdisini ByteQuant sunucusuna göndermez.", "Kısa konuşma belleği yalnızca açık sekmenin sessionStorage alanında tutulur.", "İsteğe bağlı açık kaynak model dosyaları yalnız onayınızla indirilir; sohbet içeriği indirme isteğine eklenmez.", "AI yanıtları hata yapabilir; hukuki, tıbbi, güvenlik veya kimlik doğrulama kararı değildir."],
    faq: [["Ne zaman web’e bakar?", "“Marie Curie ne zaman doğdu?” gibi bir soruyu yazın. Ajan, Hızlı Mod’da yanıtlayamadığı uygun sorularda kendiliğinden kaynaklara bakar. Komut yazmanız gerekmez."], ["ByteQuant AI gerçekten yapay zekâ mı?", "Evet. Açıklanabilir araç planlama ve doğrulama çekirdeği her cihazda çalışır; desteklenen cihazlarda seçtiğiniz Qwen modeli Web Worker içinde üretken yanıtlar oluşturur. Sohbetiniz uzak bir AI API'sine gönderilmez."], ["Bir sohbeti hatırlar mı?", "Aynı sekmedeki son hedefleri ve yanıtları bağlam olarak kullanır; sekme kapandığında bu geçici bellek sona erer."], ["Araçları otomatik çalıştırır mı?", "Desteklenen ve sınırlandırılmış metin akışlarını cihazda tamamlayabilir, sonucu konuşmada gösterebilir, girdiyi ilk araca aktarabilir ve planı İş İstasyonu'na gönderebilir. Dosya seçimi, parola, kod çalıştırma, indirme ve yüksek etkili kararlar sizin onayınızı gerektirir."], ["Görselleri gerçekten düzenler mi?", "Evet. PNG, JPG ve WebP dosyalarında boyutlandırma, parlaklık, kontrast, doygunluk, gri ton, bulanıklık, döndürme ve çevirme işlemlerini Canvas veya OffscreenCanvas ile cihazda uygular. İstemden SVG taslak da üretir; nesne silme veya fotogerçekçi üretim iddiası sunmaz."], ["Neden bazen model indirme onayı istiyor?", "ByteQuant AI temel planlama ve otomasyonu hemen başlatır. Daha doğal yanıtlar için cihazınıza uygun açık kaynak model paketi gerekirse boyutu önceden gösterir ve yalnız onayınızla indirir; önceden hazır model otomatik yeniden kullanılır."]],
  },
  en: {
    eyebrow: "BYTEQUANT AI · RUNS ON YOUR DEVICE", title: "Chat naturally, then put the right tools to work", intro: "Ask an everyday question, describe a task, or edit an image on your device. ByteQuant AI remembers context, selects suitable tools, and completes supported work in the same screen. A device-suited open-source model is prepared only with your approval when you want more natural conversation.", start: "Start a conversation", visual: "Edit an image", workspace: "Build a visual flow",
    steps: [["1", "Describe", "Write the outcome and optional sample in your own words."], ["2", "Review", "Check the tools, order, and safety notes."], ["3", "Continue", "Finish a text flow or open the prepared first tool."]],
    howTitle: "Where do answers come from?", howIntro: "Use quick calculations, check a public fact or develop a draft locally.",
    cards: [["01", "Fast mode", "Enter dates, ratios or measurements. Supported calculations run without a model."], ["02", "Web research", "Ask “What are the northern lights?” The numbers beside the answer point to sources."], ["03", "Local Qwen", "Write a draft with GPU or CPU on supported browsers. Check claims against sources."], ["04", "Files and tools", "Attach text or specify the file type. You decide which data to process."]],
    privacyTitle: "Chat and web research", privacy: ["Web search is on by default. For eligible questions Fast mode cannot answer or when you request a search, the topic and your IP address are shared with Wikipedia, Wikidata, Crossref and, depending on the topic, Open Library, OpenAlex, Europe PMC or Stack Overflow. Global earthquake data comes from USGS without sending your query. For forecasts MET Norway gets city centre coordinates. For exchange rates Frankfurter gets currency codes and the date. Both receive your IP. Attachments and chat history are excluded. Keep private details out of searches. Select Device only in the Web menu to disable searches.", "Planning, automation, and on-device inference do not send goals or tool inputs to a ByteQuant server.", "Short conversation memory stays in sessionStorage for the open tab only.", "Optional open-source model assets download only with your approval; chat content is not added to that request.", "AI answers can be wrong and are not legal, medical, security, or identity-verification decisions."],
    faq: [["When does it search the web?", "Ask “When was Marie Curie born?” By default, the agent checks sources for suitable questions that Fast mode cannot answer. No command is needed."], ["Is ByteQuant AI real AI?", "Yes. Its explainable tool-planning and verification core works on every device; on supported devices, your selected Qwen model generates answers inside a Web Worker. No remote AI API receives the conversation."], ["Does it remember a conversation?", "It uses recent goals and answers as context in the same tab. Closing the tab ends this temporary memory."], ["Can it run tools automatically?", "It can complete supported bounded text workflows, show the result in the conversation, prepare input in the first tool, and send a plan to Workstation. File selection, passwords, code execution, downloads, and high-impact decisions require your approval."], ["Does it really edit images?", "Yes. It applies resizing, brightness, contrast, saturation, grayscale, blur, rotation, and flipping to PNG, JPG, and WebP with Canvas or OffscreenCanvas on your device. It can create prompt-based SVG drafts, but does not claim object removal or photorealistic generation."], ["Why does it sometimes ask before downloading a model?", "Core planning and automation start immediately. When a device-suited open-source model is needed for more natural replies, ByteQuant shows the size first and downloads only with your approval; a cached model is reused automatically."]],
  },
  de: {
    eyebrow: "BYTEQUANT AI · LÄUFT AUF IHREM GERÄT", title: "Natürlich chatten und passende Werkzeuge einsetzen", intro: "Stellen Sie eine Alltagsfrage, beschreiben Sie eine Aufgabe oder bearbeiten Sie ein Bild auf Ihrem Gerät. ByteQuant AI merkt sich den Kontext, wählt passende Werkzeuge und erledigt unterstützte Aufgaben im selben Bildschirm. Ein passendes Open-Source-Modell wird für natürlichere Gespräche nur mit Ihrer Zustimmung vorbereitet.", start: "Gespräch starten", visual: "Bild bearbeiten", workspace: "Visuellen Ablauf bauen",
    steps: [["1", "Beschreiben", "Ergebnis und optionales Beispiel formulieren."], ["2", "Prüfen", "Werkzeuge, Reihenfolge und Sicherheitshinweise ansehen."], ["3", "Fortfahren", "Textablauf abschließen oder vorbereitetes Werkzeug öffnen."]],
    howTitle: "Woher kommen die Antworten?", howIntro: "Rechne direkt, prüfe öffentliche Informationen oder schreibe einen Entwurf lokal.",
    cards: [["01", "Schnellmodus", "Datum, Verhältnis oder Messwert eingeben. Unterstützte Berechnungen laufen ohne Modell."], ["02", "Webrecherche", "Frage „Was ist ein Polarlicht?“ Nummern in der Antwort führen zu den Quellen."], ["03", "Lokales Qwen", "Entwürfe auf unterstützten Geräten per GPU oder CPU schreiben. Aussagen an den Quellen prüfen."], ["04", "Dateien und Tools", "Text anhängen oder Dateiformat nennen. Du entscheidest, welche Daten verarbeitet werden."]],
    privacyTitle: "Chat und Webrecherche", privacy: ["Die Websuche ist standardmäßig aktiv. Bei geeigneten offenen Fragen oder auf Wunsch gehen Suchbegriff und IP-Adresse an Wikipedia, Wikidata, Crossref und je nach Thema an Open Library, OpenAlex, Europe PMC oder Stack Overflow. Die weltweite Erdbebenliste kommt ohne Suchtext vom USGS. Für Wetterdaten erhält MET Norway die Koordinaten des Stadtzentrums, für Kurse erhält Frankfurter Währungscodes und Datum. Beide sehen die IP-Adresse. Keine Anhänge oder früheren Nachrichten. Keine privaten Angaben eingeben. Zum Abschalten im Webmenü „Nur lokal“ wählen.", "Planung, Automatisierung und lokale Modellinferenz senden Ziele oder Werkzeugeingaben nicht an ByteQuant-Server.", "Kurzes Gesprächsgedächtnis bleibt nur im sessionStorage des geöffneten Tabs.", "Optionale Open-Source-Modelldateien werden nur mit Zustimmung geladen; Gesprächsinhalte werden nicht mitgesendet.", "KI-Antworten können irren und sind keine Rechts-, Medizin-, Sicherheits- oder Identitätsprüfung."],
    faq: [["Wann sucht der Agent im Netz?", "Frage „Wann wurde Marie Curie geboren?“. Standardmäßig sucht der Agent zu geeigneten unbeantworteten Fragen. Dafür ist kein Befehl nötig."], ["Ist ByteQuant AI echte KI?", "Ja. Der nachvollziehbare Kern für Werkzeugplanung und Prüfung läuft auf jedem Gerät; auf unterstützten Geräten erzeugt das gewählte Qwen-Modell Antworten im Web Worker. Gespräche gehen nicht an eine entfernte KI-API."], ["Merkt sie sich ein Gespräch?", "Letzte Ziele und Antworten dienen im selben Tab als Kontext. Beim Schließen endet dieses Kurzzeitgedächtnis."], ["Kann sie Werkzeuge automatisch ausführen?", "Begrenzte Textabläufe können lokal abgeschlossen, Ergebnisse im Gespräch gezeigt, Eingaben vorbereitet und Pläne an die Workstation übergeben werden. Dateiauswahl, Passwörter, Codeausführung, Downloads und folgenreiche Entscheidungen benötigen Ihre Freigabe."], ["Bearbeitet sie Bilder wirklich?", "Ja. PNG-, JPG- und WebP-Dateien werden mit Canvas oder OffscreenCanvas lokal skaliert, aufgehellt, kontrastiert, gesättigt, weichgezeichnet, gedreht oder gespiegelt. Prompt-basierte SVG-Entwürfe sind möglich; Objektentfernung oder fotorealistische Generierung wird nicht behauptet."], ["Warum wird manchmal vor einem Modelldownload gefragt?", "Planung und Automatisierung starten sofort. Für natürlichere Antworten zeigt ByteQuant die Größe eines passenden Open-Source-Modells vorab und lädt es nur mit Ihrer Zustimmung; vorhandene Modelle werden automatisch wiederverwendet."]],
  },
  zh: {
    eyebrow: "BYTEQUANT AI · 在您的设备上运行", title: "自然对话，并让合适的工具开始工作", intro: "您可以提出日常问题、描述任务，或直接在设备上编辑图片。ByteQuant AI 会记住上下文、选择合适工具，并在同一界面完成受支持的工作。若需要更自然的对话，适合设备的开源模型只会在您同意后准备。", start: "开始对话", visual: "编辑图片", workspace: "创建可视化流程",
    steps: [["1", "描述", "用自己的话说明结果并可加入示例。"], ["2", "检查", "确认工具、顺序和安全提示。"], ["3", "继续", "完成文本流程或打开已准备的工具。"]],
    howTitle: "答案从哪里来？", howIntro: "可以直接计算、核对公开信息，或在本机起草文本。",
    cards: [["01", "快速模式", "输入日期、比例或计量值。支持的计算无需下载模型。"], ["02", "联网研究", "试试“极光是什么？”答案中的编号对应下方来源。"], ["03", "本机 Qwen", "在支持的浏览器中使用 GPU 或 CPU 起草文本，请根据来源核对内容。"], ["04", "文件与工具", "附加文本或说明文件类型，自行决定处理哪些数据。"]],
    privacyTitle: "聊天和联网研究", privacy: ["默认开启联网检索。快速模式无法解答合适的问题或您要求搜索时，主题及 IP 地址会发送至维基百科、Wikidata、Crossref，并按主题选择 Open Library、OpenAlex、Europe PMC 或 Stack Overflow。全球地震信息来自 USGS，不发送查询内容。天气查询向 MET Norway 发送市中心坐标，汇率查询向 Frankfurter 发送货币代码和日期。两者均可见 IP 地址。不发送附件或聊天历史。请勿输入隐私信息。可在联网菜单选择“仅本机”关闭搜索。", "规划、自动化与设备端模型推理不会把目标或工具输入发送到 ByteQuant 服务器。", "短期对话记忆只保存在当前标签页的 sessionStorage 中。", "可选开源模型文件只会在您同意后下载，对话内容不会加入下载请求。", "AI 回答可能出错，不能替代法律、医疗、安全或身份验证结论。"],
    faq: [["什么时候会联网搜索？", "例如提问“居里夫人什么时候出生？”。默认情况下，如果快速模式无法回答合适的公开问题，助手就会查找来源。也可直接输入“联网搜索”加主题。"], ["ByteQuant AI 是真正的 AI 吗？", "是。可解释的工具规划与核验核心可在各类设备上运行；在支持的设备上，您选择的 Qwen 模型会在 Web Worker 中生成回答。对话不会发送到远程 AI API。"], ["它会记住对话吗？", "同一标签页中的近期目标与回答会作为上下文；关闭标签页后临时记忆结束。"], ["它能自动运行工具吗？", "它可以在设备端完成受限文本流程、在对话中显示结果、把输入交给首个工具，并把计划发送到工作站。文件选择、密码、代码执行、下载和高影响决定需要您的确认。"], ["它真的可以编辑图片吗？", "可以。PNG、JPG 和 WebP 会通过设备端 Canvas 或 OffscreenCanvas 完成尺寸、亮度、对比度、饱和度、灰度、模糊、旋转和翻转处理，也可生成基于提示词的 SVG 草稿；不会宣称能够移除物体或生成照片级内容。"], ["为什么有时会询问是否下载模型？", "基础规划与自动化会立即开始。若需要开源模型来获得更自然的回答，ByteQuant 会先显示大小并仅在您同意后下载；已有缓存会自动复用。"]],
  },
} as const;

const scenarioContent = {
  tr: {
    kicker: "GERÇEK KULLANIM ÖRNEKLERİ", title: "Örnek bir istek seçin", intro: "İstediğiniz sonuca göre soruyu nasıl kurabileceğinizi inceleyin.",
    items: [
      ["Yazı ve iletişim", "“Müşteriye gecikme için kısa bir özür e-postası yaz.”", "Alıcı, sorumluluk, yeni tarih ve telafi adımını içeren gönderilebilir bir taslak üretir; tonu tek tıkla samimi veya resmî hâle getirebilirsiniz."],
      ["Karar desteği", "“Freelance ve tam zamanlı işi riskleriyle karşılaştır.”", "Gelir düzeni, özgürlük, yan haklar, müşteri bulma ve mali tampon gibi konuya özgü ölçütleri ayırır; doğrulanabilir bir geçiş deneyi önerir."],
      ["Hata açıklama", "“TypeError: cannot read properties of undefined ne demek?”", "Hatanın nedenini günlük dille açıklar, güvenli erişim örneği verir ve yalnız gerekli kod bağlamını ister."],
      ["Araç otomasyonu", "“Bu fotoğrafları tek PDF yap ve sayfaları sırala.”", "Görselden PDF aracını seçer, dosya gereksinimini açıklar, girdiyi hazırlar ve çalıştırmadan önce onayınızı bekler."],
    ],
  },
  en: {
    kicker: "REAL USE CASES", title: "Explore sample requests", intro: "See how to phrase a request for the result you need.",
    items: [
      ["Writing and communication", "“Write a short apology email for a delayed delivery.”", "Produces a sendable draft with accountability, a revised date, and a corrective action; you can then make the tone warmer or more formal."],
      ["Decision support", "“Compare freelance and full-time work by risk.”", "Separates domain-specific criteria such as income stability, autonomy, benefits, client acquisition, and financial runway, then suggests a reversible test."],
      ["Error explanation", "“What does TypeError: cannot read properties of undefined mean?”", "Explains the cause in plain language, shows safe access, and asks only for the code context needed for a concrete fix."],
      ["Tool automation", "“Combine these photos into one ordered PDF.”", "Selects the image-to-PDF tool, explains the file requirement, prepares the handoff, and waits for approval before processing."],
    ],
  },
  de: {
    kicker: "ECHTE ANWENDUNGSFÄLLE", title: "Beispiele ausprobieren", intro: "So formulierst du deine Anfrage für das gewünschte Ergebnis.",
    items: [
      ["Text und Kommunikation", "„Kurze Entschuldigungsmail wegen verspäteter Lieferung schreiben.“", "Erstellt einen versandfertigen Entwurf mit Verantwortung, neuem Termin und Korrekturmaßnahme; der Ton lässt sich danach freundlich oder formell anpassen."],
      ["Entscheidungshilfe", "„Freelancing und Festanstellung nach Risiken vergleichen.“", "Ordnet Einkommensstabilität, Freiheit, Leistungen, Akquise und Rücklagen als passende Kriterien und schlägt einen rücknehmbaren Test vor."],
      ["Fehler erklären", "„Was bedeutet TypeError: cannot read properties of undefined?“", "Erklärt die Ursache verständlich, zeigt sicheren Zugriff und fragt nur den nötigen Codekontext für eine konkrete Korrektur ab."],
      ["Werkzeugautomatisierung", "„Diese Fotos in ein sortiertes PDF zusammenführen.“", "Wählt Bild-zu-PDF, erklärt die Dateianforderung, bereitet die Übergabe vor und wartet vor der Verarbeitung auf Ihre Freigabe."],
    ],
  },
  zh: {
    kicker: "真实使用示例", title: "查看请求示例", intro: "根据所需结果了解怎样组织问题。",
    items: [
      ["写作与沟通", "“为延期交付写一封简短道歉邮件。”", "生成包含责任说明、新日期和改进措施的可发送草稿，并可继续调整为更亲切或更正式的语气。"],
      ["决策支持", "“比较自由职业与全职工作的风险。”", "按收入稳定、自由度、福利、获客和资金缓冲等相关标准拆解，并建议可撤回的小规模验证。"],
      ["错误解释", "“TypeError: cannot read properties of undefined 是什么意思？”", "用简单语言解释原因，给出安全访问示例，并只询问完成具体修复所需的代码上下文。"],
      ["工具自动化", "“把这些照片按顺序合成一个 PDF。”", "匹配图片转 PDF 工具，说明文件要求，准备交接，并在处理前等待您的确认。"],
    ],
  },
} as const;

import { AgentWorkedGuide } from "./AgentWorkedGuide";
import { AGENT_VERSION } from "../lib/agent-session";

export function AgentPage({ locale }: { locale: Locale }) {
  const c = content[locale];
  const answers = {
  "tr": [
    [
      "İndirimden önceki fiyatı nasıl bulurum?",
      "“%20 indirimden sonra 800 TL olan ürünün ilk fiyatı neydi?” yazın. İndirimden sonra fiyatın %80’i kalır. 800 ÷ 0,80 = 1000 TL. Kontrol için 1000’den 200 çıkarın. 800’e %20 eklemek 960 verir, çünkü taban değişmiştir."
    ],
    [
      "İki listeyi nasıl karşılaştırırım?",
      "“İki listeyi karşılaştır” yazın. Sonraki mesajın ilk satırına “Veri:” yazıp her kaydı ayrı satıra yapıştırın. İki liste arasına yalnızca --- içeren bir satır ekleyin. Baştaki ve sondaki boşluklar temizlenir, büyük ve küçük harfler ayrı tutulur. Yinelenen kayıtlar bir kez sayılır."
    ]
  ],
  "en": [
    [
      "How can I recover the original price?",
      "Ask “Original price after a 20% discount leaves 800?” The remaining 80% is 800, so 800 ÷ 0.80 = 1000. Check by subtracting 200 from 1000. Adding 20% to 800 gives 960 because the base changed."
    ],
    [
      "How do I compare two lists?",
      "Ask “Compare lists”. Begin the next message with “Data:” on its own line. Paste one record per line, separating the lists with a line containing only ---. Outer spaces are trimmed. Case matters and duplicates count once."
    ]
  ],
  "de": [
    [
      "Wie finde ich den ursprünglichen Preis?",
      "Frage „Ursprungspreis bei 20% Rabatt und Endpreis 800?“ Die verbleibenden 80 % sind 800. Also 800 ÷ 0,80 = 1000. Zur Kontrolle 200 von 1000 abziehen. Ein Aufschlag von 20 % auf 800 ergibt nur 960, da sich der Grundwert ändert."
    ],
    [
      "Wie vergleiche ich zwei Listen?",
      "„Listen vergleichen“ schreiben. Die nächste Nachricht mit „Daten:“ in einer eigenen Zeile beginnen. Ein Eintrag pro Zeile. Listen durch eine Zeile mit --- trennen. Äußere Leerzeichen werden entfernt, Großschreibung zählt und Duplikate zählen einmal."
    ]
  ],
  "zh": [
    [
      "如何计算降价前的原价？",
      "输入“降价 20% 后为 800，原价多少？”剩余的 80% 为 800，所以 800 ÷ 0.80 = 1000。用 1000 减 200 验证。直接给 800 加 20% 只会得到 960，因为基数已经改变。"
    ],
    [
      "怎样比较两个列表？",
      "输入“比较列表”。下一条消息的第一行写“数据：”，每行一条记录。两组之间单独写一行 ---。会去除首尾空格，区分大小写，重复项只统计一次。"
    ]
  ]
}[locale].concat(c.faq.map(([q,a]) => [q,a]));
  const scenarios = scenarioContent[locale];
  const guide = {
    tr:["Ajan rehberi","Adım adım örnekler","Yanıt modları ve sınırları","Örnek sorular","Gizlilik ve model lisansları"],
    en:["Agent guide","Step-by-step examples","Answer modes and limits","Example questions","Privacy and model licenses"],
    de:["Agentenhilfe","Schritt für Schritt","Antwortmodi und Grenzen","Beispielfragen","Datenschutz und Modelllizenzen"],
    zh:["助手指南","分步示例","回答模式与限制","提问示例","隐私和模型许可"]
  }[locale];
  const visualPrompt = { tr: "Bir görsel oluşturmak veya yüklediğim resmi düzenlemek istiyorum", en: "I want to create a visual or edit an image I upload", de: "Ich möchte ein Bild erstellen oder ein hochgeladenes Bild bearbeiten", zh: "我想创建视觉内容或编辑我上传的图片" }[locale];
  const pageUrl = absoluteUrl(pathFor(locale, "agent"));
  const agentName = AGENT_VERSION;
  const schemas = [
    { "@context": "https://schema.org", "@type": "WebApplication", "@id": `${pageUrl}#application`, name: agentName, softwareVersion: AGENT_VERSION.replace("ByteQuant AI ", ""), url: pageUrl, description: c.intro, applicationCategory: "ProductivityApplication", operatingSystem: "Any modern browser", browserRequirements: "JavaScript enabled; WebGPU is optional for the local generative model", inLanguage: languageTag(locale), isAccessibleForFree: true, creator: { "@id": organizationId }, isPartOf: { "@id": websiteId }, featureList: [...c.cards.map((item) => item[1]), ...answers.slice(0,2).map(([question]) => question)], offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: locale === "tr" ? "Ana sayfa" : locale === "en" ? "Home" : locale === "de" ? "Startseite" : "首页", item: absoluteUrl(pathFor(locale, "home")) }, { "@type": "ListItem", position: 2, name: c.title, item: pageUrl }] },
    { "@context": "https://schema.org", "@type": "FAQPage", "@id": pageUrl + "#agent-faq", url: pageUrl + "#agent-faq", about: { "@id": pageUrl + "#application" },
      inLanguage: languageTag(locale), mainEntity: answers.map(([question, answer], index) => ({ "@type": "Question", url: pageUrl + "#answer-" + (index + 1), name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
  ];
  return <SiteShell locale={locale} alternateHref={pathFor(locale === "tr" ? "en" : "tr", "agent")} languageHrefs={{ tr: pathFor("tr", "agent"), en: pathFor("en", "agent"), de: pathFor("de", "agent"), zh: pathFor("zh", "agent") }}>
    <SchemaScript data={schemas} />
    <div className="ai-studio">
    <section className="agent-banner">
      <div className="container">
        <div className="agent-identity">
          <h1><AgentOrbit />ByteQuant <span>AI</span></h1>
          <p>{{tr:"Bir konuyu araştır, hesap yap veya birlikte bir taslak hazırla.",en:"Explore a topic, run the numbers or draft something together.",de:"Ein Thema recherchieren, etwas berechnen oder gemeinsam schreiben.",zh:"探索主题、完成计算，或一起起草文本。"}[locale]}</p>
          <Link href={`${pathFor(locale, "agent")}?q=${encodeURIComponent(visualPrompt)}#local-agent`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="M4 18l5-5 3 3 4-5 5 6"/></svg>
            {c.visual} <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M4 3h9v9" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg>
          </Link>
        </div>
      </div>
    </section>
    <section id="local-agent" className="section agent-console-section"><div className="container"><AgentConversation locale={locale} /></div></section>
    </div>
    <div className="agent-library">
    <section id="agent-visual" className="section agent-visual-section"><div className="container"><AgentVisualStudioLoader locale={locale} /></div></section>
    <section className="agent-manual" aria-labelledby="manual-title">
      <h2 id="manual-title">{guide[0]}</h2>
      <div className="manual-items">
        <details name="agent-guide">
          <summary><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h16v14H4z M8 9l3 3-3 3m5 0h3"/></svg>{guide[1]}</summary>
          <AgentWorkedGuide locale={locale} />
        </details>
        <details name="agent-guide">
          <summary><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z"/></svg>{guide[2]}</summary>
          <section className="section agent-how" id="agent-capabilities"><div className="container"><div className="section-heading split-heading"><div><span className="kicker">{{tr:"YANIT MODLARI",en:"RESPONSE MODES",de:"ANTWORTMODI",zh:"回答模式"}[locale]}</span><h2>{c.howTitle}</h2></div><p>{c.howIntro}</p></div><div className="agent-how-grid">{c.cards.map(([number, title, text]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>
        </details>
        <details name="agent-guide">
          <summary><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16v13H9l-5 4zM8 9h8M8 13h4"/></svg>{guide[3]}</summary>
          <section className="section agent-scenarios" id="agent-use-cases"><div className="container"><div className="section-heading split-heading"><div><span className="kicker">{scenarios.kicker}</span><h2>{scenarios.title}</h2></div><p>{scenarios.intro}</p></div><div className="agent-cases">{scenarios.items.map(([label, prompt, result]) => <details key={label}><summary><small>{label}</small><strong>{prompt}</strong></summary><p>{result}</p></details>)}</div></div></section>
        </details>
        <details name="agent-guide">
          <summary><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></svg>{guide[4]}</summary>
          <section id="agent-privacy" className="section agent-privacy"><div className="container agent-privacy-grid"><div><span className="kicker">{{tr:"GİZLİLİK",en:"PRIVACY",de:"DATENSCHUTZ",zh:"隐私"}[locale]}</span><h2>{c.privacyTitle}</h2><p>{siteUrl.replace("https://", "")} · HTTPS · {agentName}</p></div><ul>{c.privacy.map((item) => <li key={item}><span>✓</span><p>{item}</p></li>)}</ul></div></section>
          <ModelSources locale={locale} />
        </details>
      </div>
    </section>
    <ReadingQuestions id="agent-faq" locale={locale} items={answers} />
    </div>
  </SiteShell>;
}
