import { parseCsv } from "../lib/csv-conversion";
import { deduplicateCsvRows, formatCsvRows } from "../lib/csv-table-operations";
import { postPath, toolPath, type Locale } from "../lib/site";

// Run both choices at build time with the same "keep first" operation as the tool.
export function OrderExample({ locale }: { locale: Locale }) {
  const l = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const order = l("Sipariş", "Order", "Auftrag", "订单");
  const item = l("Ürün", "Item", "Artikel", "商品");
  const amount = l("Tutar", "Amount", "Betrag", "金额");
  const pen = l("Kalem", "Pen", "Stift", "笔");
  const book = l("Defter", "Notebook", "Heft", "本子");
  const rows = [["B17", pen, "30"], ["B17", book, "50"], ["B18", pen, "15"]];
  const csv = formatCsvRows([[order, item, amount], ...rows]);
  const totals = [[order], [order, item]].map(keys => {
    const { output } = deduplicateCsvRows(csv, keys, "first", locale);
    return parseCsv(output, locale).slice(1).reduce((sum, row) => sum + Number(row[2]), 0);
  });

  return <section className="container order-example" aria-labelledby="order-question" id="order-example">
    <div>
      <p className="home-eyebrow">{l("Veri kontrolü · Örnek siparişler", "Data check · Sample orders", "Datencheck · Beispielaufträge", "数据核对 · 订单示例")}</p>
      <h2 id="order-question">{l("Aynı sipariş iki kez mi yazılmış?", "Was the same order entered twice?", "Wurde ein Auftrag doppelt erfasst?", "同一订单录入了两次吗？")}</h2>
      <p>{l(
        "B17’de iki ayrı ürün var. Aynı saydığın satırlardan yalnızca ilki kalırsa toplam nasıl değişir?",
        "B17 has two different items. How does the total change if you keep only the first row for each match?",
        "B17 enthält zwei Artikel. Wie ändert sich die Summe, wenn bei Übereinstimmung nur die erste Zeile bleibt?",
        "B17 包含两种商品。假如每组匹配的记录只保留第一行，合计金额会怎样变化？")}</p>
      <p>{l(
        "Gerçek bir listede aynı ürün iki kez de alınabilir. Varsa sipariş kalemi numarasını kullan ve silmeden önce toplamı asıl fişle karşılaştır.",
        "A shopper can buy the same item twice. Use a line ID when available and compare the total with the original receipt before deleting anything.",
        "Derselbe Artikel kann zweimal gekauft werden. Verwende möglichst die Positionsnummer und vergleiche die Summe vor dem Löschen mit dem Beleg.",
        "顾客也可能购买两次同一商品。如果有订单明细编号，优先用它来核对，删除前再与原始小票的总额比较。")}</p>
    </div>
    <div className="order-sheet">
      <table aria-labelledby="order-question">
        <thead><tr>{[order, item, amount].map(title => <th key={title} scope="col">{title}</th>)}</tr></thead>
        <tbody>{rows.map(([id, name, value]) =>
          <tr key={id+name}><td>{id}</td><td>{name}</td><td>{value}</td></tr>)}</tbody>
      </table>
      <fieldset>
        <legend>{l("Hangi alanlar eşleşsin?", "Which fields must match?", "Welche Felder sollen übereinstimmen?", "用哪些字段判断重复？")}</legend>
        <label><input type="radio" name="order-key" value="order" defaultChecked />{order}</label>
        <label><input type="radio" name="order-key" value="pair" />{order} + {item}</label>
      </fieldset>
      <div className="order-result" aria-live="polite" aria-atomic="true">
        <p><strong>{l("Toplam", "Total", "Summe", "合计")} {totals[0]}</strong> · {l("B17’nin ikinci satırı elendi. Defterin bedeli olan 50 eksik.", "B17 lost its second line. The notebook’s 50 is missing.", "Die zweite Zeile von B17 fällt weg. Die 50 für das Heft fehlen.", "B17 的第二行被删去，少算了本子的 50。")}</p>
        <p><strong>{l("Toplam", "Total", "Summe", "合计")} {totals[1]}</strong> · {l("Üç satır da kaldı. B17’nin iki ürünü birlikte 80, B18 ise 15.", "All three rows remain. B17 adds up to 80 and B18 adds 15.", "Alle drei Zeilen bleiben. B17 ergibt 80 und B18 weitere 15.", "三行都保留了。B17 的两件商品共计 80，B18 为 15。")}</p>
      </div>
    </div>
    <div className="order-links">
      <a href={toolPath(locale, "csv-tekil-satir-ayiklayici") + "/#tool-workbench"}>{l("Kendi CSV dosyanı kontrol et", "Check your CSV", "Eigene CSV prüfen", "检查自己的 CSV")} →</a>
      <a href={postPath(locale, "liste-csv-json-cihazda-temizleme") + "/"}>{l("Veri temizleme rehberi", "Data cleanup guide", "Daten bereinigen", "数据清理指南")}</a>
    </div>
  </section>;
}
