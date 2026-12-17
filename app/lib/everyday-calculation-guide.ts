import type { LocalizedGuide } from "./localized-guides";
import type { ArticleSection, Post } from "./posts";
import type { Locale } from "./site";

const slug = "gunluk-hesaplamalari-e-tablo-olmadan";
const updated = "2026-12-17";
const section = (heading: string, ...paragraphs: string[]): ArticleSection => ({ heading, paragraphs });

export const everydaySamples = {
  split: { subtotal: "100", tax: "8", tip: "10", people: "3", tipOnTax: "no" },
  taxInput: "price=250\ntax=20\ndiscounts=10,5",
  pack: { priceA: "64", sizeA: "1", unitA: "kg", priceB: "42", sizeB: "600", unitB: "g" },
};

const descriptions = {
  tr: "Üç kurgusal örnekle hesabı bölün, ardışık indirimi kontrol edin ve gram başına fiyatı karşılaştırın.",
  en: "Split a bill, check successive discounts, and compare price per gram using three worked examples.",
  de: "Drei Beispiele zum Aufteilen einer Rechnung, zu aufeinanderfolgenden Rabatten und zum Preis je Gramm.",
  zh: "用三个算例练习分摊账单、核对连续折扣后的实付价，并比较不同包装的每克单价。",
};
const massSource = {
  url: "https://www.bipm.org/en/publications/si-brochure",
  title: { tr: "BIPM SI Broşürü: kütle ve SI önekleri", en: "BIPM SI Brochure: mass and SI prefixes", de: "BIPM-SI-Broschüre: Masse und SI-Vorsätze", zh: "BIPM《国际单位制手册》：质量和 SI 词头" },
};
const copy: Record<Locale, ArticleSection[]> = {
  tr: [
    section("Hesabı bölerken bahşişin tabanını seçin",
      "Kurgusal hesabın ara toplamı 100, vergi veya servis tutarı 8. Bahşiş oranı %10, kişi sayısı 3. Bahşiş ve Hesap Bölüştürücü’de vergi hariç tabanı seçin. Bahşiş 10, genel toplam 118, ekranda kişi başı 39,33 olmalı.",
      "Tabanı vergi dahil olarak değiştirince %10, 108 üzerinden hesaplanır; bahşiş 10,80, genel toplam 118,80, kişi başı 39,60 olur. Bu iki seçenekten hangisini kullanacağınıza hesabı paylaşanlar karar verir; araç bir bahşiş önermez."),
    section("Son kuruşu toplamdan kontrol edin",
      "İlk örnekte 39,33’ü üç kişiye uygularsanız toplam 117,99 eder. Hesabı iki ondalığa yuvarlayan bir para biriminde iki kişi 39,33, bir kişi 39,34 öderse toplam yeniden 118 olur. Araç ortalama gösterir, aradaki kuruşu bir kişiye otomatik yüklemez.",
      "Kişi sayısı 0 ise işlem yapılmamalı. Bir kişi peşin ödeme yaptıysa, önce toplam payları bulun ve avansı yalnızca o kişinin payından çıkarın."),
    section("İki indirimi toplayıp tek oran yapmayın",
      "KDV ve İndirim Hesaplayıcı’da ‘Fiyat vergi hariç’ modunu seçin. Ham metin alanında üç ayrı satır kullanın: price=250, tax=20, discounts=10,5. Virgül bu örnekte iki indirim oranını ayırır.",
      "%10 indirim 250’yi 225’e, sonraki %5 indirim 225’i 213,75’e düşürür. Etkili indirim %14,5; örnek vergi 42,75 ve toplam 256,50. tax=20 yalnızca kurgusal girdi, yürürlükteki KDV oranı değil. %101 indirim reddedilir."),
    section("Etiket fiyatı ile gram başına fiyatı ayırın",
      "Birim Fiyat Karşılaştırıcı’da A için 64 ve 1 kg, B için 42 ve 600 g girin. B kasada daha az tutar ama A gram başına daha ucuz: araç 64/kg ve 70/kg gösterir; bunlar sırasıyla 0,064/g ve 0,070/g. B’nin A ile aynı birim fiyata gelmesi için toplam fiyatı 38,40 olmalı.",
      "600 g yerine 600 ml girmek karşılaştırmayı geçersiz kılar; yoğunluğu bilmeden ağırlık ve hacmi bir araya getirmeyin. Gram başına en düşük fiyat, paketin tamamını kullanacağınız veya kasada daha az ödeyeceğiniz anlamına gelmez."),
  ],
  en: [
    section("Choose what the tip is calculated on",
      "Our invented bill has a subtotal of 100 and a tax or service amount of 8. Set a 10% tip and three people in the Tip and Bill Splitter, and choose the before-tax basis. Expect a tip of 10, a grand total of 118, and a displayed share of 39.33.",
      "Switch to the including-tax basis. The same 10% now applies to 108: tip 10.80, total 118.80, share 39.60. The group chooses its basis; the calculator does not recommend a tip."),
    section("Account for the last cent instead of trusting the displayed average",
      "In the first example, paying 39.33 each adds up to 117.99. In a currency with two decimal places, two shares of 39.33 and one of 39.34 make 118. The tool shows an average, not who should pay the rounding difference.",
      "A party size of 0 should be rejected. If someone paid a deposit, calculate everyone's share first and subtract the deposit from that person's share only."),
    section("Apply each discount to the amount that is left",
      "In VAT and Discount Calculator choose “Price excludes tax.” Enter price=250, tax=20, and discounts=10,5 on three separate lines in the raw field. Here the comma separates the two discount rates.",
      "The first 10% takes 250 to 225; the next 5% takes 225 to 213.75. The effective discount is 14.5%. Example tax is 42.75 and the total 256.50. The example's 20% is made up, not today's tax rate. A 101% discount is rejected."),
    section("Separate shelf price from price per gram",
      "Compare A at 64 for 1 kg and B at 42 for 600 g. B costs less at the register; A is cheaper per gram: the tool shows 64/kg and 70/kg, equivalent to 0.064/g and 0.070/g. For B to match A's price per gram it would need to cost 38.40.",
      "Changing B to 600 ml makes the comparison invalid. Compare weight with weight, not with volume unless you have a justified conversion. The lower price per gram does not mean you'll use the whole pack or spend less today."),
  ],
  de: [
    section("Die Grundlage für das Trinkgeld auswählen",
      "Fiktive Rechnung: Zwischensumme 100, Steuer oder Service 8. Im Trinkgeldrechner 10 % und drei Personen einstellen und die Grundlage ohne Steuer wählen. Erwartet werden Trinkgeld 10, Gesamtsumme 118 und ein angezeigter Pro-Kopf-Betrag von 39,33.",
      "Mit Steuer beziehen sich die 10 % auf 108. Das Trinkgeld steigt auf 10,80, die Summe auf 118,80 und der Betrag pro Person auf 39,60. Die Gruppe entscheidet, welche Grundlage gilt; das Werkzeug empfiehlt keine Trinkgeldhöhe."),
    section("Den letzten Cent gegen die Gesamtsumme prüfen",
      "Dreimal 39,33 ergeben im ersten Beispiel 117,99. Bei einer Währung mit zwei Nachkommastellen ergeben zwei Anteile von 39,33 und ein Anteil von 39,34 genau 118. Der Rechner zeigt den Durchschnitt, nicht die Person, die freiwillig den Rest übernimmt.",
      "Die Teilnehmerzahl 0 ist ungültig. Hat jemand bereits angezahlt, zuerst die vollen Anteile ausrechnen und die Anzahlung nur von dem Anteil dieser Person abziehen."),
    section("Zwei Rabatte nacheinander, nicht als Summe rechnen",
      "Im Steuer- und Rabattrechner “Preis ohne Steuer” wählen. In das Textfeld je eine Zeile schreiben: price=250, tax=20, discounts=10,5. Das Komma trennt in diesem Feld die beiden Rabattsätze.",
      "Nach 10 % bleiben von 250 noch 225; weitere 5 % ergeben 213,75. Der effektive Rabatt ist 14,5 %, die Beispielsteuer 42,75 und der Gesamtbetrag 256,50. 20 % ist nur ein fiktiver Eingabewert, kein geltender Steuersatz. 101 % Rabatt wird abgelehnt."),
    section("Kassenpreis und Preis je Gramm trennen",
      "A kostet 64 für 1 kg, B 42 für 600 g. B kostet an der Kasse weniger, A ist je Gramm günstiger: die Anzeige 64/kg und 70/kg entspricht 0,064/g und 0,070/g. Erst bei 38,40 hätte B denselben Grundpreis wie A.",
      "600 ml statt 600 g macht den Vergleich ungültig. Masse und Volumen nicht ohne begründete Umrechnung vergleichen. Der niedrigere Preis je Gramm garantiert weder weniger Ausgaben noch, dass Sie das ganze Paket verbrauchen."),
  ],
  zh: [
    section("先选小费的计算基础",
      "虚构账单：小计 100，税费或服务费 8。把小费设为 10%，人数设为 3，选择税前计算。预期小费 10，总计 118，显示每人 39.33。",
      "改成含税计算，10% 就按 108 算：小费 10.80，总计 118.80，每人 39.60。采用哪种方式由大家决定；工具不会推荐小费金额。"),
    section("用总额核对最后一分",
      "第一个例子里，三个 39.33 合计 117.99。若货币精确到两位小数，两人各付 39.33，再由一人付 39.34，合计正好 118。工具显示的是平均值，不替大家分配尾差。",
      "人数为 0 时应报错。若有人付过订金，应先算好每人的份额，再从这个人的份额中扣除订金。"),
    section("连续折扣不等于把两个百分数相加",
      "在税费与折扣工具里选择“价格未含税”。在原始文本框分三行填写 price=250、tax=20、discounts=10,5。这里的英文逗号分隔两个折扣率。",
      "先打九折，250 变成 225；再减 5%，得到 213.75。实际折扣率为 14.5%，例中的税额为 42.75，含税合计 256.50。20% 只是虚构的输入，不是现行税率；折扣 101% 会被拒绝。"),
    section("标签价格和每克单价分开看",
      "A 包 1 kg，价格 64；B 包 600 g，价格 42。B 结账更便宜，但 A 每克更便宜：工具显示 64/kg 与 70/kg，分别等于 0.064/g 和 0.070/g。B 要降到 38.40，才与 A 的每克单价相同。",
      "把 B 改成 600 ml 会导致无法比较。没有可靠换算关系，不要把质量和体积放在一起比；每克单价更低，也不代表这次付得少或一定能用完整包。"),
  ],
};

export function withEverydayPost(post: Post): Post {
  if (post.slug !== slug) return post;
  return {
    ...post, updated,
    description: { tr: descriptions.tr, en: descriptions.en },
    readTime: { tr: "4 dk", en: "4 min" },
    sources: [...(post.sources ?? []), { url: massSource.url, title: { tr: massSource.title.tr, en: massSource.title.en } }],
    sections: { tr: copy.tr, en: copy.en },
  };
}

export function withEverydayLocalized(guide: LocalizedGuide): LocalizedGuide {
  if (guide.slug !== slug) return guide;
  return {
    ...guide, updated,
    sources: [...(guide.sources ?? []), { url: massSource.url, title: { de: massSource.title.de, zh: massSource.title.zh } }],
    copy: {
      de: { ...guide.copy.de, description: descriptions.de, readTime: "4 Min.", sections: [...guide.copy.de.sections.slice(0, 1), ...copy.de] },
      zh: { ...guide.copy.zh, description: descriptions.zh, readTime: "约 4 分钟", sections: copy.zh },
    },
  };
}
