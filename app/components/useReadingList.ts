import { readingKey } from "../lib/device-data";
import { useSavedListSync } from "./useSavedListSync";
import { useState } from "react";

// Save only catalog links explicitly bookmarked by the reader. Never persist filters or search terms.
export function useReadingList(locale: string, items: {href: string}[]) {
  const [temporary, setTemporary] = useState(false);
  const storageKey = readingKey(locale);
  function read() {
    try {
      const ids: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      return Array.isArray(ids) ? items.filter(item => ids.includes(item.href)).map(item => item.href) : [];
    } catch { return []; }
  }
  const [stored, setStored] = useState<string[]>(read);
  useSavedListSync(storageKey, () => { setStored(read()); setTemporary(false); });
  function toggle(href: string) {
    if (!items.some(item => item.href === href)) return;
    const next = stored.includes(href) ? stored.filter(x => x !== href) : [...stored,href];
    setStored(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); setTemporary(false); } catch { setTemporary(true); }
  }
  return { stored, toggle, temporary };
}
