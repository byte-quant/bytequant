import examples from "../lib/tool-comparisons.json";
import type { Locale } from "../lib/site";

// Illustrations of a decision, independent of the runnable workbench examples.
const cases: Record<string, { pair: string[]; note: Record<Locale, string> }> = examples;

export function ToolComparison({ slug, locale }: { slug: string; locale: Locale }) {
  const { pair, note } = cases[slug];
  return (
    <figure className="tool-comparison" id="tool-comparison">
      <figcaption>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7h16l-4-4m4 14H4l4 4"/>
        </svg>
        {{ tr: "İki örneği karşılaştırın", en: "Compare two examples", de: "Zwei Beispiele im Vergleich", zh: "对照示例" }[locale]}
      </figcaption>
      <div className="comparison-values">
        {pair.map((value, index) => (
          <div key={value}>
            <span aria-hidden="true">{index + 1}</span>
            <code dir="ltr">{value}</code>
          </div>
        ))}
      </div>
      <p>{note[locale]}</p>
      <a href="#tool-workbench" className="text-link">
        {{ tr: "Araca dön", en: "Back to the tool", de: "Zurück zum Werkzeug", zh: "返回工具" }[locale]} ↑
      </a>
    </figure>
  );
}
