import type { Locale } from "../lib/site";
import notes from "../lib/decision-notes.json";
import results from "../lib/decision-results.json";

type Run = { input: string[][]; output: string };
const explanations: Record<string, Record<Locale | "signal", string>> = notes;
const comparisons: Record<string, Record<Locale, Run[]>> = results;

const labels = {
  tr: ["Denemeleri karşılaştır", "Girdi", "Sonuç"],
  en: ["Compare the two runs", "Input", "Result"],
  de: ["Beide Durchläufe vergleichen", "Eingabe", "Ergebnis"],
  zh: ["对比两次运行", "输入", "结果"],
};

// Preserve control characters when the difference itself would be invisible.
function visible(slug: string, text: string) {
  if (slug === "satir-sonu-donusturucu" || slug === "json-string-kacis-donusturucu") return JSON.stringify(text);
  return text;
}

export function DecisionCase({ slug, locale }: { slug: string; locale: Locale }) {
  const note = explanations[slug];
  if (!note) return null;
  const [compare, input, output] = labels[locale];
  return <article className="decision-case" id="decision-case" aria-labelledby="decision-signal">
    <h3 id="decision-signal" dir="ltr">{note.signal}</h3>
    <p>{note[locale]}</p>
    <details>
      <summary>{compare}</summary>
      <div className="decision-runs">
        {comparisons[slug][locale].map((run, index) => <div key={index}>
          <h4><span>{index ? "B" : "A"}</span>{input}</h4>
          {run.input.map(([label, value], i) => <pre key={i} dir="auto">{label && <b>{label} · </b>}{visible(slug,value)}</pre>)}
          <strong>{output}</strong>
          <pre dir="auto">{visible(slug,run.output)}</pre>
        </div>)}
      </div>
    </details>
  </article>;
}
