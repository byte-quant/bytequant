/* eslint-disable @next/next/no-img-element -- Blob URL previews cannot use Next Image static optimization. */
"use client";

import { pageSelection } from "../lib/output-inspection";

import { useEffect, useRef, useState, type ReactNode } from "react";
import "./PdfWorkbench.css";
import { appendDocument, imagePage, type PageMode } from "../lib/pdf-pages";
import type { Locale } from "../lib/site";
import { ToolNotice, type ToolNoticeData } from "./ToolNotice";

const MAX_IMAGE_BYTES = 25_000_000;
const MAX_PDF_BYTES = 50_000_000;
const MAX_PIXELS = 40_000_000;

type PdfLib = typeof import("pdf-lib");
type ImageMime = "image/png" | "image/jpeg" | "image/webp";
type BlobResult = { url: string; blob: Blob; filename: string };

function Frame({ locale, children, onDemo, onClear, busy = false }: { locale: Locale; children: ReactNode; onDemo: () => void | Promise<void>; onClear: () => void; busy?: boolean }) {
  const copy = {
    tr: { aria: "Dönüştürücü çalışma alanı", local: "Dosyalar yalnızca etkin tarayıcı sekmesinde işlenir.", demo: "Örnek veri yükle", clear: "Temizle" },
    en: { aria: "Converter workbench", local: "Files are processed only in the active browser tab.", demo: "Load example", clear: "Clear" },
    de: { aria: "Konverter-Arbeitsbereich", local: "Dateien werden nur im aktiven Browser-Tab verarbeitet.", demo: "Beispiel laden", clear: "Leeren" },
    zh: { aria: "转换工具工作区", local: "文件仅在当前浏览器标签页中处理。", demo: "加载示例", clear: "清除" },
  }[locale];
  return <section className="workbench specialized-workbench converter-workbench" aria-label={copy.aria}>
    <div className="workbench-bar"><span className="local-status"><i />{copy.local}</span><div className="workbench-bar-actions"><button type="button" className="demo-button" disabled={busy} onClick={() => void onDemo()}>{copy.demo}</button><button type="button" className="ghost-button" disabled={busy} onClick={onClear}>{copy.clear}</button></div></div>
    {children}
  </section>;
}

function useBlobResult() {
  const [result, setResultState] = useState<BlobResult | null>(null);
  const currentUrl = useRef("");
  const clearResult = () => {
    if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
    currentUrl.current = "";
    setResultState(null);
  };
  const setResult = (blob: Blob, filename: string) => {
    if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
    const url = URL.createObjectURL(blob);
    currentUrl.current = url;
    setResultState({ url, blob, filename });
  };
  useEffect(() => () => { if (currentUrl.current) URL.revokeObjectURL(currentUrl.current); }, []);
  return { result, setResult, clearResult };
}

