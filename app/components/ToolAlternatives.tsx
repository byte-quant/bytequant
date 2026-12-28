import Link from "next/link";
import type { Tool } from "../lib/tools";
import { pathFor,toolPath,type Locale } from "../lib/site";
import samples from "../lib/tool-comparisons.json";

const cases:Record<string,{pair:string[];note:Record<Locale,string>}> = samples;
const labels={
  tr:["Hangi aracı seçmeliyim?", "Örnekle deneme", "Sonucu okuma", "İki durum arasındaki fark", "Aracı aç", "Tüm araçlar"],
  en:["Which tool fits my task?", "Trial input", "What to check", "How the two cases differ", "Open tool", "All tools"],
  de:["Welches Werkzeug passt?", "Probe mit Beispieldaten", "Ergebnis prüfen", "Zwei Fälle im Vergleich", "Werkzeug öffnen", "Alle Werkzeuge"],
  zh:["该选哪个工具？","试用示例","核对结果","两种情况有何不同","打开工具","全部工具"]
};

export function ToolAlternatives({choices,locale,count}:{choices:Tool[];locale:Locale;count:number}){
  const [title,trial,check,contrast,open,all]=labels[locale];
  return <section className="container task-compare" id="compare-tasks" aria-labelledby="alternatives-title">
    <header>
      <h2 id="alternatives-title">{title}</h2>
      <Link className="text-link" href={pathFor(locale,"tools")}>{all} ({count}) →</Link>
    </header>
    {choices.map(item=>{
      const [prepare,action,verify]=item.steps[locale];
      const {pair,note}=cases[item.slug];
      return <details key={item.slug} name="compare-tools">
        <summary><strong>{item.title[locale]}</strong><span>{item.short[locale]}</span></summary>
        <div className="comparison-trial">
          <div><h3>{trial}</h3>
            <p>{prepare} {action} <strong className="trial-check">{check}</strong> {verify}</p>
          </div>
          <figure>
            <figcaption>{contrast}</figcaption>
            {pair.map(value=><code key={value} dir="ltr">{value}</code>)}
            <p>{note[locale]}</p>
          </figure>
          <Link className="text-link" href={toolPath(locale,item.slug)}>{open} · {item.title[locale]} →</Link>
        </div>
      </details>;
    })}
  </section>;
}
