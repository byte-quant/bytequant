import type { LocalizedGuide } from "./localized-guides";

// Use the same route identifiers and tools as the Turkish and English originals.
export const localizedFileGuides: LocalizedGuide[] = [
  {
    slug: "pdf-birlestirme-bolme-gizlilik-guvenlik",
    date: "2026-07-15",
    updated: "2026-12-18",
    relatedTools: ["pdf-birlestirme", "pdf-bolme", "sha256-ozet-uretici"],
    sources: [{
      title: { de: "Adobe · Digitale Signaturen prüfen (Englisch)", zh: "Adobe · 验证数字签名（英文）" },
      url: "https://helpx.adobe.com/acrobat/using/validating-digital-signatures.html",
    }],
    copy: {
      de: {
        title: "PDFs zusammenfügen und teilen, ohne Seiten zu verwechseln",
        category: "Dokumentensicherheit",
        readTime: "4 Min.",
        excerpt: "Ein Anschreiben, ein Vertrag und ein Anhang sollen in eine Datei. Welche Seiten gehören wirklich in die Kopie?",
        description: "Planen Sie die Reihenfolge, rechnen Sie die neuen Seitenzahlen nach und prüfen Sie vor dem Versand, ob Sie das signierte Original separat benötigen.",
        sourceNote: "Adobe beschreibt die Prüfung des Zertifikats und des signierten Inhalts im Original. Für den Auszug mit drei Seiten müssen Sie die geforderte Form mit der Empfängerin klären.",
        sections: [
          {
            heading: "Die Seitengrenzen vorab notieren",
            paragraphs: [
              "Nehmen wir ein Anschreiben mit einer Seite, einen Vertrag mit drei Seiten und zwei Seiten Anlagen. In dieser Reihenfolge entstehen sechs Seiten. Der Vertrag beginnt auf Seite 2 und endet auf Seite 4. Die erste Anlage muss auf Seite 5 stehen.",
              "Stellen Sie mit den Pfeilen die Reihenfolge der Dateien ein. Das verschiebt jeweils ein ganzes Dokument. Steht innerhalb des Vertrags ein Blatt an der falschen Stelle, korrigieren Sie zuerst die Quelle. Für einen Probelauf genügen drei Dateien mit erfundenen Inhalten und gut sichtbaren Blattnummern.",
            ],
          },
          {
            heading: "Nur den angeforderten Teil weitergeben",
            paragraphs: [
              "Die Empfängerin braucht das Anschreiben und beide Anlagen. Öffnen Sie die zusammengefügte Kopie im Werkzeug zum Teilen und geben Sie 1,5-6 ein. Zählen Sie vom ersten Blatt der PDF-Datei an. Eine aufgedruckte Seitenzahl kann wegen des Deckblatts abweichen.",
              "Öffnen Sie die heruntergeladene Datei erneut. Sie muss drei Seiten enthalten. Prüfen Sie auf Seite 2 die Überschrift der ersten Anlage und auf Seite 3 das Ende der zweiten. Eine korrekte Seitenzahl allein würde auch bei vertauschten Anlagen stimmen.",
            ],
          },
          {
            heading: "Was mit Unterschriften und Formularen passiert",
            paragraphs: [
              "Beim Zusammenfügen entsteht eine neue Datei. Eine sichtbare Unterschrift auf einer kopierten Seite belegt keine gültige digitale Signatur der neuen Datei. Falls ein unterschriebenes Original verlangt wird, behalten Sie es unverändert und prüfen Sie die Signatur in einem geeigneten PDF-Programm.",
              "Vergleichen Sie bei Formularen auch ausgefüllte Beträge, Auswahlfelder und Anmerkungen. Fehlt ein Eintrag, geben Sie die Kopie nicht weiter. Bitten Sie bei einem geschützten Dokument um eine freigegebene Fassung.",
            ],
          },
          {
            heading: "Die richtige Datei im Versandfenster",
            paragraphs: [
              "Die Verarbeitung im Tab verhindert nicht, dass der Downloadordner mit einer Cloud synchronisiert wird. Geben Sie dem Auszug einen unterscheidbaren Namen und öffnen Sie die Anlage direkt aus dem Nachrichtenentwurf.",
              "Zum Vergleich zweier Dateien muss ein Prüfprogramm die vollständigen Dateibytes lesen. Der verknüpfte SHA-256-Textrechner verarbeitet eingegebenen Text. Der Hash eines Dateinamens oder eines kopierten Absatzes bestätigt daher keine identische PDF-Datei.",
            ],
          },
        ],
      },
      zh: {
        title: "合并和拆分 PDF 时，如何核对页序、签名与隐私",
        category: "文档安全",
        readTime: "约 4 分钟",
        excerpt: "一封说明信、一份合同和两页附件要合成一个文件。发给不同的人时，哪些页应该保留？",
        description: "先用页数算出每份材料的新位置，再提取指定页面。发送之前还要检查表单内容、数字签名以及实际选中的文件。",
        sourceNote: "Adobe 文档介绍原件的签名和证书验证流程。如果准备提交三页摘录，还需向收件人确认能否接受副本。",
        sections: [
          {
            heading: "先算出每份材料的起止页",
            paragraphs: [
              "假设说明信有 1 页，合同有 3 页，附件有 2 页。按这个顺序合并后应有 6 页。合同占第 2 至 4 页，第一张附件应出现在第 5 页。",
              "先用标有大号页码的模拟文件试一次。列表里的箭头会移动整份文件。如果合同内部有一页放错了位置，请先修正原文件，再把它加入合并列表。",
            ],
          },
          {
            heading: "只提取对方需要的部分",
            paragraphs: [
              "如果收件人只需要说明信和两页附件，用拆分工具打开合并后的副本，输入 1,5-6。这里从 PDF 的第一张页面开始计数。加入封面后，纸面印刷的页码可能与实际位置不同。",
              "重新打开下载的文件，确认共 3 页。第 2 页要能看到第一张附件的标题，第 3 页应是第二张附件的结尾。如果两张附件前后颠倒，总页数仍然正确，因此不能只核对数量。",
            ],
          },
          {
            heading: "签名图样和表单内容要分开核实",
            paragraphs: [
              "合并会生成一个新文件。即便页面上仍能看到签名图样，也不能据此判断新文件拥有有效的数字签名。如果对方要求签署过的原件，请保持原件不变，在支持验证签名的 PDF 阅读器中检查。",
              "遇到表单时，逐项对照已填写的金额、勾选框和批注。副本缺少内容就先暂停发送。受保护的文件应向有权提供材料的人索取获准使用的版本。",
            ],
          },
          {
            heading: "从待发送的消息里再打开一次",
            paragraphs: [
              "在浏览器标签页内处理文件，仍要留意下载目录是否同步到云端。可以给摘录文件取一个容易区分的名字，再从消息草稿中打开实际附上的文件，确认没有误选完整合同。",
              "比较两份 PDF 是否逐字节相同，需要读取完整文件的校验工具。下方的 SHA-256 文本工具只处理输入的文字。对文件名或复制出的一段正文计算摘要，无法验证整个 PDF。",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "gorsellerden-pdf-olusturma-tarayici-rehberi",
    date: "2026-07-15",
    updated: "2026-12-18",
    relatedTools: ["gorselden-pdf", "gorsel-sikistirici", "pdf-birlestirme"],
    sources: [{
      title: { de: "W3C · Texterkennung bei gescannten PDFs (Englisch)", zh: "W3C · 扫描版 PDF 的文字识别（英文）" },
      url: "https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF7",
    }],
    copy: {
      de: {
        title: "Bilder als PDF abgeben und kleine Beträge lesbar halten",
        category: "Dokumente",
        readTime: "3 Min.",
        excerpt: "Ein schmaler Kassenbon und ein breites Foto sollen gemeinsam in einen Reisekostenantrag. Schon die Wahl des Seitenformats verändert die Vorschau.",
        description: "Vergleichen Sie A4 mit Seiten in Bildgröße. Prüfen Sie anschließend Ziffern, Reihenfolge und Dateigröße direkt in der heruntergeladenen PDF.",
        sourceNote: "Die W3C-Anleitung zeigt, wie sich die Lesereihenfolge und der erkannte Text nach einer Texterkennung prüfen lassen. Achten Sie beim Bon besonders auf die Zuordnung von Menge und Preis.",
        sections: [
          {
            heading: "Zwei Formate mit denselben Bildern testen",
            paragraphs: [
              "Laden Sie das Beispiel im Werkzeug. Der Beleg hat 800 × 1200 Pixel, das Foto 1200 × 800. Bei automatischer A4-Ausrichtung steht der Beleg auf einer Hochformatseite und das Foto auf einer Querformatseite.",
              "Erzeugen Sie mit denselben Bildern eine zweite Fassung in Bildgröße. Vergleichen Sie beide in der Druckvorschau bei gleicher Skalierung. Für ein Papierformular mit festem Blattformat ist A4 sinnvoll. Bei sehr langen Belegen lohnt sich der Blick auf die Seitenränder der zweiten Fassung.",
            ],
          },
          {
            heading: "Seitenausrichtung und Bilddrehung unterscheiden",
            paragraphs: [
              "Eine Querformatseite kann ein auf der Seite liegendes Foto enthalten. Prüfen Sie die Pfeile im Beispiel und lesen Sie bei einem echten Beleg die oberste Zeile. Drehen Sie falsch aufgenommene Bilder vor der Umwandlung.",
              "Ordnen Sie die Bilder nach der Reihenfolge im Antrag. Bei Vorder- und Rückseiten sollte die Rückseite direkt auf den zugehörigen Beleg folgen. Prüfen Sie das am Übergang von Seite 2 zu Seite 3.",
            ],
          },
          {
            heading: "Unter dem Uploadlimit bleiben",
            paragraphs: [
              "Ermitteln Sie zuerst die Größe der fertigen PDF. Passt sie nicht ins Portal, verkleinern Sie zunächst nur das große Foto. Vergleichen Sie die neue Datei mit der ersten und lassen Sie den schwer lesbaren Bon möglichst unverändert.",
              "Zoomen Sie auf die Dezimalstelle eines Betrags und das Datum. Wenn die 8 wie eine 3 aussieht, gehen Sie eine Stufe zurück. Ein stärker komprimierter Beleg kann eine Rückfrage verursachen, auch wenn das Portal die Datei akzeptiert.",
            ],
          },
          {
            heading: "Eine durchsuchbare Fassung liefern",
            paragraphs: [
              "Suchen Sie im PDF-Programm nach einem eindeutigen Wort des Belegs. Die Umwandlung fügt Bildseiten ein und erzeugt selbst keine durchsuchbare Textebene.",
              "Verlangt der Empfänger auswählbaren Text, verwenden Sie die Textfassung des Ausstellers oder eine geeignete Texterkennung. Vergleichen Sie erkannte Beträge und Daten mit dem Bild, bevor Sie die Unterlagen abschicken.",
            ],
          },
        ],
      },
      zh: {
        title: "图片转 PDF 时怎样选纸张方向、控制大小并看清小字",
        category: "文档处理",
        readTime: "约 3 分钟",
        excerpt: "报销材料里既有又长又窄的收据，也有横向照片。可以用同一组图片做两份 PDF，比较实际的打印效果。",
        description: "在 A4 自动方向和按图片尺寸生成的页面之间做选择，随后核对页序、金额的小数点以及下载文件的实际大小。",
        sourceNote: "W3C 给出了文字识别后的核对方法。对于收据，还要检查每一行的数量和价格能否按照正确的顺序读出。",
        sections: [
          {
            heading: "用相同图片生成两个版本",
            paragraphs: [
              "加载工具中的示例。收据为 800 × 1200 像素，照片为 1200 × 800 像素。选择 A4 自动方向后，第一页应为纵向，第二页为横向。",
              "保持图片和顺序不变，再按图片尺寸生成一份。用相同的缩放设置打开两份打印预览。要求固定纸张时优先看 A4 版。遇到细长的收据，还要看另一版缩放后有多少留白。",
            ],
          },
          {
            heading: "纸张方向和照片旋转是两回事",
            paragraphs: [
              "即使页面是横向的，照片中的字也可能侧着。先看示例中的箭头是否朝上，再检查真实单据的第一行能否正向阅读。需要旋转时先修正源图。",
              "按报销单列出的顺序放置照片。双面单据的背面应紧跟对应的正面，尤其要注意第 2 页和第 3 页的交界处有没有把两张单据混在一起。",
            ],
          },
          {
            heading: "超出上传限制时先压缩哪一张",
            paragraphs: [
              "先查看生成的 PDF 实际大小。如果超过平台限制，优先缩小占用空间最大的照片，再重新生成并比较。小字密集的收据可以暂时保持原样。",
              "放大查看金额的小数点和日期。如果数字 8 看起来像 3，请退回上一级质量。即使平台接受文件，模糊的单据仍可能需要重新提交。",
            ],
          },
          {
            heading: "需要能搜索的文本时",
            paragraphs: [
              "打开 PDF 阅读器，搜索收据上一个容易辨认的词。图片转换工具把图像放到页面里，本身不会创建可搜索的文字层。",
              "如果收件人需要选择或复制文字，可向开票方索取文本版，或者使用合适的文字识别工具。识别之后请逐项对照原图中的金额和日期，然后再发送。",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "exif-metadata-gizlilik-rehberi",
    date: "2026-07-14",
    updated: "2026-12-18",
    relatedTools: ["exif-meta-veri-temizleyici", "sha256-ozet-uretici", "kvkk-veri-maskeleyici"],
    sources: [{
      title: { de: "ExifTool · GPS-Felder und ihre Bedeutung (Englisch)", zh: "ExifTool · GPS 字段及其含义（英文）" },
      url: "https://exiftool.org/TagNames/GPS.html",
    }],
    copy: {
      de: {
        title: "Standortdaten aus Fotos entfernen und die Kopie überprüfen",
        category: "Datenschutz",
        readTime: "3 Min.",
        excerpt: "Auf dem Foto einer Wohnung sieht man nur den Balkon. Die Datei kann trotzdem verraten, an welchem Ort die Aufnahme entstand.",
        description: "Lesen Sie GPS-Felder, prüfen Sie die bereinigte JPEG- oder PNG-Datei ein zweites Mal und achten Sie auf Standortmerkmale im Bild selbst.",
        sourceNote: "Die Feldliste von ExifTool erklärt die Trennung zwischen Koordinaten und Himmelsrichtung. Sie enthält auch Einträge, die der Bildleser im Browser möglicherweise nicht anzeigt.",
        sections: [
          {
            heading: "Die Aufnahme getrennt von der Beschreibung prüfen",
            paragraphs: [
              "Ein Beispiel aus der Wohnungsvermietung. Sie möchten den Ausblick zeigen, bevor Sie die genaue Adresse mitteilen. Öffnen Sie zunächst ein unverfängliches JPEG oder PNG im Metadatenwerkzeug. Notieren Sie nur die Namen der Felder, die Sie entfernen wollen.",
              "GPSLatitude und GPSLongitude können zusammen mit den Richtungsangaben eine Kameraposition beschreiben. Prüfen Sie auch Aufnahmezeit, Gerätebezeichnung und freie Textfelder. Veröffentlichen Sie keinen Screenshot des vollständigen Prüfberichts, wenn darin die Koordinaten lesbar sind.",
            ],
          },
          {
            heading: "Den Inhalt der neuen Datei kontrollieren",
            paragraphs: [
              "Erstellen Sie eine bereinigte Kopie, laden Sie sie herunter und wählen Sie genau diese Datei für eine zweite Prüfung aus. War zuvor ein GPS-Feld sichtbar, sollte es im neuen Bericht fehlen. Damit vergleichen Sie zwei konkrete Beobachtungen.",
              "Wenn der erste Bericht bereits leer war, haben Sie keinen Nachweis für eine erfolgreiche Entfernung. Der Leser erkennt nur bestimmte Felder. Bei besonders schutzbedürftigen Motiven kann eine unabhängige Prüfung oder eine andere Aufnahme sinnvoll sein.",
            ],
          },
          {
            heading: "Was trotz leerer Felder sichtbar bleibt",
            paragraphs: [
              "Öffnen Sie die heruntergeladene Kopie in voller Größe. Eine Hausnummer im Spiegel, ein Straßenschild am Rand oder der Name auf einem Paket sind Bildpunkte. Die Metadatenbereinigung lässt sie sichtbar.",
              "Prüfen Sie auch die Bildqualität nach dem erneuten Speichern und den Namen der Anlage. Ein Dateiname mit Straße und Wohnungsnummer kann die zuvor entfernte Information wieder preisgeben. Für eine spätere Bearbeitung bewahren Sie das Original geschützt auf.",
            ],
          },
        ],
      },
      zh: {
        title: "分享照片前怎样清理 EXIF 定位信息并核对副本",
        category: "个人隐私",
        readTime: "约 3 分钟",
        excerpt: "出租房照片里只有阳台，文件中却可能保存着相机拍摄时所在的位置。分享前可以把文件信息和画面内容分开检查。",
        description: "查看 GPS 坐标和拍摄时间，重新检查下载的 JPEG 或 PNG 副本，再排查照片边缘、反光处及附件名中可能泄露地址的信息。",
        sourceNote: "ExifTool 列表解释了坐标数值和方向标记的对应关系。其中有些字段可能不会出现在浏览器的检查结果中。",
        sections: [
          {
            heading: "先记下需要清除的字段名",
            paragraphs: [
              "假设你准备展示阳台景色，但暂时不想公开具体地址。先用一张不含私人信息的 JPEG 或 PNG 熟悉检查工具。开始正式处理后，只需记下准备移除的字段名称。",
              "GPSLatitude 和 GPSLongitude 配合南北纬及东西经方向字段，可以描述相机的位置。也要留意拍摄时间、设备型号和备注。若报告里仍显示坐标，不要把完整报告的截图贴到公开页面。",
            ],
          },
          {
            heading: "下载后用新文件重新检查",
            paragraphs: [
              "生成清理副本并下载，再选择刚才下载的文件检查一次。假如原图能读出 GPS 字段，副本中应当看不到这些字段。可以把两次报告中出现的字段名称逐项对照。",
              "如果第一次检查就没有结果，则无法凭两份空白报告确定删除成功。工具只能识别部分字段。对于特别敏感的照片，可以再用独立工具核对，或者换一张风险更小的照片。",
            ],
          },
          {
            heading: "没有坐标也可能暴露住址",
            paragraphs: [
              "按原始尺寸查看下载的照片。镜子里的楼号、照片边缘的路牌、快递盒上的姓名都属于画面内容，清理元数据不会遮住它们。",
              "重新编码后还应检查清晰度以及附件名称。文件名中写着街道和房号，同样会把地址透露出去。若日后还要编辑，请单独保管好原图。",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "qr-kod-guvenligi-ve-gizlilik",
    date: "2026-07-14",
    updated: "2026-12-18",
    relatedTools: ["qr-kod-olusturucu", "url-kodlayici", "renk-donusturucu"],
    sources: [
      { title: { de: "DENSO WAVE · Freifläche eines QR-Codes (Englisch)", zh: "DENSO WAVE · 二维码留白尺寸（英文）" }, url: "https://www.qrcode.com/en/howto/code.html" },
      { title: { de: "FTC · Betrug mit QR-Codes erkennen (Englisch)", zh: "美国联邦贸易委员会 · 识别二维码诈骗（英文）" }, url: "https://consumer.ftc.gov/consumer-alerts/2023/12/scammers-hide-harmful-links-qr-codes-steal-your-information" },
    ],
    copy: {
      de: {
        title: "QR-Codes vor dem Druck auf Lesbarkeit und sichere Ziele prüfen",
        category: "Sicheres Teilen",
        readTime: "3 Min.",
        excerpt: "Ein Veranstaltungshinweis soll vom Aushang zur Anmeldung führen. Prüfen Sie, was beim Scannen tatsächlich geöffnet wird und wer den Link benutzen kann.",
        description: "QR-Codes für eine öffentliche Anmeldung vorbereiten, Rand und Kontrast am Ausdruck testen und manipulierte Aufkleber erkennen.",
        sourceNote: "DENSO WAVE erläutert, wie die Modulgröße den Rand bestimmt. Die US-Verbraucherschutzbehörde FTC beschreibt, wie ausgetauschte QR-Codes zu gefälschten Seiten führen können.",
        sections: [
          {
            heading: "Den Link als Besucher öffnen",
            paragraphs: [
              "Ein Vereinsmitglied kopiert die Adresse aus der Bearbeitungsansicht. Im eigenen Browser funktioniert sie, weil es angemeldet ist. Öffnen Sie den Link deshalb vor dem Erstellen des Codes in einem privaten Fenster ohne Vereinskonto.",
              "Die Seite sollte den richtigen Veranstaltungsort und Termin zeigen, ohne Zugriff auf die Liste der Teilnehmenden zu geben. Prüfen Sie die Adresse auf persönliche Einladungskennungen. Jeder kann einen ausgehängten QR-Code fotografieren und weitergeben.",
            ],
          },
          {
            heading: "Freiraum am Ausdruck nachmessen",
            paragraphs: [
              "Ein Modul ist ein kleines Quadrat des Codes. Bei einem üblichen QR-Code bleiben ringsum mindestens vier Module frei. Ist ein Modul im Ausdruck einen halben Millimeter breit, brauchen Sie an jeder Seite mindestens zwei Millimeter unbedruckte Fläche.",
              "Schneiden Sie diesen Rand beim Einfügen ins Plakat nicht ab. Nutzen Sie dunkle Module auf hellem Grund und testen Sie einen Ausdruck in der vorgesehenen Größe. Prüfen Sie ihn aus der tatsächlichen Entfernung und bei spiegelnder Beleuchtung mit zwei verschiedenen Geräten.",
            ],
          },
          {
            heading: "Nach dem Aufhängen erneut scannen",
            paragraphs: [
              "Drucken Sie die lesbare Zieladresse neben den Code. So können Besucher den Hostnamen mit der Vorschau der Kamera vergleichen oder die Adresse selbst eingeben. Ein erfolgreich erkannter Code bestätigt nur, dass die Kamera seinen Inhalt lesen konnte.",
              "Kontrollieren Sie vor Ort, ob ein fremder Aufkleber über dem Code liegt. Weicht die Vorschau vom gedruckten Ziel ab oder verlangt eine unbekannte Seite überraschend Zahlungsdaten, brechen Sie den Vorgang ab und kontaktieren Sie den Veranstalter über einen bekannten Weg.",
            ],
          },
        ],
      },
      zh: {
        title: "打印活动二维码前，如何检查可读性、链接权限和安全性",
        category: "安全分享",
        readTime: "约 3 分钟",
        excerpt: "活动海报上的二维码应当把访客带到报名页。除了能不能扫出来，还要确认陌生人能访问哪些信息。",
        description: "用未登录的浏览器测试报名链接，在实际尺寸的样张上测量二维码留白，并在张贴之后检查有没有人替换二维码。",
        sourceNote: "DENSO WAVE 给出留白尺寸的计算方法。美国联邦贸易委员会的案例说明，替换二维码可能把访客引向仿冒网站。",
        sections: [
          {
            heading: "用访客身份打开链接",
            paragraphs: [
              "社团成员可能从后台编辑页面复制了网址。因为浏览器已经登录，他自己可以顺利打开。生成二维码之前，请用没有登录社团账号的隐私窗口再试一次。",
              "访客应当能看到正确的时间和地点，同时不能访问参加者名单。检查网址中是否含有个人专属的邀请码。任何路人都可以拍下公开张贴的二维码并转发。",
            ],
          },
          {
            heading: "在打印样张上测量留白",
            paragraphs: [
              "二维码里的一个小方格称为一个模块。普通二维码四周应各留出至少四个模块的空白。如果印刷后每个小方格宽 0.5 毫米，每边就要保留至少 2 毫米的空白。",
              "把二维码放入海报时，请保留这圈空白。尽量使用浅色背景和深色方格，按最终尺寸打印样张。拿两台不同的设备，在预定距离和容易反光的位置分别试扫。",
            ],
          },
          {
            heading: "贴好海报后再扫一次",
            paragraphs: [
              "在旁边印出方便阅读的网址，访客就可以对照相机预览里的主机名，也可以直接输入地址。成功识别二维码只能说明相机读到了内容。",
              "到现场检查有没有其他贴纸覆盖原码。如果预览地址与印刷地址不同，或者陌生网页突然索要付款信息，请停止操作，通过已知的联系方式向主办方核实。",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "webp-png-jpg-gorsel-format-optimizasyonu",
    date: "2026-07-15",
    updated: "2026-12-18",
    relatedTools: ["gorsel-format-donusturucu", "gorsel-sikistirici", "exif-meta-veri-temizleyici"],
    sources: [{
      title: { de: "MDN · Bildformate im Web (Englisch)", zh: "MDN · 网页图像格式指南（英文）" },
      url: "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types",
    }],
    copy: {
      de: {
        title: "WebP, PNG oder JPEG für Fotos, Logos und Screenshots auswählen",
        category: "Bildbearbeitung",
        readTime: "3 Min.",
        excerpt: "Ein Onlineshop braucht ein Produktfoto, ein freigestelltes Logo und eine Abbildung der Größentabelle. Lohnt sich für alle drei das gleiche Format?",
        description: "Vergleichen Sie Transparenz, lesbare Kanten und Dateigröße bei gleicher Bildbreite. Prüfen Sie danach, welche Datei der Browser tatsächlich lädt.",
        sourceNote: "Die MDN-Übersicht vergleicht Transparenz und Kompressionsverfahren der Formate. Die Größen im Rechenbeispiel hängen in der Praxis vom Motiv und vom verwendeten Encoder ab.",
        sections: [
          {
            heading: "Für jedes Motiv eine Prüfstelle auswählen",
            paragraphs: [
              "Beim Produktfoto fallen Störungen oft zuerst in den sanften Farbverläufen des Hintergrunds auf. Erstellen Sie aus dem Original eine JPEG- und eine WebP-Fassung in gleicher Breite und betrachten Sie beide in der späteren Anzeigegröße.",
              "Das Logo braucht einen transparenten Rand. JPEG kann diese Transparenz nicht speichern. Öffnen Sie die PNG- und WebP-Fassung jeweils auf weißem und dunklem Hintergrund. Ein heller Saum, der im ersten Test unsichtbar bleibt, kann im zweiten deutlich auffallen.",
            ],
          },
          {
            heading: "Kleine Schrift als Grenze für die Kompression",
            paragraphs: [
              "Verwenden Sie für die Größentabelle zunächst PNG als verlustfreie Vergleichsdatei. Prüfen Sie in der komprimierten Fassung feine Trennlinien und Stellen wie 38,5. Eine kaum sichtbare Veränderung am Komma kann den Wert unlesbar machen.",
              "Der Qualitätsregler zweier Bildformate ist keine einheitliche Messskala. Vergleichen Sie die tatsächlichen Bytes. Wenn eine Datei bei gleicher Breite von 480 auf 300 KB schrumpft, sparen Sie 180 KB oder 37,5 Prozent. Diese Ersparnis ist nur sinnvoll, solange die Prüfstelle lesbar bleibt.",
            ],
          },
          {
            heading: "Die veröffentlichte Seite kontrollieren",
            paragraphs: [
              "Öffnen Sie die Netzwerkanzeige im Browser und laden Sie die Seite neu. Prüfen Sie die geladene Bildadresse, das gemeldete Format und die übertragene Größe. Ein Redaktionssystem kann eine weitere Kopie erzeugt haben.",
              "Reservieren Sie im Seitenlayout Platz für das Bild, damit der Text beim Laden nicht springt. Geben Sie wichtige Größenangaben auch als Text oder Tabelle aus. Prüfen Sie abschließend, ob die veröffentlichte Datei noch Standortdaten oder andere private Angaben enthält.",
            ],
          },
        ],
      },
      zh: {
        title: "商品照片、透明标志和截图该选 WebP、PNG 还是 JPEG",
        category: "图像处理",
        readTime: "约 3 分钟",
        excerpt: "网店要上传商品照、透明标志和尺码表截图。这三张图需要保留的细节不同，可以分别试验再确定格式。",
        description: "保持图片宽度一致，比较透明边缘、小字清晰度和文件大小。上传后还要确认浏览器实际下载的是哪个版本。",
        sourceNote: "MDN 对比不同图像格式的透明度和压缩方式。示例中的文件大小用于演算，实际节省的空间取决于图片内容和编码器。",
        sections: [
          {
            heading: "为每张图片选一个检查位置",
            paragraphs: [
              "商品照片的背景如果有柔和的渐变，压缩后容易出现一条条色带。从原图分别生成相同宽度的 JPEG 和 WebP，再按网页实际展示的尺寸比较这块背景。",
              "标志的边缘需要透明，JPEG 无法保留透明通道。分别把 PNG 和 WebP 版本放到白色和深色背景上检查。浅色背景下看不见的白边，换到深色背景后可能非常明显。",
            ],
          },
          {
            heading: "用最小的文字判断还能否继续压缩",
            paragraphs: [
              "尺码表可以先保存一份无损 PNG 作为参照。检查另一版本的细分隔线和 38.5 这类数字。哪怕画面整体很清楚，小数点变模糊也会让人读错数值。",
              "不同格式的质量滑块没有统一的刻度，请直接比较字节数。例如相同宽度下，文件从 480 KB 降到 300 KB，节省 180 KB，即 37.5%。只有在关键位置仍然清晰时，这个节省才有意义。",
            ],
          },
          {
            heading: "确认网页实际加载的版本",
            paragraphs: [
              "打开浏览器的网络面板，重新加载页面。检查图片请求地址、返回的格式和传输大小。内容管理系统可能在上传之后又生成了一份不同尺寸的副本。",
              "在布局中预留图片所占的空间，减少加载时正文的跳动。重要的尺码数据还应提供可阅读的文本或表格。最后检查实际发布的文件里是否留有定位或其他隐私信息。",
            ],
          },
        ],
      },
    },
  },
];
