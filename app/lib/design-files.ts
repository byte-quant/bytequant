import { MAX_PROJECT, serializeProject, type Design } from "./design-studio";
import { VISUAL_MAX_FILE_BYTES, VISUAL_MAX_PIXELS } from "./visual-studio";

export type Output = "png"|"jpg"|"svg"|"pdf"|"bqdesign";
function canvas(width:number,height:number) {
  const result=document.createElement("canvas");
  result.width=width;result.height=height;
  return result;
}

async function decoded(src:string) {
  const image = new Image();
  image.src=src;
  await image.decode();
  if(!image.naturalWidth || !image.naturalHeight || image.naturalWidth*image.naturalHeight>VISUAL_MAX_PIXELS) throw Error("size");
  return image;
}

export async function verifyImages(doc:Design) {
  const seen=new Set<string>();
  let pixels=0;
  for(const {src} of doc.layers){
    if(!src || seen.has(src)) continue;
    const img=await decoded(src);
    pixels+=img.naturalWidth*img.naturalHeight;
    if(pixels>VISUAL_MAX_PIXELS) throw Error("size");
    seen.add(src);
  }
}

// Only the built-in draft generator may supply SVG. Rasterise before adding it to a project.
export async function importPhoto(file:Blob,fromStudio=false) {
  if(!file.size || file.size>VISUAL_MAX_FILE_BYTES) throw Error("size");
  if(!["image/png","image/jpeg","image/webp"].includes(file.type)&&!(fromStudio&&file.type.startsWith("image/svg+xml"))) throw Error("format");
  const url=URL.createObjectURL(file);
  try {
    const image=await decoded(url);
    const scale=Math.min(1,2560/Math.max(image.naturalWidth,image.naturalHeight));
    const page=canvas(Math.max(1,Math.round(image.naturalWidth*scale)),Math.max(1,Math.round(image.naturalHeight*scale)));
    const ctx=page.getContext("2d");
    if(!ctx) throw Error("canvas");
    ctx.drawImage(image,0,0,page.width,page.height);
    const src=page.toDataURL(file.type==="image/jpeg"?"image/jpeg":"image/png",.95);
    if(!src.startsWith("data:image/")) throw Error("format");
    return {src,width:page.width,height:page.height};
  } finally { URL.revokeObjectURL(url); }
}

function download(blob:Blob,filename:string) {
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob); a.download=filename;
  document.body.append(a);a.click();a.remove();
  window.setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function encode(page:HTMLCanvasElement,type:string) {
  return new Promise<Blob>((resolve,reject)=>page.toBlob(blob=>blob?resolve(blob):reject(Error("canvas")),type,.94));
}

export async function exportDesign(doc:Design,svg:SVGSVGElement,format:Output) {
  const filename=(doc.name.replace(/[\\/:*?"<>|]/g,"-").trim()||"ByteQuant")+"."+format;
  if(format==="bqdesign"){
    const data=new Blob([serializeProject(doc)],{type:"application/json"});
    if(data.size>MAX_PROJECT) throw Error("size");
    return download(data,filename);
  }
  const copy=svg.cloneNode(true) as SVGSVGElement;
  copy.querySelectorAll("[data-hit]").forEach(e=>e.remove());
  copy.querySelectorAll("[data-layer]").forEach(e=>e.removeAttribute("data-layer"));
  copy.removeAttribute("class");copy.removeAttribute("aria-hidden");
  const blob=new Blob([new XMLSerializer().serializeToString(copy)],{type:"image/svg+xml;charset=utf-8"});
  if(format==="svg") return download(blob,filename);
  const url=URL.createObjectURL(blob);
  try {
    const image=await decoded(url);
    const sheet=canvas(doc.width,doc.height);
    const ctx=sheet.getContext("2d");
    if(!ctx) throw Error("canvas");
    ctx.drawImage(image,0,0);
    const bitmap=await encode(sheet,format==="jpg"?"image/jpeg":"image/png");
    if(format!=="pdf")return download(bitmap,filename);
    const { PDFDocument }=await import("pdf-lib");
    const pdf=await PDFDocument.create();
    const page=pdf.addPage([doc.width*.75,doc.height*.75]);
    const art=await pdf.embedPng(await bitmap.arrayBuffer());
    page.drawImage(art,{width:page.getWidth(),height:page.getHeight()});
    download(new Blob([new Uint8Array(await pdf.save())],{type:"application/pdf"}),filename);
  } finally { URL.revokeObjectURL(url); }
}
