export const experiments = {
  speed: { bounds: [[0, 3200, 50], [0, 800, 10]], initial: [1200, 400], tool: "yuzde-degisim-hesaplayici", guide: "teknoloji-iddialarini-kaynak-ve-olcumle-okumak" },
  rate: { bounds: [[0, 100, 1], [0, 100, 1]], initial: [40, 50], tool: "yuzde-degisim-hesaplayici", guide: "yuzde-puan-ve-tamamlanma-orani" },
  delay: { bounds: [[150, 3000, 10], [1, 4, 1]], initial: [900, 1], tool: "yanit-suresi-yuzdelik-hesaplayici", guide: "web-vitals-kapasite-performans-karar-rehberi" },
} as const;
export type Experiment = keyof typeof experiments;

export function measure(kind: Experiment, x: number, y: number) {
  if (kind === "delay") {
    const sample = [100, 110, 120, 130, 140].slice(0, 5 - y).concat(Array<number>(y).fill(x));
    const sum = sample.reduce((a, b) => a + b, 0);
    const mean = sum / sample.length;
    const median = sample[2]; // The slow requests are at least 150 ms and come last.
    return { a: mean, b: median, result: mean - median, formula: sample.join(" + ") };
  }
  const speed = kind === "speed";
  const a = speed ? x + 800 : x;
  const b = speed ? x + y : y;
  const delta = speed ? a - b : b - a;
  return { a, b, result: a === 0 ? null : delta / a * 100, formula: "(" + (speed ? a + " − " + b : b + " − " + a) + ") ÷ " + a + " × 100" };
}

export function parseExperiment(hash: string) {
  const match = /^#lab-(speed|rate|delay)-(\d{1,4})-(\d{1,4})$/.exec(hash);
  if (!match) return;
  const kind = match[1] as Experiment;
  const values = [Number(match[2]), Number(match[3])];
  if (experiments[kind].bounds.every(([min, max, step], i) =>
    values[i] >= min && values[i] <= max && (values[i] - min) % step === 0
  )) return { kind, values };
}
