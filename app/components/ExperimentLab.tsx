"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { experiments, measure, parseExperiment, type Experiment } from "../lib/experiments";
import { pathFor, postPath, toolPath, type Locale } from "../lib/site";

export function ExperimentLab({ locale, initial = "speed", embedded }: {
  locale: Locale; initial?: Experiment; embedded?: "guide" | "tool";
}) {
  const l = (tr: string, en: string, de: string, zh: string) => ({ tr, en, de, zh })[locale];
  const [kind, setKind] = useState(initial);
  const [values, setValues] = useState<readonly number[]>(experiments[initial].initial);
  const [share, setShare] = useState("");
  const [x, y] = values;
  const { a, b, result, formula } = measure(kind, x, y);
  const speed = kind === "speed";
  const rate = kind === "rate";
  const config = experiments[kind];
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const pct = (n: number) => locale === "tr" ? "%" + number.format(n) : number.format(n) + (locale === "de" ? " %" : "%");
  const unit = (n: number) => rate ? pct(n) : number.format(n) + " ms";
  const answer = result === null ? l("Tanımsız", "Undefined", "Undefiniert", "无定义") : speed || rate ? pct(result) : unit(result);
  const before = l("Önce", "Before", "Vorher", "之前");
  const after = l("Sonra", "After", "Nachher", "之后");
  const mean = l("Ortalama", "Mean", "Mittelwert", "平均值");
  const median = l("Medyan", "Median", "Median", "中位数");
  const titles = {
    speed: l("Hız", "Speed", "Tempo", "速度"),
    rate: l("Yüzde", "Rates", "Prozent", "百分比"),
    delay: l("Ortalama", "Averages", "Mittelwerte", "平均数"),
  };
  const content = {
    speed: {
      title: y !== 400 ? l("Süreyi değiştir.", "Change the timing.", "Laufzeit ändern.", "调整耗时。") : l("İki kat hızlı.", "Twice as fast.", "Doppelt so schnell.", "速度翻倍。"),
      question: l("Peki ne kadar zaman kazandın?", "How much time did you save?", "Wie viel Zeit sparen Sie?", "究竟省了多少时间？"),
      intro: l("Bir dosyayı dönüştürmek 800 ms sürüyor. Hazırlık süresini ve yeni işlem süresini değiştir. Kullanıcının toplam bekleyişi ne kadar kısalıyor?", "A file takes 800 ms to convert. Change the setup time and the new conversion time. How much less does the user wait?", "Eine Datei braucht 800 ms zum Konvertieren. Ändern Sie Vorbereitung und neue Laufzeit. Wie viel kürzer wartet man insgesamt?", "转换一个文件需要 800 毫秒。调整准备时间和新的转换耗时，看看用户一共少等了多久。"),
      controls: [l("Sabit hazırlık", "Fixed setup", "Feste Vorbereitung", "固定准备时间"), l("Yeni işlem", "New conversion", "Neue Laufzeit", "新转换耗时")],
      metric: l("Toplam sürede azalma", "Reduction in total time", "Gesamte Zeitersparnis", "总耗时降幅"),
      note: l("Hazırlık ve dönüşüm sırayla yapılıyor. Yeni işlemi sıfıra çek. Geriye kalan süre, yalnızca dönüştürücüyü iyileştirerek aşamayacağın sınır.", "Setup and conversion run in sequence. Set conversion time to zero. The time left is the limit of what improving the converter alone can achieve.", "Vorbereitung und Konvertierung laufen nacheinander. Setzen Sie die neue Laufzeit auf null. Die verbleibende Zeit lässt sich durch einen besseren Konverter allein nicht einsparen.", "准备和转换依次进行。将新转换耗时调为零，剩下的时间就是仅靠改进转换器无法消除的等待。"),
    },
    rate: {
      title: b - a !== 10 ? l("Oran farkı.", "A gap in rates.", "Quoten im Vergleich.", "比率差异。") : l("10 puan artış.", "Up 10 points.", "10 Punkte mehr.", "提高了 10 个百分点。"),
      question: l("Yüzde kaç eder?", "What’s that in percent?", "Wie viel Prozent sind das?", "相对增幅是多少？"),
      intro: l("Bir derste testi bitirenlerin oranı %40’tan %50’ye çıktı. İki oranı da değiştir. Aynı puan farkı her zaman aynı büyümeyi mi gösterir?", "Quiz completion rose from 40% to 50%. Change both rates. Does the same point difference always mean the same growth?", "Die Abschlussquote eines Tests stieg von 40 % auf 50 %. Verändern Sie beide Werte. Bedeutet derselbe Punktabstand immer dasselbe Wachstum?", "测验完成率从 40% 升至 50%。调整两个比率，相同的百分点差值是否意味着相同的相对增长？"),
      controls: [l("İlk oran", "Initial rate", "Ausgangswert", "原比率"), l("Son oran", "Final rate", "Endwert", "新比率")],
      metric: l("Göreli değişim", "Relative change", "Relative Änderung", "相对变化"),
      note: l("İlk oranı sıfıra getir. Puan farkını hâlâ bulabilirsin. Göreli değişim içinse başlangıç değerine bölmen gerekir ve sıfıra bölme tanımsızdır.", "Try a starting rate of zero. The point difference still works. Relative change divides by the initial rate, and division by zero is undefined.", "Starten Sie bei null. Die Punktdifferenz bleibt berechenbar. Die relative Änderung erfordert eine Division durch den Ausgangswert, und eine Division durch null ist nicht definiert.", "将原比率设为零。百分点差值仍然可算，但相对变化需要除以起始值，而除以零没有定义。"),
    },
    delay: {
      title: l("Beş istek.", "Five requests.", "Fünf Anfragen.", "五次请求。"),
      question: l("Yavaş yanıtlar neyi değiştirir?", "What do slow responses change?", "Wie wirken langsame Antworten?", "慢响应会改变什么？"),
      intro: l("100, 110, 120, 130 ve 140 ms süren beş yanıt düşün. Sondan başlayarak birkaçını yavaşlat. Ortadaki değer ne zaman yerinden oynuyor?", "Start with responses of 100, 110, 120, 130 and 140 ms. Slow a few down from the end. When does the middle value move?", "Antwortzeiten von 100, 110, 120, 130 und 140 ms. Verlängern Sie die letzten Antworten. Wann bewegt sich der mittlere Wert?", "设五次响应分别耗时 100、110、120、130 和 140 毫秒。从末尾开始让几次响应变慢，看看中间值何时变化。"),
      controls: [l("Yavaş yanıt", "Slow response", "Langsame Antwort", "慢响应耗时"), l("Yavaş istek sayısı", "Slow requests", "Langsame Anfragen", "慢请求数")],
      metric: l("Ortalama − medyan", "Mean − median", "Mittelwert − Median", "平均值 − 中位数"),
      note: l("Medyan sıralı beş sürenin üçüncüsü. Üç yanıt yavaşlayınca medyan da yavaş gruba geçer. Bu küçük örnekten tüm kullanıcıların ne sıklıkta beklediğini çıkaramazsın.", "The median is the third sorted time. With three slow responses it joins the slow group. Five timings cannot tell you how often all users experience a delay.", "Der Median ist der dritte sortierte Wert. Bei drei langsamen Antworten gehört er zur langsamen Gruppe. Fünf Messungen zeigen nicht, wie oft alle Nutzer warten müssen.", "中位数是排序后的第三个耗时。当三次响应变慢，它也进入慢速组。仅凭这五次测量无法推断所有用户遇到延迟的频率。"),
    },
  }[kind];

  useEffect(() => {
    if (embedded) return;
    function restore() {
      const state = parseExperiment(location.hash);
      if (state) {
        const section = document.getElementById("experiments");
        if (section instanceof HTMLDetailsElement) {
          section.open = true;
          section.scrollIntoView({ block: "start" });
        }
        setKind(state.kind);
        setValues(state.values);
        setShare("");
      }
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, [embedded]);

  function reset(next: Experiment) {
    setKind(next);
    setValues(experiments[next].initial);
    setShare("");
  }
  const label = l("Veri deneyleri", "Data experiments", "Datenexperimente", "数据实验");
  const Heading = "h2";
  const scale = rate ? 100 : Math.max(a, b);
  const point = l("yüzde puan", "percentage points", "Prozentpunkte", "个百分点");
  const detail = rate ? (b - a) + " " + point : speed ? l("Kazanç", "Saved", "Ersparnis", "节省") + "  " + unit(a - b) : null;
  const shareUrl = () => new URL(pathFor(locale, "home").replace(/\/?$/, "/") + "#lab-" + [kind, x, y].join("-"), location.origin).href;
  const href = embedded === "guide" ? toolPath(locale, config.tool) : postPath(locale, config.guide);
  const lab = <section className={embedded ? "bq-lab embedded-lab" : "bq-lab knowledge-hero"} aria-label={label} id={embedded ? undefined : "lab"}>
    <div className={embedded ? "lab-layout" : "container knowledge-hero-grid lab-layout"}>
      <div className="lab-copy">
        <div className="lab-label"><i aria-hidden="true">▥</i> ByteQuant / {label}</div>
        <Heading>{content.title} <em>{content.question}</em></Heading>
        <p>{content.intro}</p>
        {!embedded && <div className="lab-choices" role="group" aria-label={label}>
          {(Object.keys(experiments) as Experiment[]).map((key, index) =>
            <button key={key} type="button" aria-pressed={key === kind} onClick={() => reset(key)}>
              <small>0{index + 1}</small> {titles[key]}
            </button>)}
        </div>}
      </div>
      <div className="lab-panel">
        <div className="lab-readout" role="status" aria-atomic="true">
          <div><strong>{answer}</strong><span>{content.metric}</span></div>
          <b>{detail}</b>
        </div>
        <div className="lab-plot">
          {[a, b].map((value, i) => <div key={i}>
            <span>{kind === "delay" ? i ? median : mean : i ? after : before}</span>
            <div aria-hidden="true"><i style={{ width: (value / scale * 100) + "%" }} /></div>
            <b>{unit(value)}</b>
          </div>)}
        </div>
        {config.bounds.map(([min, max, step], i) => {
          const display = i && kind === "delay" ? String(y) : unit(values[i]);
          return <label key={content.controls[i]}>
            <span>{content.controls[i]}</span><b aria-hidden="true">{display}</b>
            <input type="range" min={min} max={max} step={step} value={values[i]} aria-valuetext={display}
              onChange={(event) => {
                const next = event.currentTarget.valueAsNumber;
                setValues(values.map((value, index) => index === i ? next : value));
                setShare("");
              }} />
          </label>;
        })}
        <div className="lab-controls">
          <button type="button" onClick={() => reset(kind)}>↺ {l("Sıfırla", "Reset", "Zurücksetzen", "重置")}</button>
          <button type="button" onClick={() => setShare(share ? "" : shareUrl())} aria-expanded={!!share}>
            {l("Deneyi paylaş", "Share experiment", "Experiment teilen", "分享实验")} <span className="link-arrow" aria-hidden="true" />
          </button>
        </div>
        {share && <input className="lab-url" readOnly value={share} aria-label={l("Kopyalanabilir bağlantı", "Link to copy", "Link zum Kopieren", "复制链接")} onFocus={e => e.target.select()} onClick={e => e.currentTarget.select()} />}
      </div>
      <div className="lab-method">
        <strong>{l("Örnek hesap", "Worked example", "Rechenbeispiel", "计算示例")}</strong>
        <code>{kind === "delay" ? mean + " = (" + formula + ") ÷ 5 = " + unit(a) : result === null ? b + " − 0 = " + detail : formula + (result === Number(result.toFixed(2)) ? " = " : " ≈ ") + answer}</code>
        <p>{content.note}</p>
        <Link href={href}>{embedded === "guide" ? l("Hesaplayıcıyı aç", "Open calculator", "Rechner öffnen", "打开计算器") : rate ? l("Ders örneğini incele", "Explore the course example", "Kursbeispiel lesen", "阅读课程案例") : l("Ölçüm rehberini oku", "Read the measurement guide", "Messleitfaden lesen", "阅读测量指南")} →</Link>
      </div>
    </div>
  </section>;
  if (!embedded) return lab;
  return <details className="practice-extra" id="lab">
    <summary>{label} · {titles[initial]}</summary>
    {lab}
  </details>;
}