function sizeLabel(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function blobPart(bytes: Uint8Array) {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

function downloadResult(result: BlobResult) {
  const link = document.createElement("a");
  link.href = result.url;
  link.download = result.filename;
  link.click();
}

function errorText(error: unknown, locale: Locale) {
  const label=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const detail = error instanceof Error ? error.message : String(error);
  if (/image too large/i.test(detail)) return label("Görsel 25 MB sınırını aşıyor. Daha küçük bir kaynak seçin.", "The image exceeds the 25 MB limit. Choose a smaller source.", "Das Bild überschreitet 25 MB. Wähle eine kleinere Datei.", "图片超过 25 MB，请选择较小的文件。");
  if (/dimensions|40 megapixel/i.test(detail)) return label("Görselin çözünürlüğü 40 megapiksel güvenlik sınırını aşıyor veya boyut bilgisi okunamıyor.", "The image exceeds the 40-megapixel safety limit or its dimensions cannot be read.", "Das Bild hat mehr als 40 Megapixel oder seine Maße sind nicht lesbar.", "图片超过 4000 万像素或无法读取尺寸。");
  if (/canvas unavailable|encoding failed/i.test(detail)) return label("Tarayıcı bu görsel biçimi için gerekli Canvas kodlayıcısını sunmuyor. Güncel bir tarayıcıda PNG/JPG çıktısını deneyin.", "The browser does not provide the Canvas encoder needed for this format. Try PNG/JPG output in a current browser.", "Dieser Browser kann das Format nicht kodieren. Versuche PNG oder JPG in einem aktuellen Browser.", "浏览器无法编码此格式，请使用新版浏览器并尝试 PNG 或 JPG。");
  if (/encrypted/i.test(detail)) return label("Şifreli PDF açılamadı. ByteQuant parola istemez veya şifre korumasını aşmaz; dosyanın kilidini yetkili uygulamada kaldırıp yeniden deneyin.", "The encrypted PDF could not be opened. ByteQuant does not request passwords or bypass protection; unlock an authorized copy in its source application and try again.", "Die PDF ist verschlüsselt. Öffne eine autorisierte Kopie in der ursprünglichen Anwendung und entferne dort den Schutz.", "PDF 已加密。请在原应用中打开获授权的副本并解除保护。");
  if (/invalid|parse|header|pdf/i.test(detail)) return label("Dosya geçerli veya desteklenen bir PDF/görsel olarak okunamadı. Dosyanın bozuk olmadığını ve doğru uzantıyı kullandığını kontrol edin.", "The file could not be read as a valid supported PDF or image. Check that it is not corrupted and uses the correct extension.", "Die Datei ist nicht lesbar. Prüfe die Erweiterung und ob das Bild oder PDF beschädigt ist.", "无法读取文件。请检查扩展名以及 PDF 或图片是否损坏。");
  return label(`İşlem tamamlanamadı: ${detail}`, `The operation could not be completed: ${detail}`, `Vorgang fehlgeschlagen. ${detail}`, `操作失败。${detail}`);
}

function FilePicker({ locale, files, accept, multiple, onFiles, busy }: { locale: Locale; files: File[]; accept: string; multiple?: boolean; onFiles: (files: File[]) => void; busy:boolean }) {
  const pdf=accept.includes("pdf");
  const formats=accept.split(",").filter(x=>x.startsWith(".")).map(x=>x.slice(1).toUpperCase()).join(" · ");
  const label=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const cap=pdf?MAX_PDF_BYTES:MAX_IMAGE_BYTES;
  return <div className="converter-picker">
    <label><input type="file" accept={accept} multiple={multiple} disabled={busy} onChange={event=>{
      const picked=Array.from(event.target.files??[]);
      event.target.value="";
      if(picked.length)onFiles(picked);
    }}/>
      <span aria-hidden="true">＋</span>
      <strong>{pdf?label("PDF seç","Choose PDF","PDF wählen","选择 PDF"):label("Görsel seç","Choose image","Bild wählen","选择图片")}</strong>
      <small>{formats} · ≤ {cap/1_000_000} MB{!pdf && " · 40 MP"}</small>
    </label>
    {files.length>0 && <ul className="file-queue">{files.map((file,index)=>
      <li key={index}><span><strong>{file.name}</strong>
        <small>{sizeLabel(file.size)} · {file.size.toLocaleString(locale)} {label("bayt","bytes","Byte","字节")}</small>
        <meter min={0} max={cap} value={file.size} aria-label={label("Dosya boyutu sınırı","File size limit","Dateigrößenlimit","文件大小上限")}/>
      </span><button type="button" disabled={busy} onClick={()=>onFiles(files.filter((_,i)=>i!==index))}
        aria-label={label("Kaldır","Remove","Entfernen","移除")+" "+file.name}>×</button></li>)}</ul>}
  </div>;
}

function ResultPanel({ locale, result, children, preview }: { locale: Locale; result: BlobResult | null; children?: ReactNode; preview?: boolean }) {
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  return <section className="converter-result"><div className="result-header">
    <span>{l("Yerel çıktı","Local output","Lokales Ergebnis","本地结果")}</span>
    <div className="output-actions"><button type="button" disabled={!result} onClick={()=>result && downloadResult(result)}>{l("İndir","Download","Herunterladen","下载")}</button></div>
  </div>{result?<>{preview && <img src={result.url} alt={l("Çıktı önizlemesi","Output preview","Ergebnisvorschau","输出预览")}/>}
    <dl className="converter-summary">
      <div><dt>{l("Dosya","File","Datei","文件")}</dt><dd>{result.filename}</dd></div>
      <div><dt>{l("Boyut","Size","Größe","大小")}</dt><dd>{sizeLabel(result.blob.size)} · {result.blob.size.toLocaleString(locale)} {l("bayt","bytes","Byte","字节")}</dd></div>
    </dl>{children}</>:<div className="empty-result">{l("İşlem tamamlandığında çıktıyı burada kontrol edebilirsin.","Review the result here after processing.","Hier kannst du das Ergebnis nach der Verarbeitung prüfen.","处理完成后可在这里检查结果。")}</div>}</section>;
}

function fileIssue(file: File|undefined,locale:Locale,svg=false) {
  if (!file) return;
  if (!file.size) return {tr:"Dosya boş. İçerik içeren bir kopya seç.",en:"The file is empty. Choose a non-empty copy.",de:"Die Datei ist leer. Wähle eine andere Kopie.",zh:"文件为空，请选择非空文件。"}[locale];
  const supported = ["image/png","image/webp","image/jpeg",...(svg ? ["image/svg+xml"] : [])];
  if (file.type && !supported.includes(file.type) && file.type !== "application/octet-stream")
    return {tr:"Listelenen görsel biçimlerinden birini seç.",en:"Choose one of the listed image formats.",de:"Wähle eines der angegebenen Bildformate.",zh:"请选择列出的图片格式。"}[locale];
  if (file.size>MAX_IMAGE_BYTES) return {tr:"En fazla 25 MB boyutunda bir görsel seç.",en:"Choose an image up to 25 MB.",de:"Wähle ein Bild mit höchstens 25 MB.",zh:"请选择不超过 25 MB 的图片。"}[locale];
}

async function loadImage(file: Blob) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("invalid image"));
      image.src = url;
    });
    if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > MAX_PIXELS) throw new Error("invalid image dimensions");
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function canvasBlob(canvas: HTMLCanvasElement, type: ImageMime, quality: number) {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("image encoding failed")), type, quality));
}

async function convertImage(file: File, type: ImageMime, quality: number, maxDimension?: number, limit = 0) {
  if (file.size > MAX_IMAGE_BYTES) throw new Error("image too large");
  const image = await loadImage(file);
  const render = (maxDimension?: number) => {
  const scale = maxDimension ? Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight)) : 1;
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas unavailable");
  if (type === "image/jpeg") { context.fillStyle = "#ffffff"; context.fillRect(0, 0, width, height); }
  context.drawImage(image, 0, 0, width, height);
  return {canvas,width,height};
  };
  let frame = render(maxDimension);
  const encode = async (q:number) => {
    const blob = await canvasBlob(frame.canvas,type,q);
    if (blob.type !== type) throw new Error("image encoding failed");
    return {blob,width:frame.width,height:frame.height};
  };
  const initial = await encode(quality);
  if (!limit || initial.blob.size <= limit) return initial;
  for (let step = 0; step < 6; step++) {
    let low = .35, high = quality;
    let best = await encode(low);
    if (best.blob.size <= limit) {
      for (let i=0;i<7 && high-low>.005;i++) {
        const mid=(low+high)/2;
        const trial=await encode(mid);
        if (trial.blob.size <= limit) { low=mid; best=trial; }
        else high=mid;
      }
      return best;
    }
    const edge = Math.max(frame.width,frame.height);
    if (edge<=64) break;
    frame.canvas.width=0;
    frame=render(Math.max(64,Math.floor(edge*.92*Math.sqrt(limit/best.blob.size))));
  }
  throw new Error("size-limit");
}

