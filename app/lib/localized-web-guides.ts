import type { LocalizedGuide } from "./localized-guides";

export const webGuides: LocalizedGuide[] = [
  {
    slug: "nextjs-hreflang-canonical-global-seo-rehberi",
    date: "2026-07-15",
    updated: "2026-12-18",
    relatedTools: [
      "meta-etiket-favicon-uretici",
      "url-kodlayici",
      "markdown-onizleyici"
    ],
    sources: [
      {
        title: {
          de: "Google · Sprachversionen (Englisch)",
          zh: "Google · 多语言版本（英文）"
        },
        url: "https://developers.google.com/search/docs/specialty/international/localized-versions"
      }
    ],
    copy: {
      de: {
        title: "Next.js für mehrere Sprachen mit canonical und hreflang einrichten",
        category: "Internationalisierung",
        readTime: "3 Min.",
        excerpt: "Warum kann eine deutsche Anleitung trotz eigener Adresse auf die englische Seite verweisen?",
        description: "Verfolgen Sie zwei übersetzte Routen von den Next.js-Metadaten bis zur Sitemap und prüfen Sie die Rückverweise im ausgelieferten HTML.",
        sourceNote: "Google dokumentiert die wechselseitigen Sprachverweise. Das Beispiel zeigt deren Umsetzung in den Metadaten zweier App-Routen.",
        sections: [
          {
            heading: "Zwei Aufgaben unterscheiden",
            paragraphs: [
              "Der canonical-Link kennzeichnet die bevorzugte URL für gleichartige Inhalte. Mit hreflang nennen Sie passende Sprach- oder Regionalfassungen.",
              "Sind /de/plan/ und /en/plan/ vollständig übersetzt, sollte jede Fassung im Regelfall ihre eigene bevorzugte Adresse tragen."
            ]
          },
          {
            heading: "Die Zuordnung in Next.js aufbauen",
            paragraphs: [
              "Ermitteln Sie in generateMetadata den Artikel über eine gemeinsame Kennung. Setzen Sie alternates.canonical für die aktuelle Sprache und alternates.languages für alle vorhandenen Fassungen.",
              "Verwenden Sie absolute Produktionsadressen oder eine passende metadataBase. Nehmen Sie eine geplante Übersetzung erst auf, wenn ihr Inhalt abrufbar ist."
            ]
          },
          {
            heading: "Beide Richtungen testen",
            paragraphs: [
              "Öffnen Sie beide HTML-Antworten. Die deutsche Seite muss Deutsch und Englisch nennen, die englische dieselben Ziele einschließlich ihrer selbst.",
              "Vergleichen Sie abschließende Schrägstriche und Weiterleitungen mit der Sitemap. Verweist eine Route auf die Startseite, prüfen Sie die Artikelkennung vor einer erneuten Einreichung."
            ]
          }
        ]
      },
      zh: {
        title: "在 Next.js 中配置多语言页面的 canonical 和 hreflang",
        category: "国际化",
        readTime: "3 分钟",
        excerpt: "德语指南明明有独立地址，为什么仍可能指向英文页面？",
        description: "从 Next.js 元数据一路检查到站点地图，在最终 HTML 中验证两个语言版本能否相互引用。",
        sourceNote: "Google 文档说明语言版本之间的双向引用。示例展示如何在两个应用路由的元数据中实现。",
        sections: [
          {
            heading: "区分两种用途",
            paragraphs: [
              "canonical 用来声明相同或近似内容的首选网址。hreflang 用来标明对应的语言或地区版本。",
              "若 /de/plan/ 和 /en/plan/ 均已完整翻译，通常应让每个版本将自身地址声明为首选网址。"
            ]
          },
          {
            heading: "在 Next.js 中建立映射",
            paragraphs: [
              "在 generateMetadata 中通过共同标识查找文章。用 alternates.canonical 设置当前语言的网址，用 alternates.languages 列出已有版本。",
              "使用正式环境的绝对地址，或正确配置 metadataBase。等译文真正可访问后再加入映射。"
            ]
          },
          {
            heading: "双向验证",
            paragraphs: [
              "分别查看两份 HTML 响应。德语页应列出德语和英语地址，英语页也应包含相同的两个地址，包括自身。",
              "对照站点地图检查末尾斜杠与重定向。若某个地址跳到首页，重新提交前先排查文章标识。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "geo-aeo-ai-overviews-teknik-seo-rehberi",
    date: "2026-07-15",
    updated: "2026-12-18",
    relatedTools: [
      "markdown-onizleyici",
      "prompt-kalite-denetimi",
      "meta-etiket-favicon-uretici"
    ],
    sources: [
      {
        title: {
          de: "Google · KI in der Suche (Englisch)",
          zh: "Google · 搜索中的 AI 功能（英文）"
        },
        url: "https://developers.google.com/search/docs/appearance/ai-features"
      }
    ],
    copy: {
      de: {
        title: "GEO und AEO mit überprüfbaren Antworten umsetzen",
        category: "Suchmaschinen",
        readTime: "3 Min.",
        excerpt: "Eine klare Antwort hilft Lesern auch dann, wenn sie in keiner KI-Übersicht erscheint.",
        description: "Verbinden Sie eine konkrete Suchfrage mit einer nachrechenbaren Antwort und bewerten Sie Zugriffe getrennt von KI-Zitaten.",
        sourceNote: "Googles Hinweise gelten für die eigenen Suchfunktionen. Weder eine bestimmte Textform noch zusätzliches Markup garantiert eine Nennung.",
        sections: [
          {
            heading: "Die Frage direkt beantworten",
            paragraphs: [
              "AEO beschäftigt sich mit auffindbaren Antworten, GEO mit der Sichtbarkeit in generativen Systemen. Beginnen Sie mit der Entscheidung, die ein Leser treffen muss.",
              "Auf „Welches Paket ist günstiger?“ folgt etwa „Bei 3 Euro für 750 g kostet das Kilo 4 Euro. Die 1-kg-Packung für 3,80 Euro ist günstiger.“"
            ]
          },
          {
            heading: "Den Rechenweg offenlegen",
            paragraphs: [
              "Zeigen Sie die Division 3 ÷ 0,75 direkt beim Ergebnis. Nennen Sie die Preise als Beispiel und grenzen Sie Versandkosten ausdrücklich aus.",
              "Verlinken Sie bei aktuellen Preisen die konkrete Quelle mit Datum. Leser sollten die Zahlen überprüfen können, ohne einen Assistenten zu befragen."
            ]
          },
          {
            heading: "Die Wirkung getrennt messen",
            paragraphs: [
              "Prüfen Sie zuerst, ob die Seite indexierbar und der Antworttext im HTML sichtbar ist. Vergleichen Sie danach passende Suchanfragen und abgeschlossene Berechnungen über gleich lange Zeiträume.",
              "Ein einzelner Screenshot einer KI-Antwort belegt keine dauerhafte Platzierung. Halten Sie Sprache, Datum und genaue Frage fest."
            ]
          }
        ]
      },
      zh: {
        title: "怎样用可验证的答案改进 GEO 和 AEO",
        category: "搜索优化",
        readTime: "3 分钟",
        excerpt: "即使页面没有被 AI 摘要引用，清晰的答案仍能帮助读者。",
        description: "把明确的搜索问题和可复算的答案放在一起，分别评估访问情况与 AI 引用。",
        sourceNote: "Google 的说明针对自身搜索功能。特定写法或额外标记都不能保证页面获得引用。",
        sections: [
          {
            heading: "直接回答问题",
            paragraphs: [
              "AEO 关注答案能否被找到，GEO 关注内容在生成式系统中的可见性。先弄清读者究竟要做什么决定。",
              "例如回答“哪一包更划算”时，可以写“750 克售 3 欧元，折合每公斤 4 欧元。1 公斤售 3.80 欧元的包装更便宜。”"
            ]
          },
          {
            heading: "给出计算过程",
            paragraphs: [
              "在结果旁展示 3 ÷ 0.75。注明价格只是示例，计算未包含运费。",
              "引用实时价格时附上具体来源和日期。读者应能独立核对数字，无需再问助手。"
            ]
          },
          {
            heading: "分开衡量效果",
            paragraphs: [
              "先确认页面允许索引且答案在 HTML 中可见。再按相同时长对比相关查询和完成计算的次数。",
              "一张 AI 回答截图无法证明长期排名。记录当时的语言、日期和完整问题。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "json-ld-schema-nextjs-denetim-rehberi",
    date: "2026-07-15",
    updated: "2026-12-18",
    relatedTools: [
      "json-bicimlendirici",
      "json-diff-karsilastirma",
      "meta-etiket-favicon-uretici"
    ],
    sources: [
      {
        title: {
          de: "Google · Strukturierte Daten (Englisch)",
          zh: "Google · 结构化数据（英文）"
        },
        url: "https://developers.google.com/search/docs/appearance/structured-data/sd-policies"
      }
    ],
    copy: {
      de: {
        title: "JSON-LD in Next.js am sichtbaren Inhalt prüfen",
        category: "Strukturierte Daten",
        readTime: "3 Min.",
        excerpt: "Ein valides Datenobjekt kann trotzdem das falsche Werkzeug oder ein veraltetes Datum beschreiben.",
        description: "Ordnen Sie Article, BreadcrumbList und WebApplication ihren Seiten zu und vergleichen Sie URLs, Namen und Datumswerte nach dem Build.",
        sourceNote: "Google erläutert die inhaltlichen Richtlinien für strukturierte Daten. Ein gültiges Schema garantiert keine besondere Trefferanzeige.",
        sections: [
          {
            heading: "Die Hauptsache benennen",
            paragraphs: [
              "Eine Anleitung zum Umrechnen ist ein möglicher Article. Die Seite mit dem ausführbaren Rechner kann eine WebApplication beschreiben. Ein Link zum Rechner verwandelt den Artikel noch nicht in die Anwendung.",
              "Notieren Sie pro Seite die sichtbare Überschrift und die bevorzugte URL. Beide bilden die Grundlage für den Abgleich."
            ]
          },
          {
            heading: "Die Navigation nachgehen",
            paragraphs: [
              "Lesen Sie die Einträge der BreadcrumbList in aufsteigender Position. Öffnen Sie die angegebenen Zwischenziele und prüfen Sie deren Sprache.",
              "Zeigt die deutsche Seite im zweiten Schritt auf das englische Verzeichnis, prüfen Sie die Erzeugung der Links in der gemeinsamen Layout-Komponente."
            ]
          },
          {
            heading: "Die ausgelieferte Fassung vergleichen",
            paragraphs: [
              "Lesen Sie alle JSON-LD-Blöcke aus dem fertigen HTML. Prüfen Sie mit einem JSON-Formatierer die Syntax und suchen Sie nach doppelten Einträgen mit widersprüchlichen Namen.",
              "Vergleichen Sie dateModified mit dem sichtbaren Änderungsdatum. Ein neuer Build allein begründet keine redaktionelle Aktualisierung."
            ]
          }
        ]
      },
      zh: {
        title: "对照页面内容检查 Next.js 中的 JSON-LD",
        category: "结构化数据",
        readTime: "3 分钟",
        excerpt: "格式有效的对象仍可能指向错误的工具，或标记了过期的日期。",
        description: "把 Article、BreadcrumbList 和 WebApplication 对应到实际页面，在构建后检查网址、名称和日期。",
        sourceNote: "Google 介绍结构化数据的内容规范。符合语法并不保证获得特殊搜索展示。",
        sections: [
          {
            heading: "明确页面主体",
            paragraphs: [
              "换算教程可以用 Article 描述。实际提供计算器的页面可使用 WebApplication。教程里放一个链接，并不会让文章本身变成计算器。",
              "记录每页可见标题和首选网址，作为比对基准。"
            ]
          },
          {
            heading: "逐级核对导航",
            paragraphs: [
              "按位置顺序阅读 BreadcrumbList 中的条目。打开中间层级的地址，检查目标页面语言。",
              "如果德语页面第二级跳到了英语目录，检查共用布局组件生成链接的逻辑。"
            ]
          },
          {
            heading: "对比最终输出",
            paragraphs: [
              "从最终 HTML 读取所有 JSON-LD 区块。用 JSON 格式化工具检查语法，查找同一实体是否重复出现且名称不一致。",
              "将 dateModified 与可见的更新日期对照。仅重新构建网站不代表文章内容发生了变化。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "pwa-kurulum-offline-onbellek-gizlilik-rehberi",
    date: "2026-07-16",
    updated: "2026-12-18",
    relatedTools: [
      "dosya-risk-on-taramasi",
      "kod-guvenligi-on-taramasi",
      "url-guvenlik-on-kontrolu"
    ],
    sources: [
      {
        title: {
          de: "MDN · Service Worker (Englisch)",
          zh: "MDN · 服务工作线程（英文）"
        },
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API"
      }
    ],
    copy: {
      de: {
        title: "Eine installierte PWA offline und auf gespeicherte Daten prüfen",
        category: "Web-Apps",
        readTime: "3 Min.",
        excerpt: "Das Symbol auf dem Startbildschirm sagt wenig darüber aus, welche Inhalte ohne Netz verfügbar bleiben.",
        description: "Testen Sie eine öffentliche und eine persönliche Ansicht nach dem Schließen der App und prüfen Sie die Folgen einer Abmeldung.",
        sourceNote: "MDN beschreibt, wie Service Worker Anfragen abfangen können. Die tatsächliche Cache-Strategie hängt von der Anwendung ab.",
        sections: [
          {
            heading: "Installation und Offlinebetrieb trennen",
            paragraphs: [
              "Öffnen Sie die PWA in einem Testprofil und nutzen Sie die angebotene Installationsfunktion des Browsers. Die Bezeichnung hängt von Gerät und Browser ab.",
              "Besuchen Sie online eine Anleitung. Lassen Sie eine zweite Seite ungeöffnet, damit Sie später einen Vergleich haben."
            ]
          },
          {
            heading: "Einen kalten Start versuchen",
            paragraphs: [
              "Schließen Sie alle Fenster der Anwendung, trennen Sie die Verbindung und starten Sie sie über das Symbol. Prüfen Sie beide Seiten und öffnen Sie ein eingebettetes Werkzeug.",
              "Bleibt nur der Rahmen sichtbar, fehlt möglicherweise eine Datei oder eine Datenanfrage. Notieren Sie die konkrete Funktion, die ausfällt."
            ]
          },
          {
            heading: "Die Abmeldung kontrollieren",
            paragraphs: [
              "Erstellen Sie mit einem Testkonto eine harmlose Notiz. Melden Sie sich online ab und öffnen Sie dieselbe Ansicht erneut offline.",
              "Erscheint die Notiz weiterhin, prüfen Sie Cache Storage und lokale Datenbanken vor der Nutzung auf einem geteilten Gerät. Sichern Sie wichtige Entwürfe vor dem Löschen."
            ]
          }
        ]
      },
      zh: {
        title: "安装 PWA 后怎样验证离线能力和缓存隐私",
        category: "网页应用",
        readTime: "3 分钟",
        excerpt: "主屏幕出现图标，并不能说明断网后还能看到哪些内容。",
        description: "关闭应用后分别测试公开页和个人页，检查退出登录后还能看到哪些内容。",
        sourceNote: "MDN 说明服务工作线程如何拦截请求。实际缓存策略由应用决定。",
        sections: [
          {
            heading: "区分安装与离线运行",
            paragraphs: [
              "在测试配置中打开 PWA，使用浏览器提供的安装入口。入口名称因设备和浏览器而异。",
              "联网阅读一篇指南，另选一个从未打开的页面作为对照。"
            ]
          },
          {
            heading: "测试断网冷启动",
            paragraphs: [
              "关闭所有应用窗口，断开网络，再从图标启动。检查这两个页面，并打开其中关联的工具。",
              "若只显示外框，可能缺少资源文件或数据请求未能完成。记录具体失效的功能。"
            ]
          },
          {
            heading: "检查退出后的残留",
            paragraphs: [
              "用测试账号建立一条无敏感内容的笔记。联网退出，再离线打开同一页面。",
              "如果仍显示笔记，在共用设备上继续使用前应检查缓存存储和本地数据库。清理前备份重要草稿。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "tarayicida-dosya-risk-taramasi-sinirlari",
    date: "2026-07-16",
    updated: "2026-12-18",
    relatedTools: [
      "dosya-risk-on-taramasi",
      "exif-meta-veri-temizleyici",
      "sha256-ozet-uretici"
    ],
    sources: [
      {
        title: {
          de: "OWASP · Datei-Uploads (Englisch)",
          zh: "OWASP · 文件上传（英文）"
        },
        url: "https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html"
      }
    ],
    copy: {
      de: {
        title: "Was eine Dateiprüfung im Browser erkennen kann",
        category: "Dateisicherheit",
        readTime: "3 Min.",
        excerpt: "Ein Foto mit falscher Endung eignet sich für einen ungefährlichen Test der Dateierkennung.",
        description: "Vergleichen Sie Dateinamen, Anfangsbytes und Prüfsumme einer eigenen Bildkopie und lernen Sie die Grenzen der Vorprüfung kennen.",
        sourceNote: "OWASP erklärt, warum Endung, Inhaltstyp und Signatur gemeinsam betrachtet werden sollten. Eine Virenprüfung bleibt eine eigene Aufgabe.",
        sections: [
          {
            heading: "Eine harmlose Abweichung erzeugen",
            paragraphs: [
              "Kopieren Sie ein eigenes PNG und benennen Sie nur die Kopie in bild.jpg um. Zeigen Sie im Dateimanager die vollständigen Endungen an.",
              "Das Bild wurde dabei nicht konvertiert. Ein Name wie bild.png.jpg enthält zwei Endungen und verdient einen zweiten Blick, auch wenn er harmlos entstanden sein kann."
            ]
          },
          {
            heading: "Den Dateikopf einordnen",
            paragraphs: [
              "Das PNG beginnt mit den hexadezimalen Bytes 89 50 4E 47 0D 0A 1A 0A. Die sogenannten Magic Bytes bleiben beim Umbenennen unverändert.",
              "Berechnen Sie für beide Dateien SHA-256. Identische Werte passen hier zur unveränderten Kopie. Beim echten Export als JPEG erwarten Sie andere Bytes."
            ]
          },
          {
            heading: "Über das Öffnen entscheiden",
            paragraphs: [
              "Ein passender Anfang sagt nichts über den gesamten Inhalt aus. Eine Risikowarnung rechtfertigt eine Rückfrage, ein unauffälliger Befund ist keine Freigabe.",
              "Öffnen Sie unerwartete Anhänge nicht für diesen Versuch. Bestätigen Sie den Versand über einen bekannten Kontakt und nutzen Sie das vorgesehene Prüfverfahren Ihrer Organisation."
            ]
          }
        ]
      },
      zh: {
        title: "浏览器文件预检能发现什么",
        category: "文件安全",
        readTime: "3 分钟",
        excerpt: "用一张改错扩展名的照片，就能安全地测试文件类型识别。",
        description: "用自己的图片副本对比文件名、文件头和摘要值，了解预检结果的适用范围。",
        sourceNote: "OWASP 说明为何要结合扩展名、内容类型和文件签名判断。病毒检测仍需单独进行。",
        sections: [
          {
            heading: "制造无害的差异",
            paragraphs: [
              "复制自己的 PNG 图片，只把副本改名为 bild.jpg。在文件管理器中显示完整扩展名。",
              "改名没有转换图片格式。bild.png.jpg 这样的双扩展名值得多看一眼，即使它也可能是无意造成的。"
            ]
          },
          {
            heading: "解读文件头",
            paragraphs: [
              "PNG 开头的十六进制字节是 89 50 4E 47 0D 0A 1A 0A。改名不会改变这些称为魔数的特征字节。",
              "分别计算两个文件的 SHA-256。摘要一致符合仅改名的情况。如果真正导出为 JPEG，文件内容应该改变。"
            ]
          },
          {
            heading: "决定是否打开",
            paragraphs: [
              "文件开头符合预期无法说明其余内容。出现警告时应进一步确认，没有警告也不代表可以放心打开。",
              "不要拿意外收到的附件做实验。通过已知联系方式核实发送情况，并按所在机构的流程检查。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "kod-guvenligi-on-tarama-sast-kod-inceleme",
    date: "2026-07-16",
    updated: "2026-12-18",
    relatedTools: [
      "kod-guvenligi-on-taramasi",
      "regex-test-araci",
      "curl-kod-donusturucu"
    ],
    sources: [
      {
        title: {
          de: "OWASP · Codeprüfung (Englisch)",
          zh: "OWASP · 代码审查（英文）"
        },
        url: "https://owasp.org/www-project-code-review-guide/"
      }
    ],
    copy: {
      de: {
        title: "Vorprüfung, SAST und manuelle Codeprüfung verbinden",
        category: "Codeprüfung",
        readTime: "3 Min.",
        excerpt: "Wer darf eine exportierte Datei sehen? Diese Frage lässt sich aus einer einzelnen Warnzeile selten beantworten.",
        description: "Verfolgen Sie eine Änderung am Protokoll einer Exportfunktion von der ersten Warnung bis zur überprüften Korrektur.",
        sourceNote: "Der OWASP-Leitfaden behandelt die manuelle Codeprüfung. Das Beispiel ergänzt sie um eine messbare Anforderung für den Export.",
        sections: [
          {
            heading: "Den Prüfbereich festlegen",
            paragraphs: [
              "Eine Änderung soll nur die Anzahl exportierter Zeilen protokollieren. Halten Sie fest, dass weder Dateiinhalte noch Kontaktadressen im Protokoll stehen dürfen.",
              "Nutzen Sie für die schnelle Vorprüfung ein freigegebenes Beispiel ohne interne Schlüssel. Markieren Sie die fragliche Protokollzeile für die weitere Prüfung."
            ]
          },
          {
            heading: "Den Datenfluss nachvollziehen",
            paragraphs: [
              "Statische Anwendungssicherheitstests, kurz SAST, können je nach Regeln und Sprache Datenwege über mehrere Funktionen verfolgen. Prüfen Sie, ob die betroffenen Dateien im Lauf enthalten waren.",
              "Folgen Sie im Bericht dem Weg vom Exportobjekt zur Protokollierung. Entscheidend ist hier, ob ein Zähler oder der vollständige Datensatz übergeben wird."
            ]
          },
          {
            heading: "Das Verhalten belegen",
            paragraphs: [
              "Lassen Sie eine zweite Person die Zugriffsrechte auf die Protokolle und ihre Aufbewahrung prüfen. Diese organisatorischen Vorgaben kennt das Analysewerkzeug häufig nicht.",
              "Exportieren Sie zwei künstliche Zeilen in der Testumgebung. Das Protokoll soll die Zahl 2 enthalten und beide erfundenen Namen auslassen. Wiederholen Sie die Prüfung auch im Fehlerfall."
            ]
          }
        ]
      },
      zh: {
        title: "把代码预检、静态分析与人工审查结合起来",
        category: "代码审查",
        readTime: "3 分钟",
        excerpt: "谁有权查看导出的文件？仅凭一行告警通常回答不了这个问题。",
        description: "以导出功能的日志改动为例，从初次告警跟踪到修复验证，明确不同检查方式的职责。",
        sourceNote: "OWASP 指南介绍人工代码审查。示例为导出流程补充了可测量的要求。",
        sections: [
          {
            heading: "界定审查范围",
            paragraphs: [
              "某次改动只需记录导出行数。先明确验收条件，日志中不得出现文件内容或联系方式。",
              "快速预检时使用获准分享且不含内部密钥的样例。标出有疑问的日志语句，供后续复核。"
            ]
          },
          {
            heading: "追踪数据流",
            paragraphs: [
              "静态应用安全测试简称 SAST，能否跨函数追踪数据取决于语言和规则。先确认本次扫描覆盖了相关文件。",
              "沿报告从导出对象追踪到日志写入位置。关键是传入的究竟是计数值，还是整条记录。"
            ]
          },
          {
            heading: "用运行结果验证",
            paragraphs: [
              "请另一位审查人核实日志访问权限和保留期限。分析工具通常无法了解这些管理要求。",
              "在测试环境导出两条虚构记录。日志应包含数量 2，不能出现两个虚构姓名。再测试一次导出失败的情况。"
            ]
          }
        ]
      }
    }
  },
  {
    slug: "token-baglam-butcesi-sistem-promptu-kontrol-listesi",
    date: "2026-07-16",
    updated: "2026-12-18",
    relatedTools: [
      "token-baglam-butcesi-planlayici",
      "sistem-promptu-netlik-kontrolu",
      "rol-persona-tutarlilik-kontrolu"
    ],
    sources: [
      {
        title: {
          de: "OpenAI · Tokenzählung (Englisch)",
          zh: "OpenAI · 词元计数（英文）"
        },
        url: "https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them"
      }
    ],
    copy: {
      de: {
        title: "Token für Systemprompt, Verlauf und Antwort einplanen",
        category: "Sprachmodelle",
        readTime: "3 Min.",
        excerpt: "Ein langer Anhang passt vielleicht noch ins Eingabefeld, lässt aber zu wenig Platz für die Antwort.",
        description: "Berechnen Sie den verfügbaren Kontext an einem Beispiel mit 8.192 Token und prüfen Sie, welche Inhalte beim Kürzen erhalten bleiben müssen.",
        sourceNote: "Die Dokumentation erläutert die Zählung von Token. Fenster und Reserven sind hier Rechenannahmen für die Planung.",
        sections: [
          {
            heading: "Alle Bestandteile zählen",
            paragraphs: [
              "Ein Token ist eine Einheit des jeweiligen Modells. Eine Zahl, ein Wortteil oder ein Satzzeichen kann unterschiedlich viele Einheiten belegen. Nutzen Sie für die Endkontrolle den passenden Tokenizer.",
              "Erfassen Sie Systemanweisung, bisherige Nachrichten, Werkzeugbeschreibungen und eingefügte Auszüge getrennt. Berücksichtigen Sie auch die aktuelle Frage."
            ]
          },
          {
            heading: "Die Reserve vorab abziehen",
            paragraphs: [
              "Nehmen wir ein gemeinsames Fenster von 8.192 Token an. Planen Sie 1.500 für die Antwort, 500 als Puffer und 1.200 für feste Anweisungen und Werkzeuge ein.",
              "Damit bleiben 4.992 Token für Verlauf, Frage und Quellen. Brauchen Verlauf und Frage zusammen 2.100, dürfen die Auszüge höchstens 2.892 belegen."
            ]
          },
          {
            heading: "Gezielt kürzen und nachmessen",
            paragraphs: [
              "Entfernen Sie doppelte Zitate zuerst. Bewahren Sie aktuelle Einschränkungen, Maßeinheiten und die Fundstelle jeder benötigten Zahl.",
              "Testen Sie die gekürzte Fassung mit einer Frage nach einer Ausnahme im letzten Auszug. Prüfen Sie zusätzlich die separate Ausgabelänge des gewählten Modells."
            ]
          }
        ]
      },
      zh: {
        title: "怎样为系统提示词、历史消息和回答分配词元",
        category: "语言模型",
        readTime: "3 分钟",
        excerpt: "长附件虽然能放进输入框，却可能挤占回答所需的空间。",
        description: "以 8192 个词元的窗口为例计算可用空间，明确压缩上下文时必须保留的内容。",
        sourceNote: "文档说明词元计数方式。这里的窗口和预留量都是用于演算的假设值。",
        sections: [
          {
            heading: "列出全部组成部分",
            paragraphs: [
              "词元是模型处理文本的单位。数字、词片段或标点占用的词元数可能不同。最终检查应使用对应模型的分词器。",
              "分开统计系统指令、历史消息、工具说明和引用片段。别漏掉本轮问题。"
            ]
          },
          {
            heading: "预先扣除余量",
            paragraphs: [
              "假设输入和输出共用 8192 个词元。为回答留 1500，缓冲留 500，固定指令和工具占 1200。",
              "历史、问题与资料还可用 4992 个词元。如果历史和问题共占 2100，引用片段最多可占 2892。"
            ]
          },
          {
            heading: "有选择地精简并复算",
            paragraphs: [
              "先去掉重复引用。保留最新限制条件、计量单位和每个关键数字的出处。",
              "精简后，针对末段的一条例外条件提问。还要核实所选模型是否另设输出长度上限。"
            ]
          }
        ]
      }
    }
  }
];
