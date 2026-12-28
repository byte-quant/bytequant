"use client";

import { lazy, Suspense, useState } from "react";
import type { Locale } from "../lib/site";

const AgentVisualStudio = lazy(() => import("./AgentVisualStudio").then((module) => ({ default: module.AgentVisualStudio })));

const copy = {
  tr: { title: "Afiş, hikâye ve kapak tasarla", text: "Boş bir tuvalle veya hazır tasarımla başla. Fotoğraf, metin ve şekilleri katmanlar halinde düzenle. Dosyaların cihazında kalır.", open: "Görsel stüdyoyu aç", loading: "Görsel stüdyo hazırlanıyor…" },
  en: { title: "Design a poster, story or cover", text: "Start from scratch or edit a template. Arrange photos, text and shapes in layers. Your files stay on your device.", open: "Open Visual Studio", loading: "Preparing Visual Studio…" },
  de: { title: "Plakate, Storys und Titelbilder gestalten", text: "Starte mit einer leeren Leinwand oder einer Vorlage. Ordne Bilder, Texte und Formen in Ebenen an. Deine Dateien bleiben auf deinem Gerät.", open: "Bildstudio öffnen", loading: "Bildstudio wird vorbereitet…" },
  zh: { title: "设计海报、故事或封面", text: "从空白画布或模板开始，分层编辑图片、文字和形状。文件保留在你的设备上。", open: "打开视觉工作室", loading: "正在准备视觉工作室…" },
} as const;

type Props = {
  locale: Locale;
  initialCommand?: string;
  initialFile?: File | null;
  openOnMount?: boolean;
  embedded?: boolean;
  onClose?: () => void;
};

export function AgentVisualStudioLoader({ locale, initialCommand = "", initialFile = null, openOnMount = false, embedded = false, onClose }: Props) {
  const [openedByUser, setOpenedByUser] = useState(false);
  const open = openOnMount || openedByUser;
  const c = copy[locale];
  if (open) return <Suspense fallback={<div className="agent-visual-loading" role="status"><span /><strong>{c.loading}</strong></div>}><AgentVisualStudio locale={locale} initialCommand={initialCommand} initialFile={initialFile} embedded={embedded} onClose={onClose ?? (() => setOpenedByUser(false))} /></Suspense>;
  return <div className="agent-visual-gate">
    <svg className="studio-art" viewBox="0 0 160 128" fill="none" aria-hidden="true">
      <g transform="rotate(-9 80 64)">
        <rect x="12" y="18" width="124" height="89" rx="12" fill="#254d7c" stroke="#829cfe"/>
        <circle cx="44" cy="46" r="11" fill="#8bf3da"/>
        <path d="M13 87 47 64 72 81 103 49 136 76v20q0 11-11 11H24q-11 0-11-11Z" fill="#3db6b2"/>
      </g>
      <rect x="40" y="25" width="106" height="84" stroke="#c9fdf9" strokeDasharray="5 4" strokeWidth="1.5"/>
      <path d="M36 21h8v8h-8zM142 21h8v8h-8zM36 105h8v8h-8zM142 105h8v8h-8z" fill="#fff"/>
      <path d="m109 79 28 14-12 3 7 13-6 3-7-13-8 8Z" fill="#fff" stroke="#103451" strokeWidth="2"/>
    </svg>
    <div><span className="kicker">BYTEQUANT VISUAL</span><h2>{c.title}</h2><p>{c.text}</p></div><button className="primary-button" type="button" onClick={() => setOpenedByUser(true)}>{c.open}<i aria-hidden="true">→</i></button></div>;
}
