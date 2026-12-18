import type { LocalizedGuide } from "./localized-guides";

export const developerGuides: LocalizedGuide[] = [
  {
    slug: "json-jwt-api-hata-ayiklama-rehberi",
    date: "2026-07-14",
    updated: "2026-12-18",
    relatedTools: [
      "json-bicimlendirici",
      "jwt-decoder",
      "base64-kodlayici",
      "unix-zaman-damgasi-donusturucu"
    ],
    sources: [
      {
        title: {
          de: "IETF · JWT-Felder (Englisch)",
          zh: "IETF · JWT 声明（英文）"
        },
        url: "https://www.rfc-editor.org/rfc/rfc7519"
      }
    ],
    copy: {
      de: {
        title: "API-Fehler zwischen JSON, JWT und Server eingrenzen",
        category: "API-Diagnose",
        readTime: "3 Min.",
        excerpt: "Ein lesbares Token erklärt noch nicht, warum eine Anfrage mit HTTP 401 endet.",
        description: "Untersuchen Sie mit Testdaten zuerst die Syntax und danach Zeitfelder und Empfänger. Die Signaturprüfung bleibt beim zuständigen Dienst.",
        sourceNote: "RFC 7519 definiert unter anderem Empfänger und Ablaufzeit. Die konkrete Ablehnungsursache ergibt sich aus den Prüfprotokollen des Dienstes.",
        sections: [
          {
            heading: "Die fehlerhafte Schicht finden",
            paragraphs: [
              "Notieren Sie Statuscode und eine unkritische Fehlerkennung. Bei einer Meldung zur Syntax testen Sie den gekürzten Anfragetext separat im JSON-Formatierer.",
              "Ein Komma vor der letzten geschweiften Klammer ist in JSON ungültig. Ein korrektes Objekt kann dennoch an der Anmeldung scheitern."
            ]
          },
          {
            heading: "Zeitangaben vergleichen",
            paragraphs: [
              "Nutzen Sie ausschließlich ein künstliches JWT. Der Wert exp = 1704067200 bezeichnet den 1. Januar 2024 um 00:00 UTC in Sekunden.",
              "Vergleichen Sie den Zeitpunkt mit der Serverzeit des Versuchs. Werden Sekunden als Millisekunden gelesen, landet das Beispiel im Januar 1970."
            ]
          },
          {
            heading: "Vertrauen gesondert prüfen",
            paragraphs: [
              "Gleichen Sie aud und iss mit der vorgesehenen Umgebung ab. Ein für den Testdienst ausgestelltes Token kann im Produktivdienst unbrauchbar sein.",
              "Eine Dekodierung zeigt Behauptungen. Lassen Sie Signatur und zulässige Werte vom Dienst prüfen und teilen Sie im Fehlerbericht nur das Ergebnis."
            ]
          }
        ]
      },
      zh: {
        title: "区分 JSON、JWT 和服务端错误",
        category: "API 诊断",
        readTime: "3 分钟",
        excerpt: "能读出令牌内容，仍然无法解释请求为何返回 HTTP 401。",
        description: "使用测试数据先排查语法，再核对时间字段和接收方，签名仍由相应服务验证。",
        sourceNote: "RFC 7519 定义接收方和过期时间等字段。具体拒绝原因仍需结合服务端验证记录。",
        sections: [
          {
            heading: "先定位出错环节",
            paragraphs: [
              "记录状态码和不含敏感信息的错误标识。遇到语法提示时，单独用 JSON 格式化工具检查精简后的请求体。",
              "JSON 最后一个字段后不能多写逗号。即使对象语法正确，身份验证也可能失败。"
            ]
          },
          {
            heading: "对齐时间单位",
            paragraphs: [
              "只使用模拟 JWT。exp = 1704067200 以秒计，表示 UTC 时间 2024 年 1 月 1 日零点。",
              "用请求发生时的服务器时间作比较。若把秒当成毫秒，示例日期就会落到 1970 年 1 月。"
            ]
          },
          {
            heading: "单独确认可信性",
            paragraphs: [
              "对照目标环境检查 aud 和 iss。签发给测试服务的令牌在正式服务上可能无法使用。",
              "解码只能显示声明。签名和允许的字段值由服务端验证，故障报告只记录验证结论。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "markdown-diff-editor-icerik-is-akisi",
    date: "2026-07-14",
    updated: "2026-12-18",
    relatedTools: [
      "markdown-onizleyici",
      "metin-farki-diff",
      "metin-temizleyici",
      "okunabilirlik-analizi"
    ],
    sources: [
      {
        title: {
          de: "CommonMark · Markdown-Syntax (Englisch)",
          zh: "CommonMark · Markdown 语法（英文）"
        },
        url: "https://spec.commonmark.org/0.31.2/"
      }
    ],
    copy: {
      de: {
        title: "Markdown vor der Freigabe mit einem Diff prüfen",
        category: "Redaktion",
        readTime: "3 Min.",
        excerpt: "Ein Link kann im Artikel gleich aussehen und trotzdem an ein anderes Ziel führen.",
        description: "Vergleichen Sie Quelltext und Vorschau in zwei Durchgängen, damit geänderte Links, Listen und Zitate bei der Abnahme auffallen.",
        sourceNote: "CommonMark beschreibt Listen und Links. Erweiterungen des jeweiligen Redaktionssystems können anders dargestellt werden.",
        sections: [
          {
            heading: "Eine Ausgangsfassung sichern",
            paragraphs: [
              "Kopieren Sie den freigegebenen Text unverändert auf die linke Seite des Vergleichs. Rechts steht der Entwurf mit den redaktionellen Änderungen.",
              "Verschieben Sie eine allgemeine Bereinigung der Leerzeichen auf später. Sonst verdecken viele kleine Unterschiede die eigentliche Änderung."
            ]
          },
          {
            heading: "Die unsichtbare Änderung suchen",
            paragraphs: [
              "Ersetzen Sie in [Plan](/plan) nur das Ziel durch /archiv. In beiden Vorschauen steht „Plan“. Im Diff muss der neue Pfad auftauchen.",
              "Prüfen Sie auch den Pfad relativ zur späteren Artikelseite. Eine Vorschau unter einer anderen Adresse kann relative Links anders auflösen."
            ]
          },
          {
            heading: "Den Lesefluss kontrollieren",
            paragraphs: [
              "Schauen Sie auf Einrückungen unter Listenpunkten und auf das Ende jedes Zitats. Ein fehlendes Leerzeichen kann die Zuordnung eines Absatzes ändern.",
              "Öffnen Sie abschließend die Vorschau des Zielsystems. Notieren Sie geänderte Ziele separat, damit die Freigabe auch den Linkwechsel umfasst."
            ]
          }
        ]
      },
      zh: {
        title: "用差异对比复核 Markdown 发布稿",
        category: "编辑流程",
        readTime: "3 分钟",
        excerpt: "文章中的链接看起来相同，实际目标却可能已经改变。",
        description: "分两轮查看源码和预览，发现链接、列表和引用中容易漏看的改动。",
        sourceNote: "CommonMark 规定列表与链接的语法。编辑系统的扩展功能可能有不同的渲染效果。",
        sections: [
          {
            heading: "保留原稿",
            paragraphs: [
              "把已批准的原稿原样放在对比工具左侧，编辑后的草稿放在右侧。",
              "大范围清理空格留到后面，否则细碎的差异会淹没真正重要的修改。"
            ]
          },
          {
            heading: "找出看不见的变化",
            paragraphs: [
              "将 [计划](/plan) 的目标改成 /archiv。预览中仍显示“计划”，差异视图则应该标出新路径。",
              "还要以正式文章地址为基准检查路径。预览页地址不同，相对链接的解析结果也可能不同。"
            ]
          },
          {
            heading: "按阅读顺序复核",
            paragraphs: [
              "检查列表项下方的缩进和每段引用的结束位置。一个空格就可能改变段落归属。",
              "最后用目标发布系统预览。单独列出更改过的目标地址，让审核人明确确认这些变化。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "parola-entropisi-kirilma-suresi",
    date: "2026-07-14",
    updated: "2026-12-18",
    relatedTools: [
      "sifre-gucu-testi",
      "guclu-parola-uretici",
      "sha256-ozet-uretici"
    ],
    sources: [
      {
        title: {
          de: "NIST · Authentifizierung (Englisch)",
          zh: "NIST · 身份验证（英文）"
        },
        url: "https://pages.nist.gov/800-63-4/sp800-63b.html"
      }
    ],
    copy: {
      de: {
        title: "Passwortentropie und Zeitangaben richtig lesen",
        category: "Kontosicherheit",
        readTime: "3 Min.",
        excerpt: "Zwei gleich lange Passwörter können sehr unterschiedlich vorhersehbar sein.",
        description: "Rechnen Sie den Einfluss einer zufälligen Auswahl nach und unterscheiden Sie Modellannahmen von den Schutzmaßnahmen eines Kontos.",
        sourceNote: "NIST erläutert Anforderungen an die Anmeldung. Die 96 Bit sind eine Rechnung für das beschriebene Zufallsmodell.",
        sections: [
          {
            heading: "Den Zufall beschreiben",
            paragraphs: [
              "Bei 16 unabhängigen, gleichverteilten Zeichen aus 64 Möglichkeiten ergeben sich 16 × 6 = 96 Bit. Jede Auswahl trägt sechs Bit bei, weil 64 gleich zwei hoch sechs ist.",
              "Eine selbst gewählte Liedzeile erfüllt diese Annahme nicht. Auch angehängte Jahreszahlen machen aus einem bekannten Muster keine Zufallsfolge."
            ]
          },
          {
            heading: "Die Zeitschätzung einordnen",
            paragraphs: [
              "Ein Rechner braucht eine angenommene Prüfrate. Bei zehnfacher Rate sinkt seine Zeitangabe für denselben Suchraum auf ein Zehntel.",
              "Online wirken Anmeldegrenzen. Beim Schutz gespeicherter Kennwörter spielen das verwendete Speicherverfahren und dessen Kosten eine andere Rolle."
            ]
          },
          {
            heading: "Die praktische Entscheidung treffen",
            paragraphs: [
              "Testen Sie nur erfundene Beispiele. Erzeugen und speichern Sie für jedes Konto ein eigenes langes Kennwort in einem vertrauenswürdigen Passwortmanager.",
              "Ein wiederverwendetes Passwort bleibt bei einem Datenleck gefährdet, selbst wenn die Anzeige grün ist. Aktivieren Sie einen zusätzlichen Faktor, sofern verfügbar."
            ]
          }
        ]
      },
      zh: {
        title: "怎样解读密码熵和破解时间估计",
        category: "账户安全",
        readTime: "3 分钟",
        excerpt: "两个长度相同的密码，可预测程度可能相差很大。",
        description: "根据随机选择过程计算熵，区分时间估计所用的假设与账户实际采用的保护措施。",
        sourceNote: "NIST 介绍身份验证要求。96 比特仅是上述随机模型的计算结果。",
        sections: [
          {
            heading: "先看随机性",
            paragraphs: [
              "从 64 种字符中独立、等概率抽取 16 次，得到 16 × 6 = 96 比特。因为 64 是 2 的六次方，每次贡献六比特。",
              "自己选的一句歌词不符合这个假设。末尾追加年份也不会让常见模式变成随机序列。"
            ]
          },
          {
            heading: "理解时间估计",
            paragraphs: [
              "计算器需要假定每秒能尝试多少次。搜索空间相同时，假设速率提高十倍，预计时间就缩短到十分之一。",
              "在线登录会受到尝试次数限制。保存的密码能否抵御离线猜测，则与存储算法及计算成本有关。"
            ]
          },
          {
            heading: "把结果用于账户保护",
            paragraphs: [
              "仅用虚构示例测试。通过可信的密码管理器为每个账户生成和保存独立的长密码。",
              "密码一旦复用，即使强度显示为绿色，其他网站泄露后也会有风险。可用时启用额外的验证因素。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "cron-unix-zamanlama-hata-ayiklama",
    date: "2026-07-14",
    updated: "2026-12-18",
    relatedTools: [
      "cron-ifadesi-aciklayici",
      "unix-zaman-damgasi-donusturucu",
      "regex-test-araci"
    ],
    sources: [
      {
        title: {
          de: "Linux · crontab(5) (Englisch)",
          zh: "Linux · crontab(5)（英文）"
        },
        url: "https://man7.org/linux/man-pages/man5/crontab.5.html"
      }
    ],
    copy: {
      de: {
        title: "Cron und Unix-Zeit bei der Zeitumstellung prüfen",
        category: "Zeitplanung",
        readTime: "3 Min.",
        excerpt: "Ein Bericht soll täglich um halb drei eintreffen. Im März fehlt diese Uhrzeit an manchen Orten.",
        description: "Vergleichen Sie Kalenderregel, Zeitzone und tatsächliche Ausführung für einen Berliner Bericht an beiden Zeitumstellungen.",
        sourceNote: "Die Handbuchseite erklärt die Cron-Felder und ein konkretes Verhalten bei Zeitwechseln. Prüfen Sie die Variante Ihres Dienstes gesondert.",
        sections: [
          {
            heading: "Die Regel übersetzen",
            paragraphs: [
              "In der üblichen Syntax mit fünf Feldern bedeutet 30 2 * * * täglich um 02:30 Uhr. Die Zeitzone steht in dieser Zeichenfolge nicht.",
              "Notieren Sie, ob der Dienst UTC oder Europe/Berlin verwendet. Prüfen Sie auch, ob er ein zusätzliches Sekundenfeld verlangt."
            ]
          },
          {
            heading: "Die beiden Grenztage prüfen",
            paragraphs: [
              "Am 29. März 2026 springt die Berliner Uhr von 02:00 auf 03:00 Uhr. Am 25. Oktober kommt 02:30 zweimal vor.",
              "Die beiden Herbsttermine entsprechen 00:30 und 01:30 UTC. Vergleichen Sie deren Unix-Werte in Sekunden. Der Abstand muss 3.600 betragen."
            ]
          },
          {
            heading: "Eine Ausfallregel vereinbaren",
            paragraphs: [
              "Klären Sie, ob ein ausgefallener Bericht nachgeholt werden soll. Manche Planer überspringen Termine, andere holen sie nach.",
              "Für genau einen Tagesbericht kann das lokale Berichtsdatum als eindeutiger Schlüssel dienen. Prüfen Sie den Versandverlauf für beide Testtage."
            ]
          }
        ]
      },
      zh: {
        title: "夏令时切换时怎样核对 Cron 和 Unix 时间",
        category: "时间调度",
        readTime: "3 分钟",
        excerpt: "报表要在每天凌晨两点半送达，但某些地区三月会有一天没有这个时刻。",
        description: "以柏林日报为例，在两次时钟切换时分别核对日历规则、时区和实际执行记录。",
        sourceNote: "手册解释 Cron 字段和一种时钟切换行为。实际使用的调度器仍需单独核实。",
        sections: [
          {
            heading: "先读懂规则",
            paragraphs: [
              "在常用的五字段格式中，30 2 * * * 表示每天 02:30。这串字符没有指定时区。",
              "记录服务使用 UTC 还是 Europe/Berlin，同时确认是否额外要求秒字段。"
            ]
          },
          {
            heading: "检查两个特殊日期",
            paragraphs: [
              "2026 年 3 月 29 日，柏林时钟从 02:00 跳至 03:00。10 月 25 日当天，02:30 则会出现两次。",
              "秋季这两个时刻分别对应 UTC 的 00:30 和 01:30。将它们换算为 Unix 秒数，差值应为 3600。"
            ]
          },
          {
            heading: "约定漏跑和重复时的处理",
            paragraphs: [
              "先约定错过的报表是否需要补发。不同调度器可能跳过任务，也可能补跑。",
              "每天只发一份时，可以把报表对应的本地日期作为唯一键。分别核对两个测试日的发送记录。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "csv-kvkk-maskeleme-json-pipeline",
    date: "2026-07-15",
    updated: "2026-12-18",
    relatedTools: [
      "arac-zinciri-pipeline",
      "kvkk-veri-maskeleyici",
      "json-csv-donusturucu"
    ],
    sources: [
      {
        title: {
          de: "IETF · CSV-Felder (Englisch)",
          zh: "IETF · CSV 字段（英文）"
        },
        url: "https://www.rfc-editor.org/rfc/rfc4180"
      }
    ],
    copy: {
      de: {
        title: "CSV vor dem JSON-Export gezielt maskieren",
        category: "Datenschutz",
        readTime: "3 Min.",
        excerpt: "Eine einzelne Notiz kann die E-Mail-Adresse enthalten, die Sie in der Kontaktspalte gerade entfernt haben.",
        description: "Prüfen Sie Feldgrenzen, Freitext und Datentypen an einer kleinen CSV, bevor Sie eine bereinigte JSON-Datei weitergeben.",
        sourceNote: "RFC 4180 beschreibt Anführungszeichen und Zeilenumbrüche. Die Entscheidung über erforderliche Daten richtet sich nach dem Verwendungszweck.",
        sections: [
          {
            heading: "Zuerst die Spalten bestimmen",
            paragraphs: [
              "Üben Sie mit den Spalten ID, Kontakt und Notiz. Schreiben Sie in die Notiz „Rückruf, vormittags“ und setzen Sie das gesamte Feld in doppelte Anführungszeichen.",
              "Bei einem Komma als Trennzeichen müssen drei Felder entstehen. Erscheint ein viertes, korrigieren Sie den Import, bevor Sie Spalten entfernen."
            ]
          },
          {
            heading: "Die Weitergabe begrenzen",
            paragraphs: [
              "Für eine Zählung der Rückrufe genügt oft eine Kategorie. Entfernen Sie die Kontaktspalte und ersetzen Sie den Freitext durch „Vormittag“.",
              "Prüfen Sie einen zweiten Testfall mit einer Adresse in der Notiz. Ein Treffer nach der Maskierung ist Anlass, die Weitergabe anzuhalten."
            ]
          },
          {
            heading: "Die JSON-Kopie abgleichen",
            paragraphs: [
              "Zählen Sie Objekte statt Textzeilen. Zwei Datensätze mit einem Zeilenumbruch im Notizfeld müssen weiterhin zwei Objekte ergeben.",
              "Kontrollieren Sie die Schlüssel und eine ID mit führender Null, falls sie benötigt wird. Löschen Sie entbehrliche Zwischenstände nach Ihrer Aufbewahrungsregel."
            ]
          }
        ]
      },
      zh: {
        title: "导出 JSON 之前怎样为 CSV 脱敏",
        category: "隐私保护",
        readTime: "3 分钟",
        excerpt: "联系人栏的邮箱删掉了，备注里可能还留着一份。",
        description: "用小型 CSV 检查字段边界、自由文本和数据类型，再交付清理后的 JSON 文件。",
        sourceNote: "RFC 4180 说明引号和换行的处理。哪些数据需要保留，取决于使用目的。",
        sections: [
          {
            heading: "先确定字段",
            paragraphs: [
              "准备编号、联系方式和备注三列。备注填入“回电,上午”，用英文双引号包住整个字段。",
              "以英文逗号分隔时，结果应有三个字段。如果出现第四个字段，先纠正解析方式，再做删减。"
            ]
          },
          {
            heading: "缩小交付范围",
            paragraphs: [
              "若只统计回电时段，通常只需类别。删除联系方式列，把备注归纳为“上午”。",
              "再准备一行，把邮箱写在备注中。如果脱敏后仍能搜到邮箱，就暂停交付。"
            ]
          },
          {
            heading: "对照 JSON 副本",
            paragraphs: [
              "数对象，别数文本行。两条记录即使有一处备注包含换行，仍应生成两个对象。",
              "检查输出键名。若仍需编号，抽查带前导零的值。按保留规则清理多余的中间文件。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "json-yapisal-diff-api-surumleme",
    date: "2026-07-15",
    updated: "2026-12-18",
    relatedTools: [
      "json-diff-karsilastirma",
      "json-bicimlendirici",
      "metin-farki-diff"
    ],
    sources: [
      {
        title: {
          de: "IETF · Objekte und Arrays (Englisch)",
          zh: "IETF · 对象与数组（英文）"
        },
        url: "https://www.rfc-editor.org/rfc/rfc8259"
      }
    ],
    copy: {
      de: {
        title: "API-Änderungen mit einem strukturellen JSON-Vergleich bewerten",
        category: "Schnittstellen",
        readTime: "3 Min.",
        excerpt: "Aus 12 wird „12“. Im Bildschirmfoto fällt das kaum auf, in einer Summe schon.",
        description: "Unterscheiden Sie Typwechsel, fehlende Schlüssel und geänderte Reihenfolgen in zwei Versionen einer API-Antwort.",
        sourceNote: "RFC 8259 erklärt die Datenstruktur. Ob eine Änderung kompatibel ist, hängt zusätzlich vom Vertrag der Anwendung ab.",
        sections: [
          {
            heading: "Einen stabilen Fall wählen",
            paragraphs: [
              "Rufen Sie beide Versionen mit derselben Testbestellung ab. Notieren Sie wechselnde Zeitstempel getrennt, damit sie die fachliche Änderung nicht verdecken.",
              "Vergleichen Sie {\"qty\":12} mit {\"qty\":\"12\"}. Prüfen Sie neben dem angezeigten Wert den Datentyp am Pfad qty."
            ]
          },
          {
            heading: "Fehlen und Leerwert trennen",
            paragraphs: [
              "Ein fehlender Rabatt kann den Standardwert auslösen. Ein ausdrücklich gesetztes null kann je nach Vertrag einen bestehenden Rabatt löschen.",
              "Testen Sie beide Fälle mit demselben Verbraucher. Halten Sie fest, welchen Gesamtbetrag er jeweils zeigt."
            ]
          },
          {
            heading: "Die Reihenfolge einordnen",
            paragraphs: [
              "Die Reihenfolge von Objektschlüsseln ist in JSON unerheblich. In einem Array können vertauschte Einträge dagegen die Rangliste verändern.",
              "Geben Sie für jeden relevanten Unterschied Pfad, alten und neuen Typ sowie die betroffene Ansicht an. Daraus entsteht ein gezielter Regressionstest."
            ]
          }
        ]
      },
      zh: {
        title: "用 JSON 结构对比评估接口变更",
        category: "接口设计",
        readTime: "3 分钟",
        excerpt: "12 变成了字符串“12”。截图里几乎看不出区别，求和时却可能出错。",
        description: "对比两版 API 响应，区分类型变化、字段缺失和顺序变化对调用方的影响。",
        sourceNote: "RFC 8259 解释数据结构。变更是否兼容，还要看应用的接口约定。",
        sections: [
          {
            heading: "选择稳定样本",
            paragraphs: [
              "两版接口使用同一张测试订单。单独记录每次都变化的时间戳，避免淹没业务差异。",
              "比较 {\"qty\":12} 与 {\"qty\":\"12\"}。除显示值外，还要检查 qty 路径下的数据类型。"
            ]
          },
          {
            heading: "区分缺失与空值",
            paragraphs: [
              "没有折扣字段时，程序可能采用默认值。根据接口约定，明确传入 null 则可能清除已有折扣。",
              "让同一个调用方处理这两种情况，记录最终显示的总金额。"
            ]
          },
          {
            heading: "判断顺序的意义",
            paragraphs: [
              "JSON 对象的键没有固定顺序。数组中两项交换位置却可能改变排名。",
              "为每处重要变化记录路径、新旧类型和受影响界面，据此编写回归测试。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "curl-komutunu-guvenli-koda-donusturme",
    date: "2026-07-15",
    updated: "2026-12-18",
    relatedTools: [
      "curl-kod-donusturucu",
      "url-kodlayici",
      "jwt-decoder"
    ],
    sources: [
      {
        title: {
          de: "curl · Optionen (Englisch)",
          zh: "curl · 选项说明（英文）"
        },
        url: "https://curl.se/docs/manpage.html"
      }
    ],
    copy: {
      de: {
        title: "Eine cURL-Anfrage ohne Zugangsdaten in Code übertragen",
        category: "Entwicklung",
        readTime: "3 Min.",
        excerpt: "Ein aus dem Browser kopierter Befehl kann die aktuelle Sitzung enthalten.",
        description: "Bauen Sie eine harmlose Testanfrage nach und vergleichen Sie Methode, Kodierung und Datenkörper des erzeugten Codes.",
        sourceNote: "Das curl-Handbuch beschreibt die Wirkung einzelner Optionen. Der Zielcode braucht eine eigene Prüfung für die verwendete Bibliothek.",
        sections: [
          {
            heading: "Eine kleine Vorlage bauen",
            paragraphs: [
              "Übernehmen Sie aus der Dokumentation nur die benötigte Methode und die Feldnamen. Nutzen Sie example.org als Platzhalter und erfundene Werte.",
              "Lassen Sie Cookies, Autorisierungsheader und signierte URL-Parameter schon vor dem Einfügen weg. Führen Sie kopierte Befehle nicht ungeprüft aus."
            ]
          },
          {
            heading: "Die Umsetzung lesen",
            paragraphs: [
              "Kontrollieren Sie bei einem JSON-POST, ob die Methode erhalten bleibt und der Inhalt genau einmal serialisiert wird. Ein zusätzliches Paar Anführungszeichen kann aus dem Objekt Text machen.",
              "Beim Suchbegriff „A+B“ muss das Plus als Zeichen ankommen. In Formulardaten steht dafür %2B, während ein einfaches Plus oft ein Leerzeichen bedeutet."
            ]
          },
          {
            heading: "Den Test isolieren",
            paragraphs: [
              "Vergleichen Sie die empfangenen Felder an einem eigenen lokalen Testdienst. Prüfen Sie auch, wie der Code auf Zeitüberschreitung und leere Antworten reagiert.",
              "Binden Sie erforderliche Geheimnisse erst in der vorgesehenen sicheren Laufzeitumgebung ein. Prüfen Sie vor der Freigabe auch die Protokollausgaben."
            ]
          }
        ]
      },
      zh: {
        title: "把 cURL 请求转换为不含凭据的应用代码",
        category: "应用开发",
        readTime: "3 分钟",
        excerpt: "从浏览器复制的命令可能包含当前登录会话。",
        description: "重建一条无敏感信息的测试请求，对比生成代码中的方法、编码和请求体。",
        sourceNote: "curl 手册解释各参数的行为。转换后的代码仍需根据目标程序库进行验证。",
        sections: [
          {
            heading: "构造最小示例",
            paragraphs: [
              "只从文档提取必要的请求方法和字段名。用 example.org 代替真实主机，参数使用虚构值。",
              "粘贴前去掉 Cookie、授权头和带签名的网址参数。不要直接执行未经检查的命令。"
            ]
          },
          {
            heading: "阅读转换结果",
            paragraphs: [
              "检查 JSON POST 的方法是否保留，请求体是否只序列化一次。多包一层引号可能把对象变成字符串。",
              "搜索词“A+B”中的加号应原样到达。表单编码里用 %2B 表示加号，直接写加号常会被解析成空格。"
            ]
          },
          {
            heading: "隔离验证",
            paragraphs: [
              "在自己的本地测试服务中核对收到的字段。同时检查超时和空响应时的处理。",
              "仅在指定的安全运行环境中接入必要密钥。提交前还要检查日志输出。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "meta-etiket-favicon-open-graph-seo",
    date: "2026-07-15",
    updated: "2026-12-18",
    relatedTools: [
      "meta-etiket-favicon-uretici",
      "renk-donusturucu",
      "qr-kod-olusturucu"
    ],
    sources: [
      {
        title: {
          de: "Open Graph · Metadaten (Englisch)",
          zh: "Open Graph · 元数据（英文）"
        },
        url: "https://ogp.me/"
      }
    ],
    copy: {
      de: {
        title: "Seitentitel, Favicon und geteilte Vorschau abstimmen",
        category: "Suchmaschinen",
        readTime: "3 Min.",
        excerpt: "Ein Browser-Tab, ein Suchtreffer und eine geteilte Karte zeigen unterschiedliche Ausschnitte derselben Seite.",
        description: "Planen Sie die Metadaten für einen Veranstaltungskalender und prüfen Sie die Bilder in kleiner und großer Darstellung.",
        sourceNote: "Das Open-Graph-Protokoll definiert die Felder der geteilten Karte. Browser und Suchdienste entscheiden separat über die Darstellung.",
        sections: [
          {
            heading: "Den Inhalt zuerst benennen",
            paragraphs: [
              "Für einen Kalender ist „Lesungen im Mai 2027“ hilfreicher als „Willkommen“. Ergänzen Sie Ort und Veranstalter nur, wenn sie auf der Seite tatsächlich stehen.",
              "Formulieren Sie eine kurze Beschreibung mit dem nächsten Schritt, etwa der Auswahl eines Termins. Suchdienste können je nach Anfrage einen anderen Ausschnitt wählen."
            ]
          },
          {
            heading: "Zwei Bildgrößen prüfen",
            paragraphs: [
              "Betrachten Sie das Favicon bei 16 und 32 Pixeln auf hellem und dunklem Hintergrund. Wenn die Buchstaben verschwimmen, vereinfachen Sie die Form.",
              "Verwenden Sie für og:image ein eigenes oder lizenziertes Motiv. Halten Sie das wichtigste Element mittig, damit ein quadratischer Beschnitt verständlich bleibt."
            ]
          },
          {
            heading: "Die öffentliche Antwort prüfen",
            paragraphs: [
              "Lesen Sie og:title, og:url und die absolute Bildadresse im ausgelieferten HTML. Öffnen Sie das Bild ohne Anmeldung und prüfen Sie den Dateityp.",
              "Ist eine geteilte Karte veraltet, vergleichen Sie zuerst die Bildadresse mit der im Seitenquelltext. Vorschau-Dienste speichern häufig ältere Fassungen."
            ]
          }
        ]
      },
      zh: {
        title: "让网页标题、站点图标和分享预览相互匹配",
        category: "搜索优化",
        readTime: "3 分钟",
        excerpt: "浏览器标签、搜索结果和分享卡片展示的是同一页面的不同部分。",
        description: "以活动日历为例安排元数据，在小图标与大图预览中分别检查图片和文字。",
        sourceNote: "Open Graph 协议定义分享卡片字段。浏览器和搜索服务各自决定实际显示方式。",
        sections: [
          {
            heading: "先写清页面内容",
            paragraphs: [
              "日历页面用“2027 年 5 月读书会”比“欢迎访问”更有用。地点和主办方必须与正文一致。",
              "简介写清下一步，例如选择场次。搜索服务可能根据查询改用其他正文片段。"
            ]
          },
          {
            heading: "分两种尺寸检查图像",
            paragraphs: [
              "在浅色和深色背景下以 16 和 32 像素查看站点图标。如果字母模糊，就简化图形。",
              "og:image 使用自制或获得许可的图片。主体放在中央，确保裁成正方形后仍可辨认。"
            ]
          },
          {
            heading: "核对公开页面",
            paragraphs: [
              "在返回的 HTML 中检查 og:title、og:url 和图片绝对地址。退出登录后打开图片，核对文件类型。",
              "若分享卡片仍是旧图，先对照网页源码中的图片地址。预览服务可能保留旧缓存。"
            ]
          }
        ]
      }
    }
  }
];
