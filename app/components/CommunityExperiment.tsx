"use client";

import { useState } from "react";
import { practice, previewPractice } from "../lib/community-practice";
import type { Locale } from "../lib/site";

type Choices = Record<Locale, [string, string]>;
const actions: Record<string, Choices> = {
  "starter-1": {
    tr: ["E-postayı gizle", "Yalnızca ölçüm"], en: ["Hide email", "Reading only"],
    de: ["E-Mail verbergen", "Nur Messwert"], zh: ["隐藏邮箱", "只保留读数"],
  },
  "starter-2": {
    tr: ["Metin", "Sayı"], en: ["String", "Number"],
    de: ["Text", "Zahl"], zh: ["字符串", "数字"],
  },
  "starter-3": {
    tr: ["Ayrı tut", "Birleştir"], en: ["Match case", "Ignore case"],
    de: ["Schreibweise beachten", "Ignorieren"], zh: ["区分大小写", "忽略大小写"],
  },
  "starter-4": {
    tr: ["Accept ile", "Başlığı kaldır"], en: ["With Accept", "Remove header"],
    de: ["Mit Accept", "Header entfernen"], zh: ["保留 Accept", "移除请求头"],
  },
  "starter-5": {
    tr: ["Başvuru sırası", "Alfabetik"], en: ["Signup order", "Alphabetical"],
    de: ["Anmeldereihenfolge", "Alphabetisch"], zh: ["报名顺序", "字母顺序"],
  },
};

export function CommunityExperiment({ id, locale }: { id: string; locale: Locale }) {
  const [alternate, setAlternate] = useState(false);
  const [input, result] = { tr: ["Örnek", "Sonuç"], en: ["Sample", "Result"], de: ["Beispiel", "Ergebnis"], zh: ["示例", "结果"] }[locale];
  const example = practice[id];
  return <div className="community-experiment">
    <div><small>{input}</small><code dir="ltr">{example.sample}</code></div>
    <div role="group" aria-label={example.question[locale]}>
      {actions[id][locale].map((option, index) => <button type="button" key={option}
        aria-pressed={alternate === Boolean(index)} onClick={() => setAlternate(Boolean(index))}>{option}</button>)}
    </div>
    <div role="status" aria-atomic="true"><small>{result}</small><code dir="ltr">{previewPractice(id, alternate)}</code></div>
  </div>;
}
