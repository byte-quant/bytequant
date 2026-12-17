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
  const mid = Math.ceil(items.length / 2);
  return <section id={id} className="container reading-questions" aria-labelledby={id + "-title"}>
    <div className="questions-heading">
      <h2 id={id + "-title"}>{title}</h2>
      <Link href={pathFor(locale, "contact")}>{contact} <span aria-hidden="true">→</span></Link>
    </div>
    <div className="questions-columns">
      {[items.slice(0, mid), items.slice(mid)].map((group, index) => <div key={index}>
        {group.map(([question, answer], offset) => <details id={"answer-" + (index * mid + offset + 1)} key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>)}
      </div>)}
    </div>
  </section>;
}
