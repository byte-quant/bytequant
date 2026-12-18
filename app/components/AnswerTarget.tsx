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
        target.open = true;
        target.scrollIntoView({ block: "start" });
      }
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  return null;
}
