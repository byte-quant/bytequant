import { csvDeliverySlug } from "../lib/csv-delivery-guide";
import { walkthroughs } from "../lib/guide-walkthroughs";
import { guideResults, guideRuns } from "../lib/guide-results";
import { toolQuestions } from "../lib/tool-questions";
import { toolPath } from "../lib/site";
import verified from "../lib/verified-examples.json";
import { getToolGuidanceDetails } from "../lib/tool-guidance";
import type { Locale } from "../lib/site";
import type { Tool } from "../lib/tools";
import { checkpoints } from "../lib/task-checks";

function run(tool: Tool, locale: Locale) {
  return guideRuns[tool.slug]?.[locale][0] ?? tool.steps[locale][1] ?? tool.steps[locale][0];
}

export function guidePlanStep(tool: Tool, locale: Locale) {
  return {
    slug: tool.slug, title: tool.title[locale], href: toolPath(locale, tool.slug),
    prepare: tool.steps[locale][0], action: run(tool, locale),
    verify: guideRuns[tool.slug]?.[locale][1] ?? tool.steps[locale][2],
  };
}

function expected(slug: string, tool: Tool, locale: Locale, guideSummary: string) {
  // csvDeliveryPractice provides the expected result for its own three-column fixture.
  if (slug === csvDeliverySlug) return tool.short[locale];
  const outcome = guideRuns[tool.slug]?.[locale][1] ?? guideResults[tool.slug]?.[locale];
  if (outcome) return outcome;
  const guidance=getToolGuidanceDetails(tool);
  return tool.slug==="yanit-suresi-yuzdelik-hesaplayici" || guideSummary.includes(tool.short[locale]) ? guidance.output[locale] : tool.description[locale];
}

const copy = {
  tr: {
    eyebrow: "UYGULAMALI DOĞRULAMA",
    title: "Sonucu nasıl sınarsınız?",
    check: "Kontrol örneği",
    sample: "Girdiyi ve hesaplanan sonucu incele",
    run: "Uygulama",
    expected: "Beklenen çıktı",
    recordTitle: "Denetim kaydı",
    recordBody: (guide: string, useCase: string) => `“${guide}” kaydında hassas içeriği değil; araç adını, seçilen ayarı, tarayıcı sürümünü ve “${useCase}” için kabul/red gerekçesini tutun. Böylece kontrol gerçek veriyi çoğaltmadan tekrarlanabilir.`,
  },
  en: {
    eyebrow: "APPLIED VERIFICATION",
    title: "How can you check the result?",
    check: "Check example",
    sample: "Inspect the sample input and result",
    run: "Apply",
    expected: "Expected output",
    recordTitle: "Review record",
    recordBody: (guide: string, useCase: string) => `For “${guide}”, record the tool, selected setting, browser version, and acceptance or rejection reason for “${useCase}”—not the sensitive content. This keeps the review repeatable without copying real data.`,
  },
  de: {
    eyebrow: "ANGEWANDTE PRÜFUNG",
    title: "Wie prüfen Sie das Ergebnis?",
    check: "Kontrollbeispiel",
    sample: "Beispieleingabe und Ergebnis prüfen",
    run: "Durchführung",
    expected: "Erwartete Ausgabe",
    recordTitle: "Prüfprotokoll",
    recordBody: (guide: string, useCase: string) => `Dokumentieren Sie für „${guide}“ Werkzeug, Einstellung, Browserversion und den Abnahme- oder Ablehnungsgrund für „${useCase}“ – nicht den sensiblen Inhalt. So bleibt die Prüfung ohne Echtdaten wiederholbar.`,
  },
  zh: {
    eyebrow: "应用核验",
    title: "如何核对结果？",
    check: "核对示例",
    sample: "查看示例输入与计算结果",
    run: "执行",
    expected: "预期输出",
    recordTitle: "检查记录",
    recordBody: (guide: string, useCase: string) => `落实《${guide}》时，请记录工具名称、所选设置、浏览器版本，以及“${useCase}”的接受或拒绝理由，而不是敏感内容。这样既能重复检查，也不会复制真实数据。`,
  },
} as const;

// Keep the long editorial answer on the tool. The final question is its short exercise.
function exercise(tool: Tool,locale: Locale) {
  const questions = toolQuestions(tool.slug,locale);
  return questions[questions.length-1];
}

function GuideQuiz({tool, locale}: {tool:Tool; locale:Locale}) {
  const [question,answer] = exercise(tool,locale);
  return <details className="guide-quiz"><summary>{question}</summary><p>{answer}</p></details>;
}

function record(guideTitle: string, locale: Locale, tool: Tool) {
  return copy[locale].recordBody(guideTitle,tool.useCases[locale][0]);
}

export function guideValidationText(slug: string, guideTitle: string, guideSummary: string, locale: Locale, tools: Tool[]) {
  if (!tools.length) return "";
  return [...(walkthroughs[slug]?.[locale] ?? []), ...tools.flatMap((tool) => {
    return [tool.title[locale], run(tool, locale), expected(slug, tool, locale, guideSummary), checkpoints[tool.slug], ...exercise(tool,locale)];
  }), record(guideTitle,locale,tools[0])].join(" ");
}

export function GuideValidationLab({ slug, guideTitle, guideSummary, locale, tools }: { slug: string; guideTitle: string; guideSummary: string; locale: Locale; tools: Tool[] }) {
  if (!tools.length) return null;
  const t = copy[locale];
  const example = walkthroughs[slug]?.[locale];
  return (
    <section className="guide-validation-lab" data-guide-validation="applied" data-guide-content-depth="tool-specific" aria-labelledby="guide-validation-title">
      <span className="section-index" aria-hidden="true">✓</span>
      <span className="kicker">{t.eyebrow}</span>
      <h2 id="guide-validation-title">{t.title}</h2>
      {example && <article className="case-reading guide-trial">
        <h3>{example[0]}</h3><p>{example[1]}</p><p>{example[2]}</p>
      </article>}
      <div className="guide-validation-tools">
        {tools.map((tool, index) => (
          <article key={tool.slug}>
            <header><span>{String(index + 1).padStart(2, "0")}</span><h3>{tool.title[locale]}</h3></header>
            <dl>
              <div><dt>{t.run}</dt><dd>{run(tool, locale)}</dd></div>
              <div><dt>{t.expected}</dt><dd>{expected(slug, tool, locale, guideSummary)}</dd></div>
              <div><dt>{t.check}</dt><dd><code dir="auto">{checkpoints[tool.slug]}</code></dd></div>
            </dl>
            <GuideQuiz tool={tool} locale={locale} />
            {Object.hasOwn(verified,tool.slug) && <a className="guide-demo" href={toolPath(locale,tool.slug) + "/#computed-example"}>{t.sample} →</a>}
          </article>
        ))}
      </div>
      <div className="guide-validation-notes">
        <article><strong>{t.recordTitle}</strong><p>{record(guideTitle,locale,tools[0])}</p></article>
      </div>
    </section>
  );
}
