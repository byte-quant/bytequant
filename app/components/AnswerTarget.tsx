"use client";

import { useEffect } from "react";

// Follow direct citations without changing unrelated hash-based tool state.
export function AnswerTarget() {
  useEffect(() => {
    function reveal() {
      const id = location.hash.slice(1);
      if (id !== "computed-example" && id !== "guide-practice" && !/^(answer|starter)-\d+$/.test(id)) return;
      const target = document.getElementById(id);
      if (target instanceof HTMLDetailsElement) {
        const group = target.closest<HTMLDetailsElement>("details.questions-more");
        if (group) group.open = true;
        target.open = true;
        target.scrollIntoView({ block: "start" });
      }
    }
    // A second click on the same fragment does not trigger hashchange.
    function revisit(event: MouseEvent) {
      if (!location.hash || event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link?.getAttribute("href") === location.hash && !link.target) reveal();
    }

    reveal();
    window.addEventListener("hashchange", reveal);
    document.addEventListener("click", revisit);
    return () => {
      window.removeEventListener("hashchange", reveal);
      document.removeEventListener("click", revisit);
    };
  }, []);
  return null;
}
