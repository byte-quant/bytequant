"use client";

import type { Locale } from "../lib/site";

export const sampleEvent = "bytequant:try-example";

export function ExamplePrompt({ locale, prompt }: { locale: Locale; prompt: string }) {
  return <button type="button" className="fill-example" onClick={() =>
    window.dispatchEvent(new CustomEvent(sampleEvent, { detail: prompt }))
  }>
    {{tr:"İlk mesajı hazırla",en:"Prepare first message",de:"Erste Nachricht vorbereiten",zh:"填入第一条消息"}[locale]}
    <span aria-hidden="true"> ↑</span>
  </button>;
}
