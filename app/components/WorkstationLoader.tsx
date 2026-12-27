"use client";

import WorkstationClient from "./WorkstationClient";
import { useSyncExternalStore } from "react";
import type { Locale } from "../lib/site";

const loadingCopy = {
  tr: "ByteQuant İş İstasyonu cihazınızda hazırlanıyor…",
  en: "ByteQuant Workstation is loading on your device…",
  de: "ByteQuant Workstation wird auf Ihrem Gerät geladen…",
  zh: "ByteQuant 工作站正在您的设备上加载…",
} as const;

function Loading({ locale }: { locale: Locale }) {
  return <div className="workstation-loading" role="status"><span /><p>{loadingCopy[locale]}</p></div>;
}

// Include the editor in the offline shell, but only initialize storage in a browser.
const subscribe = () => () => {};
export function WorkstationLoader({ locale }: { locale: Locale }) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return ready ? <WorkstationClient locale={locale} /> : <Loading locale={locale} />;
}
