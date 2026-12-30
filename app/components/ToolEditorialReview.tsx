import type { ReactNode } from "react";
import { fileCheck } from "../lib/file-checks";
import { absoluteUrl, toolPath } from "../lib/site";
import { GuideShare } from "./GuideShare";
import { ToolGuideNav } from "./ToolGuideNav";
import { guideResults, guideRuns } from "../lib/guide-results";
import toolExercises from "../lib/tool-exercises.json";
import { DecisionCase } from "./DecisionCase";
import { practiceQuestions } from "../lib/practice-questions";
import { ToolComparison } from "./ToolComparison";
import { exportNotes } from "../lib/export-notes";
import { fieldLessons } from "../lib/field-lessons";
import { ReasoningCheck } from "./ReasoningCheck";
import { problems } from "../lib/reasoning-problems";
import verified from "../lib/verified-examples.json";
const results: Record<string, Record<string,{input:string[][];output:string}>>=verified;
import { practiceNotes } from "../lib/practice-notes";
import { checkpoints } from "../lib/task-checks";
import { EditorialExample } from "./EditorialExample";
import { getEditorialExample } from "../lib/editorial-examples";
import type { Tool } from "../lib/tools";
import type { Locale } from "../lib/site";
import { getToolGuidanceDetails, hasReadingCaution } from "../lib/tool-guidance";
import { getToolDeepDive } from "../lib/tool-deep-dives";
const copy = {
  tr: { title:"Kullanım kılavuzu", boundary:"Dikkat edilecek nokta", worked:"Çözümlü örnek", situation:"Amaç", fixture:"Örnek girdi", evidence:"Beklenen sonuç", failure:"Bir sorun çıkarsa" },
  en: { title:"User guide", boundary:"What to watch for", worked:"Worked example", situation:"Goal", fixture:"Sample input", evidence:"Expected result", failure:"If something goes wrong" },
  de: { title:"Kurzanleitung", boundary:"Worauf es ankommt", worked:"Praxisbeispiel", situation:"Ziel", fixture:"Beispieleingabe", evidence:"Erwartetes Ergebnis", failure:"Bei Problemen" },
  zh: { title:"使用指南", boundary:"注意事项", worked:"操作示例", situation:"目标", fixture:"示例输入", evidence:"预期结果", failure:"遇到问题时" },
} as const;
const exercises: Record<string, Record<Locale, string[]>> = toolExercises;

export function hasVerifiedDemo(slug: string) {
  return Object.hasOwn(results, slug);
}