async function makeDemoImage(locale: Locale) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 800;
  const context = canvas.getContext("2d")!;
  const gradient = context.createLinearGradient(0, 0, 1200, 800);
  gradient.addColorStop(0, "#0f172a");
  gradient.addColorStop(1, "#3157ff");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1200, 800);
  context.fillStyle = "#ffffff";
  context.font = "700 76px system-ui";
  context.fillText("ByteQuant", 90, 330);
  context.font = "32px system-ui";
  context.fillText(locale === "tr" ? "Yerel dönüştürme demosu" : "Local conversion demo", 95, 395);
  const blob = await canvasBlob(canvas, "image/png", 1);
  return new File([blob], "bytequant-demo.png", { type: "image/png" });
}

async function loadPdfLib(): Promise<PdfLib> {
  return import("pdf-lib");
}

async function makeDemoPdf(locale: Locale, pages = 3, name = "bytequant-demo.pdf") {
  const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (let index = 0; index < pages; index += 1) {
    const page = pdf.addPage([595.28, 841.89]);
    page.drawText("ByteQuant", { x: 64, y: 730, size: 32, font, color: rgb(0.19, 0.34, 1) });
    // StandardFonts.Helvetica uses WinAnsi, so the synthetic demo copy stays
    // ASCII-safe. User documents are copied as PDF pages and are not re-encoded.
    page.drawText(locale === "tr" ? `Yerel PDF demo - Sayfa ${index + 1}` : `Local PDF demo - Page ${index + 1}`, { x: 64, y: 680, size: 18, font });
    page.drawText(locale === "tr" ? "Yapay dosya yalnizca tarayici belleginde uretildi." : "This synthetic file was generated only in browser memory.", { x: 64, y: 640, size: 11, font });
  }
  return new File([blobPart(await pdf.save())], name, { type: "application/pdf" });
}

function validateFiles(files: File[], maxCount: number, maxBytes: number) {
  if (files.length > maxCount) throw new Error(`At most ${maxCount} files`);
  if (files.reduce((sum, file) => sum + file.size, 0) > maxBytes) throw new Error("files too large");
}

function ImageFormatWorkbench({ locale }: { locale: Locale }) {
  const label=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const [files, setFiles] = useState<File[]>([]);
  const [type, setType] = useState<ImageMime>("image/webp");
  const [quality, setQuality] = useState(88);
  const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  const [busy, setBusy] = useState(false);
  const { result, setResult, clearResult } = useBlobResult();
  const updateFiles = (next:File[])=>{
    const issue=fileIssue(next[0],locale,true);
    setFiles(issue?[]:next.slice(0,1));clearResult();setNotice(issue?{kind:"error",text:issue}:null);
  };
  const run = async () => {
    const file = files[0]; if (!file) return;
    setBusy(true); setNotice(null);
    try {
      const converted = await convertImage(file, type, quality / 100);
      const extension = type === "image/jpeg" ? "jpg" : type.split("/")[1];
      setResult(converted.blob, `${file.name.replace(/\.[^.]+$/, "")}.${extension}`);
      setNotice({ kind: "success", text: label(`${converted.width}×${converted.height} görsel bu sekmede dönüştürüldü.`, `${converted.width}×${converted.height} image converted in this tab.`, `Bild mit ${converted.width} × ${converted.height} Pixeln in diesem Tab konvertiert.`, `已在此标签页转换 ${converted.width} × ${converted.height} 像素的图片。`) });
    } catch (error) { setNotice({ kind: "error", text: errorText(error, locale) }); }
    finally { setBusy(false); }
  };
  const clear = () => { setFiles([]); clearResult(); setNotice(null); };
  return <Frame locale={locale} busy={busy} onDemo={async () => updateFiles([await makeDemoImage(locale)])} onClear={clear}><div className="converter-grid"><section className="converter-controls"><FilePicker busy={busy} locale={locale} files={files} accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml" onFiles={updateFiles} /><div className="form-pair"><label className="field-label"><span>{label("Çıktı biçimi", "Output format", "Ausgabeformat", "输出格式")}</span><select disabled={busy} value={type} onChange={(event) => {clearResult();setNotice(null);setType(event.target.value as ImageMime)}}><option value="image/webp">WebP</option><option value="image/png">PNG</option><option value="image/jpeg">JPG</option></select></label><label className="field-label"><span>{label("Kalite", "Quality", "Qualität", "质量")} · {quality}%</span><input type="range" min="40" max="100" value={quality} disabled={busy || type === "image/png"} onChange={(event) => {clearResult();setNotice(null);setQuality(Number(event.target.value))}} /></label></div><button className="primary-button converter-run" type="button" disabled={!files.length || busy} onClick={() => void run()}>{busy ? (label("Dönüştürülüyor…", "Converting…", "Konvertierung läuft…", "正在转换…")) : (label("Görseli dönüştür", "Convert image", "Bild konvertieren", "转换图片"))}</button><ToolNotice notice={notice} locale={locale} /><p className="privacy-hint">{label("SVG girdisi rasterleştirilir; PNG'den SVG'ye gerçek vektörleştirme yapılmaz. JPG şeffaf alanları beyazla doldurur.", "SVG input is rasterized; this does not claim to vectorize PNG into SVG. JPG fills transparent areas with white.", "SVG wird gerastert. JPG ersetzt transparente Bereiche durch Weiß.", "SVG 将栅格化。JPG 会将透明区域填充为白色。")}</p></section><ResultPanel locale={locale} result={result} preview /></div></Frame>;
}

