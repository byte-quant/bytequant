import { useEffect, useRef } from "react";

// Only catalog facets and list depth. Never store typed searches or personal filters.
export function useListPosition(category: string, depth: number, restore: (category:string, depth:number)=>void) {
  const initialized = useRef(false);
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      const saved = history.state?.bqList;
      if (saved?.path === location.pathname && typeof saved.category === "string" &&
          Number.isSafeInteger(saved.depth) && saved.depth > 0) {
        const frame = requestAnimationFrame(() => restore(saved.category, saved.depth));
        return () => cancelAnimationFrame(frame);
      }
    }
    try {
      history.replaceState({...history.state,bqList:{path:location.pathname,category,depth}}, "");
    } catch { /* A restricted browser can still filter in memory. */ }
  }, [category, depth, restore]);
}
