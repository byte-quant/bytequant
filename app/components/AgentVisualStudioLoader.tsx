"use client";

import { lazy, Suspense, useState } from "react";
import type { Locale } from "../lib/site";

const AgentVisualStudio = lazy(() => import("./AgentVisualStudio").then((module) => ({ default: module.AgentVisualStudio })));

const copy = {
  tr: { title: "Görseli düzenleyin veya yeni bir taslak oluşturun", text: "Bir görsel yükleyip ne istediğinizi yazın ya da istemden özgün bir vektör taslak üretin. İşlem yalnız bu sekmede başlar.", open: "Görsel stüdyoyu aç", loading: "Görsel stüdyo hazırlanıyor…" },
  en: { title: "Edit an image or create a new visual draft", text: "Upload an image and describe the edit, or create an original vector draft from a prompt. Work starts only in this tab.", open: "Open Visual Studio", loading: "Preparing Visual Studio…" },
  de: { title: "Bild bearbeiten oder neuen Entwurf erstellen", text: "Laden Sie ein Bild hoch und beschreiben Sie die Änderung oder erstellen Sie aus einem Prompt einen eigenen Vektorentwurf. Die Verarbeitung startet nur in diesem Tab.", open: "Bildstudio öffnen", loading: "Bildstudio wird vorbereitet…" },
  zh: { title: "编辑图片或创建全新视觉草稿", text: "上传图片并描述修改要求，或根据提示词创建原创矢量草稿。所有处理仅在当前标签页开始。", open: "打开视觉工作室", loading: "正在准备视觉工作室…" },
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
