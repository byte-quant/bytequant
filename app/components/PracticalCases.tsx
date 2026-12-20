import Link from "next/link";
import { pathFor, toolPath, type Locale } from "../lib/site";

export function PracticalCases({ locale }: { locale: Locale }) {
  const l = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const rows = [
    {
      category: l("Görsel", "Image", "Bild", "图片"),
      answer: l("Form piksel ölçüsü istiyorsa boyutlandır. Sınır MB cinsindense önce bir kopyayı sıkıştır.", "Resize for a pixel limit. For a limit in MB, compress a copy first.", "Bei Pixelvorgaben die Maße ändern. Bei einem MB-Limit zuerst eine Kopie komprimieren.", "若限制像素，请调整尺寸。若限制文件大小，请先压缩副本。"),
      start: l("Boyutlandır", "Resize", "Skalieren", "调整尺寸"),
      title: l("Fotoğraf yükleme sınırını aşıyor", "Photo too large to upload", "Foto zu groß zum Hochladen", "照片超出上传限制"),
      story: l("Başvuru formu 1 MB istiyor, fotoğrafın 3,6 MB. Önce kopyasını al. 4000 × 3000 pikseli 2000 × 1500 yapınca piksel sayısı dörtte bire iner. Dosya boyutu aynı oranda düşmeyebilir.", "A form allows 1 MB and your photo is 3.6 MB. Work on a copy. Going from 4000 × 3000 to 2000 × 1500 cuts the pixel count to a quarter. File size may fall by a different amount.", "Das Formular erlaubt 1 MB, dein Foto hat 3,6 MB. Arbeite mit einer Kopie. Von 4000 × 3000 auf 2000 × 1500 sinkt die Pixelzahl auf ein Viertel. Die Dateigröße kann anders abnehmen.", "表单限制为 1 MB，照片却有 3.6 MB。先复制文件。把 4000 × 3000 缩到 2000 × 1500，像素总数变为四分之一，文件体积未必同比下降。"),
      check: l("Boyutu hâlâ yüksekse sıkıştır. Son dosyayı gerçek ölçekte açıp küçük yazıları ve formun istediği asgari çözünürlüğü kontrol et.", "Compress further if needed. Open at actual size, inspect fine print and check the minimum dimensions required by the form.", "Bei Bedarf komprimieren. Prüfe kleine Schrift bei Originalgröße und die vom Formular geforderten Mindestmaße.", "若仍超限，再压缩。按实际大小检查小字，并核对表单要求的最低分辨率。"),
      links: [["gorsel-boyutlandirici", l("Boyutlandır","Resize","Skalieren","调整尺寸")],["gorsel-sikistirici",l("Sıkıştır","Compress","Komprimieren","压缩")]],
    },
    {
      category: l("Tablo", "Spreadsheet", "Tabelle", "表格"),
      answer: l("Başlık satırındaki ayırıcıyı bul. Fiyatlardaki ondalık virgülleri aynı hücrede tut.", "Find the delimiter in the header. Keep decimal commas inside the price cells.", "Trennzeichen in der Kopfzeile prüfen. Dezimalkommas gehören in die Preiszelle.", "查看表头中的分隔符，保留价格单元格内的小数逗号。"),
      start: l("Ayırıcıyı bul", "Find the delimiter", "Trennzeichen finden", "检测分隔符"),
      title: l("CSV tek sütunda açılıyor", "CSV opens in one column", "CSV landet in einer Spalte", "CSV 只有一列"),
      story: l("Ürün;Fiyat başlığının altında Kalem;12,50 var. Virgülden bölersen “Kalem;12” ürün, “50” fiyat olur. İki sütun görmen bu yüzden yeterli bir kontrol sayılmaz.", "Under Product;Price you see Pen;12,50. Splitting on the comma yields “Pen;12” as product and “50” as price. Counting two fields alone misses the error.", "Unter Artikel;Preis steht Stift;12,50. Am Komma getrennt entstehen „Stift;12“ und „50“. Wer nur zwei Felder zählt, übersieht den Fehler.", "标题为 商品;价格，下一行是 笔;12,50。用逗号分隔会把“笔;12”当商品，“50”当价格。只核对列数就会漏掉这个错误。"),
      check: l("Ayırıcı olarak noktalı virgülü seç. Önizlemede hem başlık hem veri iki alana ayrılmalı ve 12,50 tek hücrede kalmalı.", "Select semicolon. In preview, header and row should each have two fields, with 12,50 in a single cell.", "Wähle das Semikolon. Kopf- und Datenzeile brauchen je zwei Felder. 12,50 muss in einer Zelle bleiben.", "选择分号。预览时标题和数据各有两列，12,50 必须保留在同一格。"),
      links: [["csv-ayirac-tespit-araci",l("Ayırıcıyı bul","Detect delimiter","Trennzeichen finden","检测分隔符")],["csv-inceleyici",l("Tabloyu incele","Inspect table","Tabelle prüfen","检查表格")]],
    },
    {
      category: l("Belgeler", "Documents", "Dokumente", "文档"),
      answer: l("Formu eklerden önce yerleştir. Birleştirdikten sonra ilk ekin başladığı sayfayı kontrol et.", "Place the form before the attachments. After merging, check where the first attachment starts.", "Formular vor die Anlagen setzen. Nach dem Verbinden den Beginn der ersten Anlage prüfen.", "将表单放在附件前。合并后检查第一个附件的起始页。"),
      start: l("PDF’leri birleştir", "Merge the PDFs", "PDFs verbinden", "合并 PDF"),
      title: l("Belgeleri tek PDF olarak göndermeliyim", "I need to send a single PDF", "Mehrere Belege als eine PDF", "需要合并为一份 PDF"),
      story: l("İki sayfalık form ve üç sayfalık ekten toplam beş sayfa bekliyorsun. Ekin son sayfası boş görünüyorsa önce yakınlaştır. Soluk bir kaşe veya sayfa numarası olabilir.", "A two-page form and a three-page appendix should give five pages. If the last page looks blank, zoom in before removing it. A faint stamp or page number may be there.", "Zwei Seiten Formular und drei Seiten Anhang ergeben fünf Seiten. Wirkt die letzte leer, zoome vor dem Entfernen hinein. Dort könnte ein blasser Stempel stehen.", "两页表格加三页附件应有五页。若末页看似空白，先放大检查是否有浅色印章或页码。"),
      check: l("Formu ilk sıraya al. Çıktıyı yeniden aç. İkinci sayfadan üçüncüye geçerken ekin doğru başladığını ve son sayfanın yerinde olduğunu doğrula.", "Put the form first and reopen the result. Check the transition from page two to three and confirm that the final page is present.", "Formular zuerst einfügen. Ergebnis öffnen, Übergang von Seite zwei auf drei und die letzte Seite prüfen.", "先放表格，再打开结果。检查第 2 页到第 3 页的衔接，并确认末页完整。"),
      links: [["pdf-birlestirme",l("PDF birleştir","Merge PDFs","PDFs verbinden","合并 PDF")],["pdf-bolme",l("Sayfa ayır","Split pages","Seiten trennen","拆分页面")]],
    },
  ];
  return <section className="container desk-cases" aria-labelledby="practical-cases-title">
    <div className="home-section-heading"><div><h2 id="practical-cases-title">{l("Günlük sorunlara pratik çözümler", "Everyday fixes", "Praktische Lösungen", "日常问题实解")}</h2></div><Link className="home-text-link" href={pathFor(locale,"tools")}>{l("Tüm araçlar","All tools","Alle Werkzeuge","全部工具")} →</Link></div>
    <div className="desk-case-cards">{rows.map(({ category, title, answer, start, story, check, links }, index) => <article key={title}>
      <p className="desk-case-category">
        {category}
        <svg viewBox="0 0 86 58" width="86" height="58" fill="none" aria-hidden="true">
          <circle cx="44" cy="29" r="28" fill="currentColor" opacity=".09"/>
          <rect x="19" y="14" width="47" height="35" rx="6" transform="rotate(10 42 32)" fill="currentColor" opacity=".32"/>
          <g transform="rotate(-8 42 29)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
            <rect x="16" y="9" width="48" height="35" rx="6" fill="var(--surface)" />
            {index === 0 ? <>
              <path d="M22 36l11-12 9 9 5-5 10 8z" fill="currentColor" fillOpacity=".25" />
              <circle cx="50" cy="19" r="3" fill="currentColor" />
            </> : index === 1 ? <>
              <path d="M17 19h46M17 31h46M31 19v24m17-24v24" />
              <path d="M21 14h38" strokeWidth="6" opacity=".28"/>
            </> : <>
              <path d="M24 19h31M24 26h31M24 33h14" />
              <circle cx="59" cy="40" r="10" fill="currentColor"/>
              <path d="M54 40h10m-5-5v10" stroke="var(--surface)" />
            </>}
          </g>
        </svg>
      </p>
      <h3>{title}</h3>
      <p className="case-answer">{answer}</p>
      <div className="case-options">
        <a className="desk-case-action" href={toolPath(locale,links[0][0]) + "/#tool-workbench"}>{start} →</a>
        <a className="case-related" href={toolPath(locale,links[1][0]) + "/#tool-workbench"}>{links[1][1]}</a>
      </div>
      <details><summary>{l("Örnek ve kontrol", "Example and check", "Beispiel und Prüfung", "示例与检查")}</summary><p>{story}</p><p><strong>{l("Son kontrol","Final check","Abschlussprüfung","最后检查")}</strong> · {check}</p></details>
    </article>)}</div>
  </section>;
}
