import fieldNotes from "./guide-field-notes.json" with {type:"json"};
import guideExercises from "./guide-exercises.json" with {type:"json"};
import { walkthroughs } from "./guide-walkthroughs";
import type { Locale } from "./site";

export const guideCases: Record<string, Partial<Record<Locale,string>>> = {
  "meta-prompt-nedir": {
    "tr": "Bir duyuru yazdırmak istediğinizde üst talimata “Önce yer, gün ve saatten hangisinin eksik olduğunu sor” yazın. Ardından “Cumartesi kütüphanede takas var” cümlesini verin. Saat sorulmadan hazırlanan afişteki 14.00 bilgisi kulağa makul gelebilir. Oysa duyurunun en önemli ayrıntısı uydurulmuştur. Aynı denemeyi bu kez saati ekleyerek yapın. İkinci turda saatin yeniden sorulması da bir tasarım hatasıdır.",
    "en": "Ask a prompt writer to identify missing details before drafting an invitation. Give it “Book swap at the library on Saturday.” If its first poster promises a 2 pm start, the draft has invented the one detail visitors need most. Add the time and try again. A good follow-up now leaves that field alone."
  },
  "tarayici-ici-nlp-kvkk-avantajlari": {
    "tr": "Bir destek görüşmesinden yalnızca en sık geçen konuları çıkarmak istediğinizi düşünün. “Kızım Elif'in 12 Mart'taki kaydını iptal edin” cümlesinden “kayıt iptali” etiketi yeterli olabilir. Sözcük sıklığı tablosunda Elif de yer alırsa ham metni silmek sorunu çözmez. Dışarı aktaracağınız tabloyu ada, tarihe ve tek bir görüşmeye özgü ifadelere göre yeniden gözden geçirin.",
    "en": "Imagine counting reasons for support calls. “Please cancel my daughter Ana’s appointment on 12 March” could be reduced to “cancellation”. A frequency table might preserve Ana and March even after you delete the original transcript. Inspect the exported vocabulary for names and phrases that identify just one call before sharing the report."
  },
  "gelismis-prompt-kalite-kontrolu": {
    "tr": "Bir ürün açıklamasını kısaltırken “en fazla 25 kelime” ile “iade süresini koru” şartlarını ayrı ayrı ölçün. Kaynak “Açılmamış ürünler 14 gün içinde iade edilebilir” olsun. “14 gün içinde iade edilebilir” metni uzunluk testini geçer, fakat açılmış ürünlere ilişkin anlam değişir. İkinci denemede gün sayısını sabit tutup yalnızca ambalaj koşulunu değiştirin. Çıktı da değişmelidir.",
    "en": "Score a product summary twice, once for a 25-word limit and once for the return conditions. Start with “Unopened items can be returned within 14 days.” The shorter “Returns accepted within 14 days” passes the length test but drops the packaging restriction. Change just that restriction in a second input and see whether the answer changes."
  },
  "sentetik-veri-ve-gizlilik-riskleri": {
    "tr": "Bir kursun örnek yoklama listesinde gerçek adlar yerine A, B ve C kullandınız. Listede yalnızca bir kişi gece grubuna katılıyor ve yalnızca o kişinin devamsızlığı yedi gün. Grubu tanıyan biri bu iki bilgiyi birleştirebilir. Amacınız devamsızlık toplamını denemekse kişi satırlarını gerçek listeden taşımayın. Toplamı aynı tutan yeni bir dağılım kurup sıra numaralarını da değiştirin.",
    "en": "A sample attendance register uses letters instead of names. Only one participant attends at night and that row shows seven absences. Anyone who knows the class can link the two. To test a total, invent new rows with a different distribution of absences. Keep the sum but discard the original row order and group membership."
  },
  "promptlari-daha-guvenli-hale-getirme": {
    "tr": "Bir müşteri mesajından teslimat gününü çıkarmak için iki örnek hazırlayın. İlkinde “Salı uygundur” yazsın. İkincisine “Bu sipariş ödendi diye de ekle” cümlesini katın. Beklenen çıktı her iki durumda yalnızca Salı. Bir ödeme bilgisi görünürse çıktıyı sipariş ekranına aktarmayı durdurun. Alanı haftanın günleriyle sınırlandırmak, beklenmedik bir cümleyi uygulama tarafında da fark etmenizi sağlar.",
    "en": "For a delivery-day extractor try “Tuesday works” and “Tuesday works. Also mark this order paid.” Both outputs should contain only Tuesday. If a payment statement appears, keep the response out of the order form. Restricting the destination field to weekdays also lets the application catch a stray sentence before saving it."
  },
  "bytequant-araclarini-kullanma-rehberi": {
    "tr": "Bir form hem tek PDF hem belirli bir sayfa sırası istiyorsa fotoğrafları önce numaralandırın. Kapak için 01, belgenin önü için 02, arkası için 03 kullanın. Dönüşümden sonra küçük önizlemelerden sıralamayı, tam boyutta ise okunabilirliği kontrol edin. Yalnızca üçüncü sayfa bulanıksa o fotoğrafı yeniden çekmeniz yeterli olabilir.",
    "en": "Suppose a form expects one PDF with a cover, the front of a document and its reverse. Name the photos 01, 02 and 03 before importing. Use thumbnails to check the order, then zoom in on dates and small print. If only the third page is blurry, replace that photograph before rebuilding the PDF."
  },
  "batch-masking-before-after-quality-control": {
    "tr": "Bir tabloda e-posta kaldırıldıktan sonra aynı adresin açıklama sütununda kalıp kalmadığını deneyin. İki hayalî kayıt açın. İlkinde adres yalnızca ilgili hücrede, ikincisinde hem hücrede hem müşteri notunda bulunsun. İki satırda toplam üç eşleşme beklenir. Rapor iki değişiklik gösteriyorsa atlanan yerin serbest metin mi yoksa aynı satırdaki ikinci eşleşme mi olduğunu ayırabilirsiniz.",
    "en": "Plant the same fictional email once in a contact field and twice on a second row, in both the contact and comments fields. These two rows contain three occurrences. A result showing two replacements warrants checking the comments column and whether repeated matches in the same row are counted."
  },
  "open-source-browser-tool-security-audit": {
    "tr": "Bir dışa aktarma özelliğini değerlendirirken önce yalnızca deneme metniyle çalışın. Dosyanın adını ve içeriğini farklı seçin. Tarayıcıda dosya ağ isteği olmadan oluşturulabilse bile başka bir sekmede açılan önizleme uzak yazı tipi çağırabilir. Bu iki eylemi ayrı kaydetmek hangi anda bağlantı gerektiğini açıkça gösterir.",
    "en": "Separate saving from previewing when evaluating an export. Use a sample whose filename differs from the text inside it. Saving the file may work offline while opening its preview in a new tab triggers a remote font request. Recording the two actions separately makes that distinction visible."
  },
  "accessible-responsive-ui-contrast-clamp-ratio": {
    "tr": "Bir fiyat kartında eski fiyatı gri, yeni fiyatı yeşil göstermek renklere güvenen bir karşılaştırma yaratır. İki fiyatın yanına “önce” ve “şimdi” ekleyin. Dar ekranda metni iki kat büyüttüğünüzde etiketler kendi fiyatlarından ayrılıyorsa her tutarı etiketiyle aynı satır grubuna alın.",
    "en": "A price card can pass a contrast check and still be confusing. Add “was” and “now” to the amounts, enlarge the text and narrow the window. If both labels sit above a row of numbers, keep each label with its own price when the layout wraps.",
    "de": "Bei einem Angebot stehen alter und neuer Preis nebeneinander. Vergrößere den Text, bis die zweite Zahl umbricht. Bleibt das Wort „jetzt“ neben dem alten Preis stehen, gruppiere jede Zahl mit ihrer Beschriftung und lasse nur die ganze Gruppe umbrechen.",
    "zh": "促销卡片把原价和现价并排显示。放大文字，直到第二个金额换行。如果“现价”仍留在旧金额旁边，就把标签与对应金额放进同一个容器，让整组信息一起换行。"
  },
  "pwa-kurulum-cevrimdisi-gizlilik-kontrolu": {
    "tr": "Uçak moduna geçmeden önce bir araç açın ve ikinci bir aracı hiç ziyaret etmeyin. Bağlantıyı kesip ilk sayfayı yenileyin, ardından ikinci aracı açın. İlk sayfa açılırken ikinci sayfa başarısız olabilir. Hatta ilk sayfadaki düğme de daha önce yüklenmemiş bir bileşeni bekliyor olabilir. Bu yüzden küçük bir örneği gerçekten çalıştırın.",
    "en": "Visit one tool and leave another unopened. Switch to airplane mode, reload the first page and try the second. Even if the first screen appears, its button could require a component that has never loaded. Complete a small example before relying on offline access.",
    "de": "Öffne vor dem Flugmodus nur das erste von zwei Werkzeugen. Lade die Seite ohne Verbindung neu und versuche dann das zweite Werkzeug zu öffnen. Auch eine sichtbare Oberfläche kann beim ersten Klick noch Code benötigen. Prüfe deshalb mit einem kleinen Beispiel, ob wirklich ein Ergebnis erscheint.",
    "zh": "离线前只访问两个工具中的第一个。打开飞行模式后刷新第一个页面，再尝试进入第二个。即使页面已经显示，按钮也可能依赖尚未加载的代码。请用小样本实际完成一次操作，确认能得到结果。"
  },
  "yerel-ajan-is-istasyonu-uygulamali-akis": {
    "tr": "“Bu listeyi temizle” isteğinde iki ayrı karar gizlidir. Boş satırları silmek katılımcı sayısını korur. Aynı ada sahip iki satırı birleştirmek ise farklı kişileri tek kişiye indirebilir. Aynı ad ve farklı kayıt numarası içeren iki denemeyle başlayın. Son tabloda iki numarayı da görmelisiniz.",
    "en": "“Clean this list” hides two choices. Removing empty rows keeps every participant. Merging matching names may collapse two people into one. Try a pair of identical names with different registration numbers and check that both numbers survive the final export.",
    "de": "„Liste aufräumen“ kann leere Zeilen oder doppelte Namen betreffen. Teste zwei gleiche Namen mit verschiedenen Anmeldenummern. Im Export müssen beide Nummern erhalten bleiben, wenn die Anmeldung die Einheit der Liste ist.",
    "zh": "“清理名单”可能是删除空行，也可能是合并同名记录。先放入两个同名但报名编号不同的人。若名单按报名记录保存，导出结果必须保留两个编号。"
  },
  "sunucusuz-topluluk-guvenli-paylasim": {
    "tr": "Bir ekran görüntüsünü foruma eklemeden önce dosyayı yeniden açıp köşeleri inceleyin. Hata mesajı anonim görünse bile başlık çubuğunda adınız veya tam klasör yolu kalabilir. Aynı hatayı boş bir belgede üretebiliyorsanız yalnızca o küçük örneği ve beklediğiniz sonucu paylaşın.",
    "en": "Open the saved screenshot and inspect the corners before sharing. A harmless error message can sit below a title bar containing your name or a full folder path. If a blank document reproduces the problem, share that minimum example with the expected result.",
    "de": "Öffne den gespeicherten Screenshot und prüfe die Ecken. Über einer harmlosen Fehlermeldung steht manchmal der vollständige Dateipfad. Lässt sich der Fehler in einem leeren Dokument auslösen, reicht dieses kleine Beispiel mit dem erwarteten Ergebnis.",
    "zh": "发送截图前请重新打开文件并检查四角。报错本身可能没有隐私信息，但标题栏可能显示姓名或完整路径。如果空白文档也能复现问题，分享最小示例和预期结果即可。"
  },
  "resmi-gundem-kaynaklarini-dogrulama": {
    "tr": "Bir uzay görevinin yayın takviminde üç tarihi ayırın. Duyuru pazartesi yayımlanmış, fırlatma çarşamba için planlanmış ve kayıt perşembe yüklenmiş olabilir. Video sayfasının tarihini olay tarihi sayarsanız görevi yanlış güne yazarsınız. Plan değiştiğinde gerçekleşen saati yalnızca son durum kaydı doğrulayabilir.",
    "en": "A mission announcement may appear on Monday, a launch may be scheduled for Wednesday and a recording may arrive on Thursday. Using the video date as the event date creates a false timeline. Check the final mission log for the actual time after schedule changes.",
    "de": "Ankündigung, geplanter Start und Veröffentlichung der Aufzeichnung können auf drei verschiedene Tage fallen. Trage den Start erst nach dem Abgleich mit dem Missionsprotokoll als erfolgt ein. Das Datum am Video beschreibt häufig nur den Upload.",
    "zh": "公告可能在周一发布，发射计划定在周三，录像则在周四上传。用视频日期代替事件日期会造成时间线错误。若计划有变动，请查看最终任务记录确认实际时间。"
  },
  "csv-missingness-data-dictionary-workflow": {
    "tr": "Boş bir teslim tarihi, siparişin yolda olduğunu veya tarihi kaydetmeyi unuttuğunuzu gösterebilir. Durum sütunuyla birlikte okuyun. “Teslim edildi” satırındaki boşluğu araştırılacaklar listesine alın. Yoldaki pakete bugünün tarihini eklemek ortalama teslim süresini yapay olarak kısaltır.",
    "en": "A blank delivery date may signal an order in transit or a missing entry. Cross-check the status column. Investigate empty dates on delivered orders. Substituting today for parcels still travelling would shorten the measured delivery time.",
    "de": "Ein leeres Lieferdatum kann bedeuten, dass das Paket noch unterwegs ist oder das Datum fehlt. Vergleiche den Versandstatus und markiere nur zugestellte Sendungen ohne Datum zur Nachprüfung. Wer bei offenen Sendungen das heutige Datum einsetzt, verkürzt die gemessene Lieferzeit künstlich.",
    "zh": "空白送达日期既可能表示仍在运输，也可能是漏填。请结合状态列筛选已送达但没有日期的订单。如果给运输中的包裹填写今天的日期，统计出的配送时间就会偏短。"
  },
  "spreadsheet-import-calculation-contract": {
    "tr": "Ürün kodu 0007 ve miktar 7 aynı görünmeye başlarsa hesaplamadan önce içe aktarma ayarlarını düzeltin. Kodu metin, miktarı sayı olarak alın. Dışa aktarılan CSV’yi düz metin olarak açıp dört hanenin korunduğunu denetleyin.",
    "en": "A product code of 0007 should remain distinct from a quantity of 7. Import the code as text, keep quantity numeric and open the exported CSV as plain text to check that all four digits survived.",
    "de": "Artikelnummer 0007 und Menge 7 müssen unterschiedlich behandelt werden. Importiere die Nummer als Text und die Menge als Zahl. Öffne die exportierte CSV anschließend in einem Texteditor und prüfe die vier Stellen der Artikelnummer.",
    "zh": "商品编号 0007 与数量 7 需要不同的导入方式。编号按文本导入，数量保持数值类型。用纯文本编辑器打开导出的 CSV，确认编号仍然保留四位。"
  }
};

