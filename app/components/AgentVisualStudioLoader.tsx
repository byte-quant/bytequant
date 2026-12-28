"use client";

import { lazy, Suspense, useEffect, useState, type ComponentType, type ReactNode } from "react";
import type { Locale } from "../lib/site";
import type { StudioSession } from "../lib/design-studio";
import type { DesignRevision } from "../lib/design-brief";

// A rejected dynamic import must leave the chat, prompt and file intact.
// A fresh launch can retry instead of reusing a rejected React.lazy promise.
type StudioModule = {default:ComponentType<StudioLaunch & {onUnavailable:()=>void}>};
function StudioUnavailable({onUnavailable}:{onUnavailable:()=>void}){
  useEffect(()=>{onUnavailable();},[onUnavailable]);
  return null;
}
let loaded=false;
function createStudio():StudioModule["default"]{
  if(!loaded && !navigator.onLine && !navigator.serviceWorker?.controller)return StudioUnavailable;
  return lazy(() => import("./AgentVisualStudio").then<StudioModule,StudioModule>(
    module => {loaded=true;return {default:module.AgentVisualStudio};},
    () => ({default:StudioUnavailable})
  ));
}

// The editor owns the renderer. Returning its preview avoids a second chunk
// request when an installed app returns to the conversation offline.
export type StudioDraft = StudioSession & {preview:ReactNode};

export type StudioLaunch = {
  locale: Locale;
  initialCommand?: string;
  initialFile?: File | null;
  session: StudioSession | null;
  revision?: DesignRevision;
  onClose: (session:StudioDraft | null,text?:string)=>void;
};

export function AgentVisualStudioLoader({openOnMount,onUnavailable,...props}:StudioLaunch & {
  openOnMount:boolean;
  onUnavailable:()=>void;
}) {
  const [AgentVisualStudio]=useState(createStudio);
  if(!openOnMount)return null;
  const loading={tr:"Görsel Stüdyo açılıyor…",en:"Opening Design Studio…",de:"Bildstudio wird geöffnet…",zh:"正在打开视觉工作室…"}[props.locale];
  return <Suspense fallback={<div className="agent-visual-loading" role="status"><span/>{loading}
    <button type="button" className="secondary-button" onClick={onUnavailable}>
      {{tr:"Vazgeç",en:"Cancel",de:"Abbrechen",zh:"取消"}[props.locale]}
    </button>
  </div>}>
    <AgentVisualStudio {...props} onUnavailable={onUnavailable}/>
  </Suspense>;
}