function ImageCompressorWorkbench({ locale }: { locale: Locale }) {
  const label=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const [files, setFiles] = useState<File[]>([]);
  const [type, setType] = useState<ImageMime>("image/webp");
  const [quality, setQuality] = useState(76);
  const [limit,setLimit]=useState(0);
  const [maxDimension, setMaxDimension] = useState(1920);
  const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  const [busy, setBusy] = useState(false);
  const { result, setResult, clearResult } = useBlobResult();
  const updateFiles = (next:File[])=>{
    const issue=fileIssue(next[0],locale);
    setFiles(issue?[]:next.slice(0,1));clearResult();setNotice(issue?{kind:"error",text:issue}:null);
  };
  const run = async () => {
    const file = files[0]; if (!file) return;
    clearResult(); setBusy(true); setNotice(null);
    try {
      const converted = await convertImage(file, type, quality / 100, maxDimension, limit);
      const extension = type === "image/jpeg" ? "jpg" : "webp";
      setResult(converted.blob, `${file.name.replace(/\.[^.]+$/, "")}-compressed.${extension}`);
      const change = Math.round((1 - converted.blob.size / file.size) * 100);
      setNotice({ kind: change >= 0 ? "success" : "info", text: change >= 0 ? (label(`Dosya boyutu %${change} azaltıldı.`, `File size reduced by ${change}%.`, `Dateigröße um ${change} % reduziert.`, `文件大小减少了 ${change}%。`)) : (label("Bu ayarlarda çıktı kaynaktan büyük. Kaliteyi veya boyutu azaltın.", "These settings produced a larger file. Reduce quality or dimensions.", "Die Datei ist größer geworden. Reduziere Qualität oder Abmessungen.", "文件变大了，请降低质量或缩小尺寸。")) });
    } catch (error) { setNotice({ kind: "error", text: errorText(error, locale) }); }
    finally { setBusy(false); }
  };
  const clear = () => { setFiles([]); clearResult(); setNotice(null); };
  return <Frame locale={locale} busy={busy} onDemo={async () => updateFiles([await makeDemoImage(locale)])} onClear={clear}><div className="converter-grid"><section className="converter-controls"><FilePicker busy={busy} locale={locale} files={files} accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" onFiles={updateFiles} /><label className="field-label"><span>{{tr:"Hedef dosya boyutu",en:"Target file size",de:"Zieldateigröße",zh:"目标文件大小"}[locale]}</span><select disabled={busy} value={limit} onChange={event=>{setLimit(Number(event.target.value));clearResult();setNotice(null);}}>
<option value={0}>{{tr:"Sınırsız",en:"No limit",de:"Ohne Limit",zh:"不限"}[locale]}</option>
{[100,200,500,1000,2000,5000].map(k=><option key={k} value={k*1000}>≤ {k>=1000?k/1000+" MB":k+" KB"}</option>)}</select>
{limit>0 && <small>{{tr:"Önce kalite, gerekirse çözünürlük düşer. 1 MB = 1.000.000 bayt.",en:"Quality drops first, then resolution if needed. 1 MB = 1,000,000 bytes.",de:"Zuerst sinkt die Qualität, dann bei Bedarf die Auflösung. 1 MB = 1.000.000 Bytes.",zh:"先降低质量，必要时再缩小尺寸。1 MB = 1,000,000 字节。"}[locale]}</small>}</label><div className="form-pair"><label className="field-label"><span>{label("Çıktı", "Output", "Ausgabe", "输出")}</span><select disabled={busy} value={type} onChange={(event) => {clearResult();setNotice(null);setType(event.target.value as ImageMime)}}><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option></select></label><label className="field-label"><span>{label("En uzun kenar", "Longest edge", "Längste Seite", "最长边")}</span><select disabled={busy} value={maxDimension} onChange={(event) => {clearResult();setNotice(null);setMaxDimension(Number(event.target.value))}}><option value="3840">3840 px</option><option value="2560">2560 px</option><option value="1920">1920 px</option><option value="1280">1280 px</option><option value="800">800 px</option></select></label></div><label className="field-label"><span>{label("Kalite", "Quality", "Qualität", "质量")} · {quality}%</span><input type="range" min="35" max="95" disabled={busy} value={quality} onChange={(event) => {clearResult();setNotice(null);setQuality(Number(event.target.value))}} /></label><button className="primary-button converter-run" type="button" disabled={!files.length || busy} onClick={() => void run()}>{busy ? (label("Sıkıştırılıyor…", "Compressing…", "Komprimierung läuft…", "正在压缩…")) : (label("Görseli sıkıştır", "Compress image", "Bild komprimieren", "压缩图片"))}</button><ToolNotice notice={notice} locale={locale} /></section><ResultPanel locale={locale} result={result} preview>{result && files[0] && <p className="result-comparison">{label("Önce", "Before", "Vorher", "压缩前")}: {sizeLabel(files[0].size)} · {label("Sonra", "After", "Nachher", "压缩后")}: {sizeLabel(result.blob.size)} ({result.blob.size} B)</p>}</ResultPanel></div></Frame>;
}

async function imageAsPngBytes(file: File) {
  const converted = await convertImage(file, "image/png", 1);
  return new Uint8Array(await converted.blob.arrayBuffer());
}

async function pdfExamples(merge: boolean) {
  if (merge) {
    const { PDFDocument } = await loadPdfLib();
    const files = [];
    for (const labels of [["A1", "A2"], ["B1"]]) {
      const pdf = await PDFDocument.create();
      for (const label of labels) {
        const page = pdf.addPage([595.28, 841.89]);
        page.drawText(label, { x: 64, y: 650, size: 96 });
      }
      files.push(new File([blobPart(await pdf.save())], labels[0][0].charAt(0) + ".pdf", {type: "application/pdf"}));
    }
    return files;
  }
  return Promise.all([[800, 1200], [1200, 800]].map(async ([width, height], i) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = i ? "#19446a" : "#086659";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 88px system-ui";
    ctx.fillText(`0${i + 1} ↑`, 48, 128);
    ctx.font = "48px system-ui";
    ctx.fillText(`${width} × ${height} px`, 48, height - 48);
    return new File([await canvasBlob(canvas, "image/png", 1)], `0${i + 1}.png`, {type: "image/png"});
  }));
}

