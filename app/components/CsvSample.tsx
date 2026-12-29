import { useMemo } from "react";
import type { Locale } from "../lib/site";
import { csvPreview } from "../lib/output-inspection";

export function CsvSample({ source, locale }: { source: string; locale: Locale }) {
  const sample = useMemo(() => csvPreview(source,locale),[source,locale]);
  if (!sample) return null;
  const t = (tr:string,en:string,de:string,zh:string) => ({tr,en,de,zh})[locale];
  const [headers,...rows] = sample.preview;
  const title = t("Sütunları kontrol et","Check columns","Spalten prüfen","检查列");
  return <details className="csv-inspection">
    <summary>{title} · {sample.records} × {sample.columns}</summary>
    {sample.drift >= 0 && <p>{t("İlk farklı genişlikteki kayıt","First record with a different width","Erster Datensatz mit abweichender Breite","列数不同的第一条记录")} · {sample.drift+1}</p>}
    {sample.clipped && <small>{t("En fazla 5 kayıt ve 8 sütun gösteriliyor.","Preview limited to 5 records and 8 columns.","Vorschau mit bis zu 5 Datensätzen und 8 Spalten.","最多显示 5 条记录和 8 列。")}</small>}
    <div className="structured-table-scroll" tabIndex={0} role="region" aria-label={title}>
      <table>
        <thead><tr>{headers.map((header,i)=><th scope="col" key={i}>{header || "—"}</th>)}</tr></thead>
        <tbody>{rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>;
}
