import type { Locale } from "./site";
import { fold } from "./search-text";

type Span = { start: string; end: string; pause: number };
const interval = /^(?:saat |from |von |从)?(\d{1,2}:\d{2})\s*(?:[-–—]|ile|to|bis|到|至|['’]?(?:dan|den|tan|ten))\s*(\d{1,2}:\d{2})(?:['’]?y?[ae])?\s*(?:arasi(?:nda)?|uhr)?\s*(?:ne kadar|kac saat|kac dakika|kac saat kac dakika|kac saat var|kac dakika var|how long|how many minutes|wie lange|多久|多少分钟)?$/u;
const breakTime = /^(?:peki |and |und |那)?(\d{1,4})\s*(?:dk|dakika|min|minutes?|minuten|分钟)\s*(?:mola(?:yi)?(?: dus| cikar)?|break|pause|休息)$/u;
const endpoint = /^(baslangic|bitis|start|end|beginn|ende|开始|结束)\s*(\d{1,2}:\d{2})(?: olsun)?$/u;
const sleep=/^(?:(?:dun |bu )?(?:gece |aksam )?)?(?:saat )?(\d{1,2}:\d{2})['’]?(?:da|de|ta|te) (?:yatip|uyuyup|yattim|uyudum)[., ]+(?:sabah )?(?:saat )?(\d{1,2}:\d{2})['’]?(?:da|de|ta|te) (?:uyandim|kalktim)[., ]+(?:ne kadar|kac saat) (?:uyudum|yattim)$/u;
function minutes(time: string) {
  const [hours, mins] = time.split(":").map(Number);
  return hours < 24 && mins < 60 ? hours * 60 + mins : NaN;
}
function parse(goal: string, previous?: Span): Span | undefined {
  const text = fold(goal.trim()).replace(/[?.!]+$/u,"").trim();
  const range = text.match(interval) ?? text.match(sleep);
  if (range) return { start: range[1], end: range[2], pause: 0 };
  if (!previous) return;
  const pause = text.match(breakTime);
  if (pause) return { ...previous, pause: Number(pause[1]) };
  const edit = text.match(endpoint);
  if (edit) return { ...previous, [/^(?:baslangic|start|beginn|开始)$/u.test(edit[1]) ? "start" : "end"]: edit[2] };
}

export const breakExample = { tr:"30 dakika mola düş", en:"30 minute break", de:"30 Minuten Pause", zh:"30分钟休息" };

// Only user-entered clock times, never calendar dates, time zones or inferred working hours.
export function durationAnswer(goal: string, locale: Locale, history: readonly {goal:string}[]) {
  if (goal.length > 100 || /[\r\n]/u.test(goal)) return;
  let span: Span | undefined;
  for (const turn of history) span = parse(turn.goal, span);
  const current = parse(goal, span);
  if (!current) return;
  const { start, end, pause } = current;
  const usedContext = !parse(goal);
  const a = minutes(start), b = minutes(end);
  const l = (tr:string,en:string,de:string,zh:string) => ({tr,en,de,zh})[locale];
  if (!Number.isFinite(a+b) || a === b) return {usedContext, answer:l("00:00 ile 23:59 arasında iki farklı saat yazın.", "Enter two different times from 00:00 to 23:59.", "Zwei verschiedene Uhrzeiten von 00:00 bis 23:59 angeben.", "请输入 00:00 至 23:59 之间两个不同的时间。")};
  const gross = (b - a + 1440) % 1440;
  if (pause > gross) return {usedContext, answer:l("Mola toplam süreden uzun. Daha kısa bir mola yazın.", "The break exceeds the interval. Enter a shorter break.", "Die Pause ist länger als der Zeitraum. Kürzere Pause angeben.", "休息时间超出总时长，请缩短。")};
  const net = gross - pause;
  const next = b < a ? l(" (ertesi gün)", " (next day)", " (Folgetag)", "（次日）") : "";
  const min = l("dk","min","Min.","分钟");
  const hours = Math.floor(net / 60);
  const duration = [hours && hours + " " + l("sa","h","Std.","小时"), (!hours || net % 60 !== 0) && net % 60 + " " + min].filter(Boolean).join(" ");
  return {usedContext, canPause: gross >= 30 && pause !== 30, answer: duration + "\n" + start + " → " + end + next + " · " + gross + (pause ? " − " + pause + " = " + net : "") + " " + min};
}