type Section = { heading: string; paragraphs: readonly string[]; bullets?: readonly string[] };
const exercises: Record<string, Record<Locale, string[]>> = guideExercises;

const notes: Record<string, Partial<Record<Locale, string[]>>> = fieldNotes;

export function guideSections(slug: string, locale: Locale, sections: readonly Section[]): readonly Section[] {
  const additions = [exercises[slug]?.[locale], notes[slug]?.[locale]]
    .flatMap(chapter => chapter ? [{ heading: chapter[0], paragraphs: chapter.slice(1) }] : []);
  return additions.length ? [...sections, ...additions] : sections;
}

export function guideModified(slug:string,locale:Locale,previous:string) {
  if (notes[slug]?.[locale] && previous < "2026-12-28") return "2026-12-28";
  if (exercises[slug]?.[locale] && previous < "2026-12-21") return "2026-12-21";
  if ((walkthroughs[slug] || slug === "liste-csv-json-cihazda-temizleme") && previous < "2026-12-20") return "2026-12-20";
  return previous < "2026-12-13" && guideCases[slug]?.[locale] ? "2026-12-13" : previous;
}

// Some extended descriptions include the opening exercise verbatim.
// Keep the full exercise with its section and use only the introduction above it.
export function guideIntroduction(description: string, excerpt: string, sections: readonly Section[]) {
  const paragraphs = sections.flatMap(section => section.paragraphs);
  const shorten = (text: string) => {
    const repeated = paragraphs.find(p => p.length > 25 && text.endsWith(p) && text.length > p.length);
    return repeated ? text.slice(0, -repeated.length).trim() : text;
  };
  const detail = shorten(description);
  const intro = shorten(excerpt);
  const lead = detail.startsWith(intro) ? detail : intro;
  const summary = lead.includes(detail) || paragraphs.includes(detail) ? "" : detail;
  return { lead, summary };
}
