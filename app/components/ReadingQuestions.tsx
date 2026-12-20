import Link from "next/link";
import { pathFor, type Locale } from "../lib/site";
import "./ReadingQuestions.css";

const labels = {
  tr: ["Sık sorulan sorular", "Bize ulaşın"],
  en: ["Frequently asked questions", "Contact us"],
  de: ["Häufige Fragen", "Kontakt"],
  zh: ["常见问题", "联系我们"],
};

type Props = { locale: Locale; id: "faq" | "agent-faq" | "flow-faq"; items: readonly (readonly string[])[] };

export function ReadingQuestions({ locale, id, items }: Props) {
  const [title, contact] = labels[locale];
  const first = id === "faq" ? Math.min(6, items.length) : items.length;
  const more = { tr: "Diğer sorular", en: "More questions", de: "Weitere Fragen", zh: "更多问题" }[locale];
  function columns(from: number, to: number) {
    const mid = Math.ceil((to - from) / 2);
    return <div className="questions-columns">
      {[items.slice(from, from + mid), items.slice(from + mid, to)].map((group, index) => <div key={index}>
        {group.map(([question, answer], offset) => <details id={"answer-" + (from + index * mid + offset + 1)} key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>)}
      </div>)}
    </div>;
  }
  return <section id={id} className="container reading-questions" aria-labelledby={id + "-title"}>
    <div className="questions-heading">
      <h2 id={id + "-title"}>{title}</h2>
      <Link href={pathFor(locale, "contact")}>{contact} <span aria-hidden="true">→</span></Link>
    </div>
    {columns(0, first)}
    {first < items.length && <details className="questions-more">
      <summary>{more} ({items.length - first})</summary>
      {columns(first, items.length)}
    </details>}
  </section>;
}
