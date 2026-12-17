import type { ArticleSection } from "./posts";
import type { Locale } from "./site";

export const focusPlanningSlug = "odak-zaman-ve-ekip-planlama-rehberi";
export const focusPlanningUpdated = "2026-12-17";

// Same synthetic inputs in every language: the tool keys and clock format do not change.
export const focusPlanningFixtures = {
  blocks: { input: ["09:00", "A|25|1", "B|25|2"], settings: "break=5" },
  pomodoro: ["start=09:00", "focus=25", "shortBreak=5", "longBreak=15", "sessions=6", "longEvery=4"],
  checklist: ["B|2027-01-12|B", "A|2027-01-11|A"],
  meeting: ["durationMinutes=30", "preparationMinutes=10", "A=60", "B=30"],
};

export const focusPlanningCopy: Record<Locale, { excerpt: string; description: string; readTime: string; sections: ArticleSection[] }> = {
  tr: {
    excerpt: "İki işi 09.55’e kadar yerleştirin, altı odak oturumunun bitişini hesaplayın ve 30 dakikalık toplantının hazırlık dahil maliyetini bulun.",
    description: "Örnek planda iki görev 09.55’te, altı odak oturumu ise 12.05’te biter. İki kişilik toplantı, kişi başı hazırlık da sayıldığında 60 birim tutar.",
    readTime: "4 dk",
    sections: [
      {
        heading: "Önce neyin yetişmesi gerektiğini yazın",
        paragraphs: [
          "Bir rehber yayımlayacağınızı düşünün. Bu örnekte A, metni gözden geçirmek; B, düzeltmeleri kaydetmek. Her biri 25 dakika sürüyor. İki iş arasında dosyaları değiştirmek için 5 dakika bırakın.",
          "Bu, kısa bir sabah planı. Birazdan hesaplanan altı oturumluk plan bunun devamı değil, aynı saatte başlayan ayrı bir örnek.",
        ],
      },
      {
        heading: "İki görev 09.50’de değil, 09.55’te biter",
        paragraphs: [
          "Zaman Bloklama Planı’nda aşağıdaki üç satırı “İşlenecek veri” alanına, break=5 ayarını “Karşılaştırma veya kurallar” alanına yapıştırın. A 09.00–09.25, B 09.30–09.55 aralığında görünür. 09.25–09.30 geçiş süresidir.",
          "Araç görevleri girdi sırasına dizer; öncelik etiketi sırayı değiştirmez. B’yi önce yapmak istiyorsanız satırını yukarı taşıyın. Planı kontrol ederken yalnızca iki görev arasındaki 5 dakikayı sayın. B’nin bitişi 09.55’tir.",
        ],
        bullets: focusPlanningFixtures.blocks.input,
      },
      {
        heading: "Altı odak oturumu: 150 dakika iş, 35 dakika ara",
        paragraphs: [
          "Pomodoro planlayıcısında “Ham metin”e geçip aşağıdaki altı satırı yapıştırın: 09.00’da başlayan, 25 dakikalık altı odak oturumu; kısa ara 5 dakika, her dört oturumda bir uzun ara 15 dakika.",
          "Aralar 1, 2, 3 ve 5. oturumlardan sonra beşer dakika, 4. oturumdan sonra 15 dakikadır. Altıncı oturumun sonuna ara eklenmez. 150 + 35 = 185 dakika; plan 12.05’te biter.",
        ],
        bullets: focusPlanningFixtures.pomodoro,
      },
      {
        heading: "Yayın listesindeki sahipsiz işi görün",
        paragraphs: [
          "Etkinlik kontrol listesinde “Ham metin”i seçip aşağıdaki iki satırı yapıştırın. Tarih sırası bilerek karışık: 11 Ocak tarihli A, 12 Ocak tarihli B’den önce çıkmalı.",
          "B satırını B|2027-01-12| olarak değiştirip yeniden deneyin. Atanmamış görev sayısı 0’dan 1’e çıkmalı. Tarih yazmak tek başına görevi birine atamaz veya takvim daveti göndermez.",
        ],
        bullets: focusPlanningFixtures.checklist,
      },
      {
        heading: "Yarım saatlik toplantının maliyeti neden 45 değil?",
        paragraphs: [
          "Toplantı maliyeti aracında “Ham metin”i seçin. Kutuda örnek veri varsa tamamını aşağıdaki dört satırla değiştirin; yalnızca A ve B kalsın. Her kişi toplantıya 30, hazırlığa 10 dakika ayırır. 40/60 × (60 + 30) = 60 birim.",
          "Sadece görüşme süresini yazarsanız 45 çıkar ve 15 birim hazırlık görünmez. Oranları aynı para biriminde girin; sonuç yalnızca bu varsayımlarla hesaplanan iş gücü maliyetidir.",
        ],
        bullets: focusPlanningFixtures.meeting,
      },
      {
        heading: "Takvime aktarmadan önce bir kez daha karşılaştırın",
        paragraphs: [
          "09.55 ile 12.05’i aynı plana eklemeyin: bunlar iki ayrı denemedir. Hangi planı seçerseniz seçin, işi yapacak kişinin uygunluğunu ve takvimde çakışma olup olmadığını ayrıca kontrol edin.",
          "Toplantı yerine yazılı güncelleme düşünüyorsanız hazırlama ve okuma süresini de sayın. Karşılaştırmanın adil olması için her iki seçenekte aynı kişileri ve aynı saatlik maliyetleri kullanın.",
        ],
      },
    ],
  },
  en: {
    excerpt: "Fit two tasks in by 09:55, find when six focus sessions end, and price a 30-minute meeting without losing preparation time.",
    description: "Two tasks end at 09:55. Six separate focus sessions end at 12:05. The two-person meeting costs 60 units once preparation time is included.",
    readTime: "4 min",
    sections: [
      {
        heading: "Decide what has to be ready",
        paragraphs: [
          "Imagine getting a guide ready to publish. In this example, A is reviewing the copy and B is saving the edits. Each needs 25 minutes. Allow five minutes to switch between them.",
          "This is a small morning plan. The six-session example below is a separate plan starting at the same time, not a continuation.",
        ],
      },
      {
        heading: "Two tasks end at 09:55, not 09:50",
        paragraphs: [
          "In the time-blocking planner, paste the three lines below into “Data to process” and put break=5 under “Comparison or rules.” The first task runs 09:00–09:25 and the second 09:30–09:55. The five-minute gap is the changeover.",
          "The planner follows input order; a priority label does not move a task. Put B above A in the input if it needs to happen first. When checking the finish time, count only the five minutes between the two tasks. B ends at 09:55.",
        ],
        bullets: focusPlanningFixtures.blocks.input,
      },
      {
        heading: "Six focus sessions: 150 minutes of work, 35 of breaks",
        paragraphs: [
          "Choose “Raw text” in the Pomodoro planner and paste the six lines below. They start six 25-minute sessions at 09:00, with five-minute short breaks and a 15-minute long break every fourth session.",
          "There are short breaks after sessions 1, 2, 3 and 5, and a long one after session 4. The plan ends with the sixth work session, not another break. That is 150 + 35 = 185 minutes, ending at 12:05.",
        ],
        bullets: focusPlanningFixtures.pomodoro,
      },
      {
        heading: "Make unassigned work visible",
        paragraphs: [
          "Choose “Raw text” in the event checklist and paste the two lines below, one per task. They are deliberately out of order: A, dated 11 January, should appear before B, dated 12 January.",
          "Change B’s line to B|2027-01-12| and run it again. The unassigned count should go from zero to one. Adding a date does not assign the task or send a calendar invitation.",
        ],
        bullets: focusPlanningFixtures.checklist,
      },
      {
        heading: "Why a half-hour meeting costs more than 45",
        paragraphs: [
          "In the meeting cost tool, choose “Raw text.” Replace any loaded example entirely with the four lines below so that A and B are the only participants. Each spends 30 minutes in the meeting and 10 preparing. The estimate is 40/60 × (60 + 30) = 60 units.",
          "Counting only the meeting gives 45 and misses 15 units of preparation. Use one currency consistently. The result estimates labor at the rates entered, not the full cost of running the meeting.",
        ],
        bullets: focusPlanningFixtures.meeting,
      },
      {
        heading: "Check the plan before adding it to a calendar",
        paragraphs: [
          "Do not merge 09:55 and 12:05 into one schedule: they are results from two different examples. Whatever you choose, check when the people involved are actually available and look for conflicting events.",
          "If you are comparing the meeting with a written update, count the time to write and to read it. Keep the participant list and hourly rates the same so the comparison is fair.",
        ],
      },
    ],
  },
  de: {
    excerpt: "Planen Sie zwei Aufgaben bis 09:55 Uhr, berechnen Sie sechs Fokusphasen und schätzen Sie die Kosten eines 30-minütigen Meetings samt Vorbereitung.",
    description: "Zwei Aufgaben enden um 09:55 Uhr, sechs Fokusphasen in einem eigenen Plan um 12:05 Uhr. Das Meeting kostet inklusive Vorbereitung 60 Einheiten.",
    readTime: "4 Min.",
    sections: [
      {
        heading: "Was soll am Ende fertig sein?",
        paragraphs: [
          "Stellen Sie sich vor, ein Ratgeber soll veröffentlicht werden. Aufgabe A ist die Durchsicht des Textes, B das Speichern der Änderungen. Beide dauern 25 Minuten. Planen Sie für den Wechsel fünf Minuten ein.",
          "Das ist ein kurzer Vormittagsplan. Das spätere Beispiel mit sechs Fokusphasen beginnt zur selben Uhrzeit und ist keine Fortsetzung.",
        ],
      },
      {
        heading: "Zwei Aufgaben enden um 09:55, nicht um 09:50 Uhr",
        paragraphs: [
          "Fügen Sie im Zeitblockplaner die drei Zeilen unten unter „Zu verarbeitende Daten“ ein. Schreiben Sie break=5 in „Vergleich oder Regeln“. A läuft von 09:00 bis 09:25 Uhr, B von 09:30 bis 09:55 Uhr. Die fünf Minuten dazwischen sind der Übergang.",
          "Die Reihenfolge entspricht der Eingabe; die Priorität sortiert die Aufgaben nicht um. Soll B zuerst kommen, verschieben Sie seine Zeile nach oben. Für die Endzeit zählen nur die fünf Minuten zwischen den beiden Aufgaben. B endet um 09:55 Uhr.",
        ],
        bullets: focusPlanningFixtures.blocks.input,
      },
      {
        heading: "Sechs Fokusphasen: 150 Minuten Arbeit, 35 Minuten Pause",
        paragraphs: [
          "Wählen Sie im Pomodoro-Planer „Rohtext“ und fügen Sie die sechs Zeilen unten ein. Der Plan beginnt um 09:00 Uhr: sechs Phasen à 25 Minuten, dazu kurze Pausen von fünf Minuten und nach jeder vierten Phase eine lange von 15 Minuten.",
          "Nach Phase 1, 2, 3 und 5 liegen kurze Pausen, nach der vierten eine lange. Nach Phase 6 wird keine Pause dazugerechnet. Das macht 150 + 35 = 185 Minuten; Schluss ist um 12:05 Uhr.",
        ],
        bullets: focusPlanningFixtures.pomodoro,
      },
      {
        heading: "Sehen, welche Aufgabe noch niemand übernimmt",
        paragraphs: [
          "Wählen Sie in der Checkliste „Rohtext“ und fügen Sie die zwei Zeilen unten ein. Sie stehen absichtlich nicht in Datumsreihenfolge: A vom 11. Januar muss vor B vom 12. Januar erscheinen.",
          "Ändern Sie B zu B|2027-01-12| und prüfen Sie erneut. Nun sollte eine statt keiner Aufgabe ohne Zuordnung sein. Ein eingetragenes Datum weist die Aufgabe niemandem zu und verschickt keine Einladung.",
        ],
        bullets: focusPlanningFixtures.checklist,
      },
      {
        heading: "Warum eine halbe Stunde mehr als 45 kostet",
        paragraphs: [
          "Wählen Sie im Meetingkosten-Rechner „Rohtext“. Ersetzen Sie gegebenenfalls das geladene Beispiel vollständig durch die vier Zeilen unten. Nur A und B sollen übrig bleiben. Beide investieren je 30 Minuten ins Meeting und 10 Minuten in die Vorbereitung. 40/60 × (60 + 30) ergibt 60 Einheiten.",
          "Wer nur das Gespräch zählt, erhält 45 und lässt 15 Einheiten Vorbereitung weg. Verwenden Sie für alle Sätze dieselbe Währung. Das Ergebnis schätzt den Personalaufwand, nicht sämtliche Kosten des Meetings.",
        ],
        bullets: focusPlanningFixtures.meeting,
      },
      {
        heading: "Den Plan prüfen, bevor er im Kalender landet",
        paragraphs: [
          "Fassen Sie 09:55 und 12:05 Uhr nicht zu einem Zeitplan zusammen. Sie gehören zu zwei verschiedenen Beispielen. Prüfen Sie außerdem, ob die Beteiligten Zeit haben und keine Termine kollidieren.",
          "Wenn Sie das Meeting mit einem schriftlichen Update vergleichen, zählen Sie auch die Zeit fürs Schreiben und Lesen. Verwenden Sie für beide Varianten dieselben Personen und Stundensätze.",
        ],
      },
    ],
  },
  zh: {
    excerpt: "两项任务在 09:55 完成。再算一算六轮专注何时结束，以及 30 分钟会议加上会前准备要花多少。",
    description: "两项任务在 09:55 结束；另一份六轮专注计划在 12:05 结束。双人会议加上准备时间后，人工成本为 60 个货币单位。",
    readTime: "约 4 分钟",
    sections: [
      {
        heading: "先明确要完成什么",
        paragraphs: [
          "假设你要发布一篇指南。任务 A 是审阅文稿，任务 B 是保存修改，每项需要 25 分钟。再留 5 分钟用于切换任务。",
          "这是一个简短的晨间安排。下面的六轮专注计划也从 09:00 开始，但它是另一套方案，不是接着做。",
        ],
      },
      {
        heading: "两项任务在 09:55 结束，不是 09:50",
        paragraphs: [
          "在时间块规划器的“待处理数据”中粘贴下方三行，在“对照内容或规则”中填写 break=5。A 从 09:00 到 09:25，B 从 09:30 到 09:55。中间有 5 分钟用于切换。",
          "工具按输入顺序排任务，不会根据优先级自动调整。要先做 B，就把它所在的行移到 A 前面。核对结束时间时，只计算两项任务之间的 5 分钟间隔。任务 B 在 09:55 结束。",
        ],
        bullets: focusPlanningFixtures.blocks.input,
      },
      {
        heading: "六轮专注：工作 150 分钟，休息 35 分钟",
        paragraphs: [
          "在番茄钟规划器中选择“原始文本”，粘贴下方六行。安排从 09:00 开始，共六轮，每轮专注 25 分钟。短休息 5 分钟，每满四轮长休息 15 分钟。",
          "第 1、2、3、5 轮后是短休息，第 4 轮后是长休息，第 6 轮结束后不再休息。150 + 35 = 185 分钟，所以结束时间是 12:05。",
        ],
        bullets: focusPlanningFixtures.pomodoro,
      },
      {
        heading: "找出还没有负责人的任务",
        paragraphs: [
          "在活动清单工具中选择“原始文本”，粘贴下方两行，每项任务占一行。日期故意没有按顺序写：1 月 11 日的 A 应排在 1 月 12 日的 B 前面。",
          "将 B 改为 B|2027-01-12| 并再次运行。未分配任务数应从 0 变成 1。填日期不会自动指定负责人，也不会发出日历邀请。",
        ],
        bullets: focusPlanningFixtures.checklist,
      },
      {
        heading: "为什么半小时会议的成本不止 45",
        paragraphs: [
          "在会议成本工具中选择“原始文本”。若已加载示例，用下方四行全部替换，参与者只留 A 和 B。两人各开会 30 分钟、准备 10 分钟。按 40/60 × (60 + 30) 计算，成本为 60 个货币单位。",
          "只计算参会时间会得到 45，漏掉 15 个单位的准备成本。所有时薪要用同一种货币。本结果估算的是人力成本，而非会议的全部开支。",
        ],
        bullets: focusPlanningFixtures.meeting,
      },
      {
        heading: "写进日历之前再比对一次",
        paragraphs: [
          "不要把 09:55 和 12:05 拼进同一份日程；它们来自两次不同的试算。选定安排后，还要核对真实的空闲时间以及是否有日程冲突。",
          "若考虑用书面更新代替会议，也要计入撰写和阅读时间。对两种方案使用相同的参与人和时薪，才方便比较。",
        ],
      },
    ],
  },
};
