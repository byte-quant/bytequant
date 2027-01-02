import type { Locale } from "../lib/site";

// The theme remains usable before hydration and if a deferred script fails.
const bootstrap = `(() => {
  if (window.__bqThemeReady) return;
  window.__bqThemeReady = true;
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  let chosen;
  try { chosen = localStorage.getItem("bq-theme"); } catch {}
  function apply() {
    root.dataset.theme = chosen === "light" || chosen === "dark"
      ? chosen : system.matches ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content",root.dataset.theme==="dark"?"#10141b":"#f5f7fb");
  }
  apply();
  document.addEventListener("click", event => {
    if (!event.target.closest?.("button[data-bq-theme]")) return;
    chosen = root.dataset.theme === "dark" ? "light" : "dark";
    apply();
    try { localStorage.setItem("bq-theme", chosen); } catch {}
  });
  system.addEventListener("change", apply);
  window.addEventListener("storage", event => {
    if (event.key === "bq-theme" || event.key === null) {
      chosen = event.newValue;
      apply();
    }
  });
})();`;

export function ThemeToggle({ locale }: { locale: Locale }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{__html:bootstrap}} />
      <button className="icon-button" data-bq-theme="" type="button" aria-label={{ tr: "Renk temasını değiştir", en: "Change color theme", de: "Farbschema ändern", zh: "切换颜色主题" }[locale]} title={{ tr: "Tema", en: "Theme", de: "Design", zh: "主题" }[locale]}>
        <span aria-hidden="true" className="theme-symbol" />
      </button>
    </>
  );
}
