import type { NewsItem } from "./generated-news";
import type { Locale } from "./site";
import { validatedNews } from "./validated-news";

type Note = { title: string; facts: string; why: string };
type Entry = { announcement: NewsItem; notes: Record<Locale, Note> };

// Each note is written from its specific official announcement. No inferred matches
// by domain, title, category or slug, and no runtime translation or network calls.
const entries: Entry[] = [
  {
    announcement: {
      id: "verified-mhra-pccp-2026-12-11",
      title: "MHRA seeks views on software and AI medical devices improvements",
      url: "https://www.gov.uk/government/news/mhra-seeks-views-on-software-and-ai-medical-devices-improvements",
      date: "2026-12-11", source: "GOV.UK", category: "technology", region: "uk", sourceLanguage: "en", summaryOrigin: "metadata",
      sourceSummary: "The UK medicines regulator opened a consultation on draft guidance for planning software medical device changes in advance.",
    },
    notes: {
      tr: {
        title: "Birleşik Krallık’ta yapay zekâlı tıbbi cihaz güncellemeleri için taslak",
        facts: "MHRA, üreticilerin yazılım tabanlı tıbbi cihazlarda hangi değişiklikleri yapabileceklerini ve bunları nasıl test edeceklerini belgelendirme sırasında kararlaştırmalarını öneriyor. Taslağa 12 Şubat 2027’ye kadar görüş verilebiliyor.",
        why: "Öneri kabul edilirse önceden kararlaştırılan sınırlar içindeki güncellemeler için her seferinde ayrı onay gerekmeyebilir. Sınırı aşan değişiklikler normal değerlendirmeye tabi kalır. Bu henüz yürürlükte bir kural değil.",
      },
      en: {
        title: "UK drafts a faster route for planned medical AI updates",
        facts: "The MHRA proposes letting software medical-device makers agree in advance which changes they can make and how they will test them. The regulator is accepting comments through 12 February 2027.",
        why: "If adopted, updates inside agreed limits could avoid a separate approval each time. Changes beyond those limits would still follow the ordinary process. This is a consultation, not a rule in force.",
      },
      de: {
        title: "Britischer Entwurf soll geplante Updates für medizinische KI erleichtern",
        facts: "Die MHRA schlägt vor, bei der Zertifizierung festzulegen, welche Änderungen an medizinischer Software zulässig sind und wie Hersteller sie prüfen. Stellungnahmen sind bis zum 12. Februar 2027 möglich.",
        why: "Wenn der Entwurf angenommen wird, könnten Updates im vereinbarten Rahmen ohne erneute Einzelgenehmigung auskommen. Änderungen außerhalb dieses Rahmens würden weiter regulär geprüft. Der Vorschlag ist noch nicht in Kraft.",
      },
      zh: {
        title: "英国就医疗 AI 软件更新指南草案征求意见",
        facts: "英国药品和医疗产品监管局建议，在认证时就约定医疗软件可做哪些变更、厂商应如何验证这些变更。意见征集截止日期是 2027 年 2 月 12 日。",
        why: "如果草案获采纳，约定范围内的更新可能无需逐项重新审批；超出范围的变更仍要走常规流程。这是征求意见的草案，并非现行规则。",
      },
    },
  },
  {
    announcement: {
      id: "verified-nasa-europa-crescent-2026-12-09",
      title: "NASA’s Europa Clipper Captures Crescent Earth",
      url: "https://science.nasa.gov/photojournal/nasas-europa-clipper-captures-crescent-earth/",
      date: "2026-12-09", source: "NASA", category: "science", region: "global", sourceLanguage: "en", summaryOrigin: "metadata",
      sourceSummary: "NASA released a star tracker image of the sunlit edge of Earth after Europa Clipper’s December gravity assist.",
    },
    notes: {
      tr: {
        title: "Europa Clipper, Dünya’yı hilal biçiminde görüntüledi",
        facts: "NASA’nın 9 Aralık’ta yayımladığı fotoğraf, aracın 3 Aralık’taki Dünya geçişi sırasında bir yıldız takip sensörüyle çekildi. Görüntüde Dünya’nın Güneş’le aydınlanan kenarı görülüyor.",
        why: "Araç, Jüpiter’e giderken Dünya’nın kütleçekiminden yararlanarak rotasını ve hızını değiştirdi. Fotoğraf Europa’ya ait değil: normalde yön bulmaya yarayan sensörün çektiği bir Dünya görüntüsü.",
      },
      en: {
        title: "Europa Clipper looked back at a crescent Earth",
        facts: "NASA published the image on 9 December. A star tracker took it during the 3 December Earth flyby, showing the Sun-lit edge of our planet.",
        why: "The spacecraft used Earth’s gravity to change course and gain speed on its way to Jupiter. The image is a view of Earth from a navigation sensor, not an observation of Europa.",
      },
      de: {
        title: "Europa Clipper blickt auf die Erde als Sichel zurück",
        facts: "Die NASA veröffentlichte das Bild am 9. Dezember. Ein Sternsensor nahm es beim Erdvorbeiflug am 3. Dezember auf. Zu sehen ist der von der Sonne beleuchtete Rand der Erde.",
        why: "Auf dem Weg zum Jupiter nutzte die Sonde die Erdanziehung, um Kurs und Geschwindigkeit zu ändern. Das Bild stammt von einem Navigationssensor und zeigt die Erde, nicht den Mond Europa.",
      },
      zh: {
        title: "欧罗巴快船回望地球，拍下细弯的地球",
        facts: "NASA 于 12 月 9 日发布照片。探测器在 12 月 3 日飞越地球时，用星敏感器拍到了地球被太阳照亮的边缘。",
        why: "探测器利用地球引力调整航向并加速飞向木星。这张照片出自导航传感器，拍到的是地球，并非木卫二。",
      },
    },
  },
];

const byExactAnnouncementUrl = new Map(entries.map(({ announcement, notes }) => [announcement.url, { announcement, notes }]));

export function editorialNewsNote(item: Pick<NewsItem, "url" | "source">, locale: Locale): Note | undefined {
  const verified = byExactAnnouncementUrl.get(item.url);
  return verified?.announcement.source === item.source ? verified.notes[locale] : undefined;
}

export function withVerifiedEditorialNews(feed: NewsItem[]) {
  // A manual selection does not replace or update the recorded RSS snapshot date.
  return validatedNews([...entries.map(({ announcement }) => announcement), ...feed]);
}