function PdfWorkbench({ locale, merge }: { locale: Locale; merge: boolean }) {
  const t = (tr: string, en: string, de: string, zh: string) => ({tr, en, de, zh})[locale];
  const [files, setFiles] = useState<File[]>([]);
  const [pageMode, setPageMode] = useState<PageMode>("a4");
  const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  const [summary, setSummary] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const { result, setResult, clearResult } = useBlobResult();
  const limit = merge ? 15 : 20;
  const hint = merge ? t("2–15 PDF, toplam 50 MB", "2–15 PDFs, 50 MB total", "2–15 PDFs, insgesamt 50 MB", "2–15 个 PDF，共 50 MB")
    : t("1–20 görsel, dosya başına 25 MB, toplam 50 MB", "1–20 images, 25 MB each, 50 MB total", "1–20 Bilder, je 25 MB, insgesamt 50 MB", "1–20 张图片，每张 25 MB，共 50 MB");
  const formats = merge ? "PDF" : "PNG, JPG, WebP, SVG";
  const unreadable = merge
    ? t("PDF açılamadı. Bozuk veya şifreli dosyayı değiştirin.", "Cannot open PDF. Replace damaged or encrypted files.", "PDF nicht lesbar. Beschädigte oder verschlüsselte Datei ersetzen.", "无法打开 PDF，请替换损坏或加密的文件。")
    : t("Görsel açılamadı. Biçimi ve 40 megapiksel sınırını kontrol edin.", "Cannot read image. Check the format and the 40 megapixel limit.", "Bild nicht lesbar. Format und Grenze von 40 Megapixeln prüfen.", "无法读取图片，请检查格式和 4000 万像素上限。");
  function resetOutput() {
    clearResult();
    setSummary([]);
    setNotice(null);
  }
  function updateFiles(next: File[]) {
    resetOutput();
    setFiles([]);
    const empty = next.find(file => !file.size);
    if (empty) return setNotice({kind: "error", text: empty.name + " · " + t("Dosya boş. İçerik olan bir kopya seçin.", "Empty file. Select a non-empty copy.", "Leere Datei. Eine Kopie mit Inhalt wählen.", "文件为空，请选择有内容的副本。")});
    const unsupported = next.find(file => merge
      ? file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)
      : !/^image\/(png|jpeg|webp|svg\+xml)$/i.test(file.type) && !/\.(png|jpe?g|webp|svg)$/i.test(file.name));
    if (unsupported) return setNotice({kind: "error", text: unsupported.name + " · " + t("Desteklenen biçimler", "Supported formats", "Unterstützte Formate", "支持格式") + " · " + formats});
    try {
      validateFiles(next, limit, MAX_PDF_BYTES);
      if (!merge && next.some(file => file.size > MAX_IMAGE_BYTES)) throw new Error("image too large");
      setFiles(next);
    } catch { setNotice({kind: "error", text: hint}); }
  }
  async function demo() {
    setBusy(true);
    try {
      setPageMode("a4");
      updateFiles(await pdfExamples(merge));
    } catch { setNotice({ kind: "error", text: t("Örnek hazırlanamadı.", "Example unavailable.", "Beispiel nicht verfügbar.", "无法生成示例。") }); }
    finally { setBusy(false); }
  }
  const ready = files.length >= (merge ? 2 : 1);
  async function run() {
    if (!ready || busy) return;
    setBusy(true);
    resetOutput();
    let current = "";
    try {
      const { PDFDocument } = await loadPdfLib();
      const pdf = await PDFDocument.create();
      const rows = [];
      for (const file of files) {
        current = file.name;
        if (merge) {
          const range = await appendDocument(pdf, await PDFDocument.load(await file.arrayBuffer()));
          rows.push(`${range} · ${file.name}`);
        } else {
          const png = await pdf.embedPng(await imageAsPngBytes(file));
          const { size, placement } = imagePage(png.width, png.height, pageMode);
          pdf.addPage(size).drawImage(png, placement);
          rows.push(`${pdf.getPageCount()} · ${file.name} · ${size.map(Math.round).join(" × ")} pt`);
        }
      }
      current = "";
      setResult(new Blob([blobPart(await pdf.save())], { type: "application/pdf" }), merge ? "bytequant-merged.pdf" : "bytequant-images.pdf");
      setSummary(rows);
      setNotice({kind: "success", text: t("Toplam sayfa", "Total pages", "Seiten insgesamt", "总页数") + " · " + pdf.getPageCount()});
    } catch {
      setNotice({kind: "error", text: current ? current + " · " + unreadable : t("PDF oluşturulamadı. Daha küçük dosyalarla deneyin.", "Could not build PDF. Try smaller files.", "PDF konnte nicht erstellt werden. Kleinere Dateien versuchen.", "无法生成 PDF，请尝试较小的文件。")});
    } finally { setBusy(false); }
  }
  function move(index: number, step: number) {
    const next = files.slice();
    [next[index], next[index + step]] = [next[index + step], next[index]];
    updateFiles(next);
  }
  const a4 = t("A4 · otomatik yön", "A4 · automatic orientation", "A4 · automatische Ausrichtung", "A4 · 自动方向");
  const imageSize = t("Görsel boyutu", "Image dimensions", "Bildmaße", "图片尺寸");
  return <Frame locale={locale} busy={busy} onDemo={demo} onClear={() => updateFiles([])}>
    <div className="converter-grid pdf-workbench">
      <section className="converter-controls">
        <div className="converter-picker">
          <label>
            <input type="file" multiple disabled={busy} accept={merge ? ".pdf,application/pdf" : ".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"}
              onChange={event => { updateFiles(Array.from(event.target.files ?? [])); event.target.value = ""; }} />
            <span>＋</span><strong>{t("Dosyaları birlikte seçin", "Select files together", "Dateien zusammen auswählen", "请一次选择所有文件")}</strong>
            <small>{hint}</small>
          </label>
        </div>
        {files.length > 0 && <div className="file-order" aria-live="polite">
          <strong>{merge?t("Belge sırası","Document order","Dokumentreihenfolge","文档顺序"):t("Sayfa sırası","Page order","Seitenreihenfolge","页面顺序")} · {files.length}</strong>
          {files.map((file, i) => <div key={i}>
            <span>{i + 1}. {file.name} · {sizeLabel(file.size)}</span>
            <span>
                <button type="button" aria-label={t("Yukarı taşı", "Move up", "Nach oben", "上移") + " " + file.name} disabled={busy || !i} onClick={() => move(i,-1)}>↑</button>
                <button type="button" aria-label={t("Aşağı taşı", "Move down", "Nach unten", "下移") + " " + file.name} disabled={busy || i === files.length-1} onClick={() => move(i,1)}>↓</button>
              <button type="button" disabled={busy} aria-label={t("Kaldır", "Remove", "Entfernen", "移除") + " " + file.name} onClick={() => updateFiles(files.filter((_, j) => i !== j))}>×</button>
            </span>
          </div>)}
        </div>}
        {merge && files.length === 1 && <p role="status">{t("Tek PDF seçildi. İki belgeyi birlikte seçin.", "One PDF selected. Select both documents together.", "Nur eine PDF gewählt. Beide zusammen auswählen.", "仅选择了一个 PDF，请同时选择两个文件。")}</p>}
        {!merge && <label className="field-label">
          <span>{t("Sayfa boyutu", "Page size", "Seitengröße", "页面尺寸")}</span>
          <select disabled={busy} value={pageMode} onChange={event => { resetOutput(); setPageMode(event.target.value as PageMode); }}>
            <option value="a4">{a4}</option><option value="image">{imageSize}</option>
          </select>
        </label>}
        <button className="primary-button converter-run" type="button" disabled={!ready || busy} onClick={run}>
          {busy ? t("Hazırlanıyor…", "Building…", "Erstellen…", "生成中…") : merge ? t("PDF'leri birleştir", "Merge PDFs", "PDFs zusammenführen", "合并 PDF") : t("PDF oluştur", "Create PDF", "PDF erstellen", "生成 PDF")}
        </button>
        <ToolNotice notice={notice} locale={locale} />
        <p className="privacy-hint">{merge
          ? t("Oklar belgenin tüm sayfalarını birlikte taşır. Şifreli PDF desteklenmez. Dijital imzalar geçersiz olabilir.", "Arrows move whole documents. Encrypted PDFs are unsupported. Digital signatures may become invalid.", "Pfeile verschieben ganze Dokumente. Verschlüsselte PDFs werden nicht unterstützt. Digitale Signaturen können ungültig werden.", "箭头移动整份文档。加密 PDF 不受支持，数字签名可能失效。")
          : t("Her görsel bir sayfa olur. Sayfaları oklarla sıralayın.", "One page per image. Use the arrows to reorder pages.", "Ein Bild pro Seite. Reihenfolge mit den Pfeilen ändern.", "每张图片对应一页。可使用箭头调整顺序。")}</p>
      </section>
      <section className="converter-result">
        <div className="result-header">
          <span>{t("Yerel çıktı", "Local output", "Lokale Ausgabe", "本地输出")}</span>
          <div className="output-actions"><button type="button" disabled={!result} onClick={() => result && downloadResult(result)}>{t("İndir", "Download", "Herunterladen", "下载")}</button></div>
        </div>
        {result && <div className="pdf-pages">
          <strong>{result.filename} · {sizeLabel(result.blob.size)}</strong>
          <p>{merge ? t("Sayfa aralıkları", "Page ranges", "Seitenbereiche", "页码范围") : t("Sayfa boyutları (yaklaşık)", "Approximate page sizes", "Ungefähre Seitengrößen", "页面尺寸（约）")}</p>
          <ul>{summary.map((row, i) => <li key={i}>{row}</li>)}</ul>
        </div>}
        <h3>{merge ? t("Kapak hangi sayfada?", "Where does the cover go?", "Wo steht das Deckblatt?", "封面在哪一页？")
          : t("Dikey fiş ve yatay fotoğraf", "A portrait receipt and a landscape photo", "Hochformat-Beleg und Querformat-Foto", "竖版收据与横版照片")}</h3>
        {merge ? <>
          <p>{t("Örneği yükleyin. A.pdf iki sayfalık rapor, B.pdf tek sayfalık kapak olsun. Bu sırayla birleştirirseniz kapak en sonda kalır.",
            "Load the example. A.pdf is a two-page report and B.pdf is its cover. Merging in this order puts the cover last.",
            "Beispiel laden. A.pdf ist ein zweiseitiger Bericht, B.pdf das Deckblatt. In dieser Reihenfolge landet das Deckblatt am Ende.",
            "加载示例。A.pdf 是两页报告，B.pdf 是封面。直接合并会把封面放在最后。")}</p>
          <p><strong>A1 → A2 → B1</strong></p>
          <p>{t("B.pdf yanındaki ↑ düğmesine dokunun ve birleştirin. İndirilen PDF’yi açın. İlk sayfada B1, ikinci sayfada A1 ve son sayfada A2 görünmeli. İki sonuç da üç sayfa olduğundan yalnızca saymak yetmez.",
            "Tap ↑ beside B.pdf and merge. Open the download. Check for B1 first, A1 second and A2 last. Both versions have three pages, so counting alone misses the error.",
            "Bei B.pdf auf ↑ tippen und zusammenführen. Im Download müssen B1, A1 und A2 in dieser Reihenfolge stehen. Beide Varianten haben drei Seiten. Die Seitenzahl allein verrät den Fehler nicht.",
            "点击 B.pdf 旁的 ↑ 后合并。打开下载文件，检查第一页为 B1，第二页为 A1，末页为 A2。两种顺序都是三页，只数页数无法发现错误。")}</p>
          <p><strong>B1 → A1 → A2</strong></p>
        </> : <>
          <p>{t("Örneği yükleyip A4 ile PDF oluşturun. 01.png (800 × 1200 px) dikey, 02.png (1200 × 800 px) yatay sayfaya yerleşir. A4 baskı için iki sayfayı da açın. Ok yukarı bakmalı ve alttaki ölçüler okunmalı.",
            "Load the example and create an A4 PDF. The receipt (01.png, 800 × 1200 px) gets a portrait page. The photo (02.png, 1200 × 800 px) gets a landscape page. Before printing, check that both arrows point up and the dimensions at the bottom are legible.",
            "Beispiel laden und A4-PDF erstellen. 01.png (800 × 1200 px) steht im Hochformat, 02.png (1200 × 800 px) im Querformat. Vor dem Druck prüfen, ob beide Pfeile nach oben zeigen und die Maße unten lesbar sind.",
            "加载示例并生成 A4 PDF。01.png（800 × 1200 像素）放在竖页，02.png（1200 × 800 像素）放在横页。打印前检查两页箭头是否朝上，底部尺寸是否清晰。")}</p>
          <p>{t("Görsel boyutunu seçip yeniden oluşturun. İlk sayfa artık yaklaşık 595 × 842 yerine 800 × 1200 PDF noktasıdır. Bu seçenek sayfanın oranını görsele uydurur, kenar boşluğu kalır.",
            "Choose Image dimensions and create it again. Page one now measures 800 × 1200 PDF points instead of about 595 × 842. The page matches the image proportions and still has margins.",
            "Bildmaße wählen und erneut erstellen. Seite eins misst nun 800 × 1200 statt etwa 595 × 842 PDF-Punkten. Das Seitenverhältnis folgt dem Bild, ein Rand bleibt.",
            "选择图片尺寸并重新生成。第一页从约 595 × 842 PDF 点变为 800 × 1200 点。页面沿用图片比例，四周仍有留白。")}</p>
        </>}
      </section>
    </div>
  </Frame>;
}

