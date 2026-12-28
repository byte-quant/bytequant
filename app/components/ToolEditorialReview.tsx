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
import { getToolGuidanceDetails } from "../lib/tool-guidance";
import { getToolDeepDive } from "../lib/tool-deep-dives";
const copy = {
  tr: {
    eyebrow: "ADIM ADIM", title: (name: string) => `${name}: yöntem ve kullanım`,
    method: "Araç gerçekte nasıl çalışır?", input: "Başlamadan önce girdi kontrolü", output: "Çıktıyı nasıl yorumlamalısınız?", scenarios: "Üç gerçek kullanım senaryosu", action: "Uygulama", check: "Kabul işareti", boundary: "Neye dikkat etmeli?", next: "Güvenli sonraki adım", worked: "Çözümlü örnek", situation: "Gerçek ihtiyaç", fixture: "Denenecek örnek", evidence: "Başarı kanıtı", failure: "Durma ve düzeltme koşulu",
  },
  en: {
    eyebrow: "APPLICATION AND DECISION GUIDE", title: (name: string) => `${name}: method and usage`,
    method: "How does the tool actually work?", input: "Input check before you begin", output: "How should you interpret the output?", scenarios: "Three practical use cases", action: "Action", check: "Acceptance signal", boundary: "Stop condition before using the result", next: "Safe next step", worked: "Worked decision record", situation: "Real need", fixture: "Example to try", evidence: "Evidence of success", failure: "Stop and correct when",
  },
  de: {
    eyebrow: "ANWENDUNGS- UND ENTSCHEIDUNGSHILFE", title: (name: string) => `${name}: Methode und Anwendung`,
    method: "Wie arbeitet das Werkzeug tatsächlich?", input: "Eingabeprüfung vor dem Start", output: "Wie ist die Ausgabe zu bewerten?", scenarios: "Drei praktische Einsatzfälle", action: "Durchführung", check: "Abnahmesignal", boundary: "Grenzen", next: "Sicherer nächster Schritt", worked: "Nachvollziehbares Praxisbeispiel", situation: "Konkreter Bedarf", fixture: "Testbeispiel", evidence: "Erfolgsnachweis", failure: "Stoppen und korrigieren, wenn",
  },
  zh: {
    eyebrow: "应用与决策指南", title: (name: string) => `${name}：方法与使用说明`,
    method: "工具实际如何工作？", input: "开始前的输入检查", output: "如何解读输出？", scenarios: "三个实际使用场景", action: "执行", check: "验收信号", boundary: "使用结果前的停止条件", next: "安全的下一步", worked: "可复现的决策记录", situation: "实际需求", fixture: "试用示例", evidence: "成功证据", failure: "出现以下情况应停止并修正",
  },
} as const;
const exercises: Record<string, Record<Locale, string[]>> = toolExercises;

export function hasVerifiedDemo(slug: string) {
  return Object.hasOwn(results, slug);
}

export function ToolEditorialReview({ tool, locale, faq }: { tool: Tool; locale: Locale; faq:[string,string][] }) {
  const t = copy[locale];
  const guidance = getToolGuidanceDetails(tool);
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
      <div className="tool-editorial-heading">
        <div><span className="kicker">{t.eyebrow}</span><h2 id={`editorial-${tool.slug}`}>{t.title(tool.title[locale])}</h2></div>

      </div>
      {!tool.description[locale].startsWith(tool.short[locale]) && <p>{tool.description[locale]}</p>}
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
      {!tool.steps[locale].some(step=>step.includes(guidance.boundary[locale])) && <aside className="task-limit"><strong>{t.boundary}</strong>{guidance.boundary[locale]}</aside>}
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
    </section>
  );
}