export function ToolEditorialReview({ tool, locale, faq, children }: { children: ReactNode; tool: Tool; locale: Locale; faq:[string,string][] }) {
  const t = copy[locale];
  const tip = fileCheck(tool.slug, locale);
  const summary = tool.short[locale];
  const description = tool.description[locale];
  const detail = description.startsWith(summary) ? description.slice(summary.length).trim() : description;
  const guidance = getToolGuidanceDetails(tool);
  const caution = hasReadingCaution(tool.category, guidance) ? guidance.boundary[locale] : "";
  const deepDive = getToolDeepDive(tool.slug);
  const demo = results[tool.slug]?.[locale];
  const run = guideRuns[tool.slug]?.[locale];
  const check = run?.[1] ?? guideResults[tool.slug]?.[locale];
  const exercise = exercises[tool.slug]?.[locale];
  const lesson=fieldLessons[tool.slug]?.[locale];
  const notes = practiceNotes(tool.slug,locale);
  const example = getEditorialExample(tool.slug);
  return (
    <section className="container tool-editorial-review is-published" data-editorial-status="published" data-editorial-depth="applied" data-content-depth="task-specific" aria-labelledby={`editorial-${tool.slug}`}>
      <header className="tool-editorial-heading">
        <div className="guide-title">
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14M5 9l4 .4M5 12.5l4 .4"/>
          </svg>
          <div><span>{t.title}</span><h2 id={`editorial-${tool.slug}`}>{tool.title[locale]}</h2></div>
        </div>
        <ToolGuideNav locale={locale} />
      </header>
      <div className="guide-chapter" id="guide-method">

      <div className="tool-method-layout">
      <div className="tool-editorial-scenarios tool-editorial-grid" data-tool-acceptance="three-scenario">
        <h3>{({ tr: "Uygulama adımları", en: "Practical steps", de: "Praktische Schritte", zh: "实际操作步骤" })[locale]}</h3>
        <ol>{tool.steps[locale].map((step, index) => <li id={`how-to-step-${index + 1}`} key={index}>{step}</li>)}</ol>
      {check && <div className="method-proof">
        <h4>{{tr:"Sonucu nasıl sınarım?",en:"How can I check the result?",de:"Wie prüfe ich das Ergebnis?",zh:"怎样核对结果？"}[locale]}</h4>
        {run && <p>{run[0]}</p>}
        <p>{check}</p>
      </div>}
      </div>
      <ToolComparison slug={tool.slug} locale={locale} />
      </div>
      {detail && <p className="method-note">{detail}</p>}
      {tip && <details className="method-help">
        <summary>{{ tr:"Sık karşılaşılan sorun", en:"Common issue and fix", de:"Häufiges Problem und Lösung", zh:"常见问题与解决办法" }[locale]}</summary>
        <p>{tip}</p>
      </details>}
      {caution && !tool.steps[locale].some(step=>step.includes(caution)) && <aside className="task-limit">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.6"/>
        </svg>
        <div><strong>{t.boundary}</strong>{caution}</div>
      </aside>}
      {children}
      </div>
      <div className="guide-chapter" id="guide-examples">
      {exportNotes[tool.slug] && <aside className="case-reading"><p>{exportNotes[tool.slug][locale]}</p></aside>}
      {lesson && <article className="case-reading"><h3>{lesson[0]}</h3>{lesson.slice(1).map(text=><p key={text}>{text}</p>)}</article>}
      {exercise && <article className="decision-case" id="tool-exercise" aria-labelledby="exercise-title">
        <h3 id="exercise-title" dir="auto">{exercise[0]}</h3>
        <p>{exercise[1]}</p>
      </article>}
      <DecisionCase slug={tool.slug} locale={locale} />
      {demo && <details className="task-demo" id="computed-example">
        <summary>{{tr:"Örnek veriyi ve hesaplanan sonucu incele",en:"Inspect sample data and computed result",de:"Beispieldaten und Ergebnis ansehen",zh:"查看示例输入与实际结果"}[locale]}</summary>
        <div><section><h3>{{tr:"Örnek girdi",en:"Sample input",de:"Beispieleingabe",zh:"输入示例"}[locale]}</h3>{demo.input.map(([label,value],i)=><pre key={i} dir="auto">{label && <b>{label} · </b>}{value}</pre>)}</section>
        <section><h3>{{tr:"Araç sonucu",en:"Tool result",de:"Ergebnis",zh:"运行结果"}[locale]}</h3><pre dir="auto">{demo.output}</pre></section></div>
      </details>}
      {tool.slug==="gorsel-sikistirici" && <article className="task-story"><h3>{{tr:"Başvuru formu 1 MB istiyorsa",en:"When an upload form allows 1 MB",de:"Wenn das Formular 1 MB erlaubt",zh:"上传限制为 1 MB 时"}[locale]}</h3>
        <p>{{tr:"Telefon fotoğrafında 1 MB sınırını ve formun kabul ettiği dosya türünü seçin. 1 MB burada tam 1.000.000 bayttır. Ekranda 1,0 MB görünen 1.018.000 baytlık bir dosya yine de reddedilebilir. Karşılaştırmada parantez içindeki gerçek boyuta bakın.",en:"Choose the 1 MB cap and a file format the form accepts. Here 1 MB means exactly 1,000,000 bytes. A 1,018,000-byte image might display as 1.0 MB yet fail the upload. Read the exact byte count in parentheses.",de:"Wähle 1 MB und ein erlaubtes Dateiformat. Die Grenze liegt bei 1.000.000 Bytes. Auch 1.018.000 Bytes können gerundet als 1,0 MB erscheinen. Entscheidend ist die Bytezahl in Klammern.",zh:"请选择表单允许的格式并将上限设为 1 MB，即 1,000,000 字节。1,018,000 字节的图片可能显示为 1.0 MB，上传仍会失败。请查看括号内的准确字节数。"}[locale]}</p>
        <p>{{tr:"Belgede küçük yazı varsa indirilen kopyayı gerçek boyutta açın. Noktalar ve rakamlar birbirine giriyorsa daha yüksek kaliteyle deneyin. Boyut hedefi çözünürlüğü de düşürebilir. Form sabit piksel ölçüsü istiyorsa sonucu yüklemeden önce ölçüyü denetleyin.",en:"Open the downloaded copy at actual size. If digits or punctuation blur together, try a higher quality setting. Meeting the cap can also reduce resolution, so check dimensions when a form specifies an exact pixel size.",de:"Prüfe den Download in Originalgröße. Verschwimmen Zahlen, erhöhe die Qualität. Das Größenlimit kann auch die Auflösung senken. Kontrolliere deshalb feste Pixelvorgaben vor dem Hochladen.",zh:"按原尺寸打开下载文件。若数字和标点模糊，请提高质量。为达到大小上限，工具还可能降低分辨率。若表单规定像素尺寸，请上传前核实。"}[locale]}</p></article>}
      {notes.length>0 && <article className="task-story"><h3>{{tr:"Günlük hayattan bir örnek",en:"An everyday example",de:"Ein Beispiel aus dem Alltag",zh:"生活中的例子"}[locale]}</h3>{notes.map(note=><p key={note}>{note}</p>)}</article>}
      {example ? <EditorialExample example={example} locale={locale} /> : null}
      {deepDive ? <section className="tool-worked-example" id="worked-example" aria-labelledby={`worked-${tool.slug}`}>
        <div className="tool-worked-example-heading"><span aria-hidden="true">→</span><h3 id={`worked-${tool.slug}`}>{t.worked}</h3></div>
        <div className="tool-worked-example-grid">
          <article><strong>{t.situation}</strong><p>{deepDive.situation[locale]}</p></article>
          <article><strong>{t.fixture}</strong><p>{deepDive.fixture[locale]}</p></article>
          <article><strong>{t.evidence}</strong><p>{deepDive.evidence[locale]}</p></article>
          <article><strong>{t.failure}</strong><p>{deepDive.failure[locale]}</p></article>
        </div>
      </section> : null}
      </div>
      <div className="guide-chapter" id="guide-questions">
      <section id="tool-faq" className="tool-questions">
        <h3>{{tr:"Sorular ve çözümler",en:"Questions and solutions",de:"Fragen und Lösungen",zh:"问题与解答"}[locale]}</h3>
        {faq.slice(0,-1).map(([question,answer], index)=><details key={question} id={"answer-" + (index+1)}><summary>{question}</summary>
          <div className="answer-reading">{answer.split("\n\n").map((paragraph,i)=><p key={i}>
            {paragraph.split(/(`[^`]+`)/gu).map((text,j)=>j%2?<code dir="ltr" key={j}>{text.slice(1,-1)}</code>:text)}
          </p>)}</div></details>)}
        <div className="task-study" id="task-study">
          <figure className="task-check">
            <figcaption>{{tr:"Kontrol örneği",en:"Check example",de:"Kontrollbeispiel",zh:"核对示例"}[locale]}</figcaption>
            <code dir="ltr">{checkpoints[tool.slug]}</code>
          </figure>
          <details className="study-practice" id="self-test">
            <summary>{practiceQuestions[tool.slug][locale]}</summary>
            <ReasoningCheck prompt={practiceQuestions[tool.slug][locale]} answerId={"answer-" + faq.length} key={tool.slug} locale={locale} problem={problems[tool.slug]} faq={faq[faq.length-1]} />
          </details>
        </div>
      </section>
      </div>
      <GuideShare canonical={absoluteUrl(toolPath(locale,tool.slug))} locale={locale} />
    </section>
  );
}