function PdfSplitWorkbench({ locale }: { locale: Locale }) {
  const worked = {
    "tr": {
      "title": "Sayfaları numara sırasına göre dizmek zorunda değilsiniz",
      "prep": "Dört sayfalık örneği yükleyin. Aralığa 4,2-3,2 yazıp yeni PDF oluşturun. İlk istenen 4. sayfadır; sondaki 2 zaten seçildiği için tekrar eklenmez.",
      "check": "İndirilen bytequant-demo-pages.pdf dosyasını açın. Üç sayfada sırasıyla Sayfa 4, Sayfa 2 ve Sayfa 3 başlıklarını arayın. Dördüncü sayfanın seçilebildiği bu örnekte 5 hatadır; sayfa aralığını yeniden kontrol edin. Asıl PDF değişmez."
    },
    "en": {
      "title": "Extract pages in the order you choose",
      "prep": "Load the four-page example. Enter 4,2-3,2 and create the new PDF. Page 4 goes first; the final 2 is not copied again because it is already selected.",
      "check": "Open bytequant-demo-pages.pdf. Check the three page labels in order: Page 4, Page 2, Page 3. Entering 5 is out of range in this example; correct the selection before creating the new file. The original PDF stays unchanged."
    },
    "de": {
      "title": "Seiten in der gewünschten Reihenfolge entnehmen",
      "prep": "Laden Sie das vierseitige Beispiel. Geben Sie 4,2-3,2 ein und erstellen Sie die neue PDF-Datei. Seite 4 steht zuerst. Die letzte 2 wird nicht erneut kopiert, weil die Seite bereits ausgewählt ist.",
      "check": "Öffnen Sie bytequant-demo-pages.pdf. Die drei Seiten müssen in dieser Reihenfolge beschriftet sein: Page 4, Page 2, Page 3. Eine 5 liegt außerhalb des Beispiels. Korrigieren Sie die Auswahl, bevor Sie eine neue Datei erstellen. Das Original bleibt unverändert."
    },
    "zh": {
      "title": "按指定顺序提取 PDF 页面",
      "prep": "加载四页示例，输入 4,2-3,2 后创建新 PDF。第 4 页排在最前面；末尾的 2 已经选过，不会重复复制。",
      "check": "打开 bytequant-demo-pages.pdf，检查三页上的标记是否依次为 Page 4、Page 2、Page 3。示例只有四页，输入 5 会超出范围；改正页码后再生成。原 PDF 不会被修改。"
    }
  }[locale];
  const label=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const [files, setFiles] = useState<File[]>([]);
  const [range, setRange] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [notice, setNotice] = useState<ToolNoticeData | null>(null);
  const [busy, setBusy] = useState(false);
  const { result, setResult, clearResult } = useBlobResult();
  const pending=useRef(0);
  const updateFiles = async (next: File[]) => {
    const serial=++pending.current;
    const file = next[0]; setFiles(file ? [file] : []); setPageCount(0); setRange(""); clearResult(); setNotice(null); if (!file) return;
    if(!file.size){setFiles([]);setNotice({kind:"error",text:fileIssue(file,locale)!});return;}
    if (file.size > MAX_PDF_BYTES) { setFiles([]); setNotice({ kind: "error", text: label("PDF en fazla 50 MB olabilir.", "The PDF can be at most 50 MB.", "Die PDF darf höchstens 50 MB groß sein.", "PDF 不能超过 50 MB。") }); return; }
    try { const { PDFDocument } = await loadPdfLib(); const pdf = await PDFDocument.load(await file.arrayBuffer()); if(serial!==pending.current)return;setPageCount(pdf.getPageCount()); setRange(`1-${Math.min(2, pdf.getPageCount())}`); }
    catch (error) { if(serial!==pending.current)return; setFiles([]); setNotice({ kind: "error", text: errorText(error, locale) }); }
  };
  const pages = pageCount ? pageSelection(range,pageCount) : null;
  const invalid = !!range && !!pageCount && !pages;
  const run = async () => {
    const file = files[0]; if (!file || !pageCount) return; setBusy(true); setNotice(null);
    try {
      if (!pages) throw new Error("invalid page range"); const indices = pages; const { PDFDocument } = await loadPdfLib(); const source = await PDFDocument.load(await file.arrayBuffer()); const output = await PDFDocument.create(); const copied = await output.copyPages(source, indices); copied.forEach((page) => output.addPage(page));
      setResult(new Blob([blobPart(await output.save())], { type: "application/pdf" }), `${file.name.replace(/\.pdf$/i, "")}-pages.pdf`);
      setNotice({ kind: "success", text: label(`${indices.length} sayfa yeni PDF'e ayrıldı.`, `${indices.length} pages extracted into a new PDF.`, `${indices.length} Seiten als neue PDF gespeichert.`, `已提取 ${indices.length} 页并生成新 PDF。`) });
    } catch (error) { setNotice({ kind: "error", text: /page range/i.test(String(error)) ? (label(`Sayfa aralığı geçerli değil. 1-${pageCount} arasında “1-3,5” biçimini kullanın.`, `Invalid page range. Use a value such as “1-3,5” within 1-${pageCount}.`, `Ungültiger Bereich. Wähle Seiten von 1 bis ${pageCount}, z. B. „1-3,5“.`, `页码范围无效。请在 1 到 ${pageCount} 之间选择，例如“1-3,5”。`)) : errorText(error, locale) }); }
    finally { setBusy(false); }
  };
  const clear = () => { pending.current++; setFiles([]); setPageCount(0); setRange(""); clearResult(); setNotice(null); };
  return <Frame locale={locale} busy={busy} onDemo={async () => void updateFiles([await makeDemoPdf(locale, 4)])} onClear={clear}><div className="converter-grid"><section className="converter-controls"><FilePicker busy={busy} locale={locale} files={files} accept=".pdf,application/pdf" onFiles={(next) => void updateFiles(next)} />{pageCount > 0 && <><div className="document-facts"><span><strong>{pageCount}</strong>{label(" toplam sayfa", " total pages", " Seiten insgesamt", " 页")}</span></div><label className="field-label"><span>{label("Ayırılacak sayfalar", "Pages to extract", "Zu extrahierende Seiten", "提取页码")}</span><input disabled={busy} maxLength={2048} aria-invalid={invalid} aria-describedby="page-order-preview" value={range} onChange={(event) => { setNotice(null); setRange(event.target.value); clearResult(); }} placeholder="1-3,5" /></label>
  <div id="page-order-preview" className="order-preview" role="status">
    {pages ? <>
      <strong>{label("Yeni sayfa sırası","New page order","Neue Seitenfolge","新页面顺序")} · {pages.length}</strong>
      <ol>{pages.slice(0,12).map(index=><li key={index}>{index+1}</li>)}</ol>
      {pages.length>12 && <small>+{pages.length-12}</small>}
      <small>{label("Çakışan aralıklarda her sayfanın ilk geçtiği yer korunur.","Overlapping ranges keep the first occurrence of each page.","Bei Überschneidungen zählt die erste Position jeder Seite.","重叠范围内的页面只保留首次出现的位置。")}</small>
    </> : <span>{label("Virgülle ayırın. Geçerli sayfalar","Separate with commas. Available pages","Mit Kommas trennen. Gültige Seiten","用逗号分隔。可用页码")} 1–{pageCount}</span>}
  </div>
  {pageCount > 1 && <div className="inline-tool-actions">
    {[["1",label("İlk sayfa","First page","Erste Seite","首页")],[String(pageCount),label("Son sayfa","Last page","Letzte Seite","末页")]].map(([value,text]) =>
      <button key={value} type="button" disabled={busy} onClick={()=>{ setRange(value); setNotice(null); clearResult(); }}>{text}</button>)}
  </div>}
  </>}<button className="primary-button converter-run" type="button" disabled={!pages || busy} onClick={() => void run()}>{busy ? (label("Sayfalar ayrılıyor…", "Extracting pages…", "Seiten werden extrahiert…", "正在提取…")) : (label("Yeni PDF oluştur", "Create extracted PDF", "Neue PDF erstellen", "生成新 PDF"))}</button><ToolNotice notice={notice} locale={locale} /><p className="privacy-hint">{label("Bu araç seçilen sayfaları yeni bir PDF'e kopyalar. Şifre kaldırmaz; dijital imzalar ve etkileşimli form davranışı değişebilir.", "This tool copies selected pages into a new PDF. It does not remove encryption; digital signatures and interactive forms may change.", "Die Auswahl wird in eine neue PDF kopiert. Der Verschlüsselungsschutz bleibt bestehen. Signaturen und interaktive Formulare können sich ändern.", "将选定页面复制到新 PDF，不会解除加密。数字签名和交互式表单可能发生变化。")}</p><section aria-labelledby="pdf-split-worked"><h3 id="pdf-split-worked">{worked.title}</h3><p>{worked.prep}</p><p>{worked.check}</p></section></section><ResultPanel locale={locale} result={result} /></div></Frame>;
}

export function ConverterWorkbench({ slug, locale }: { slug: string; locale: Locale }) {
  if (slug === "gorsel-format-donusturucu") return <ImageFormatWorkbench locale={locale} />;
  if (slug === "gorsel-sikistirici") return <ImageCompressorWorkbench locale={locale} />;
  if (slug === "gorselden-pdf") return <PdfWorkbench key={slug} locale={locale} merge={false} />;
  if (slug === "pdf-birlestirme") return <PdfWorkbench key={slug} locale={locale} merge />;
  return <PdfSplitWorkbench locale={locale} />;
}
