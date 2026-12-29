// A local inspection aid. Keep the report script-free, including when showing
// excerpts from a page which just failed a content or markup test.
const escape=value=>String(value).replace(/[&<>"']/gu,ch=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;",
})[ch]);
const languages={tr:"Türkçe",en:"İngilizce",de:"Almanca",zh:"Çince"};
const families={tool:"Araç",guide:"Rehber",directory:"Dizin",other:"Diğer"};
const number=n=>Number(n).toLocaleString("tr-TR");

function entry(page) {
  const path=escape(page.path);
  const url=new URL(page.path,"https://bytequant.org");
  const address=url.origin==="https://bytequant.org"
    ? `<a href="${escape(url.href)}" target="_blank" rel="noopener noreferrer">${path}</a>`
    : path;
  const evidence=page.issues.map(issue=>`<p class="issue"><b>${escape(issue.rule)}</b> ${escape(issue.detail ? JSON.stringify(issue.detail) : "")}</p>`).join("");
  const share=page.sequences ? Math.round(100*page.distinctSequences/page.sequences)+"%" : "—";
  return `<li><div>${address}${evidence}</div><small>${page.listed?families[page.family]:"Harita dışı"} · ${page.ad?"Betik var":"Betik yok"}</small>
    <span>${page.blocks==null?"—":number(page.blocks)} blok</span><span>${share}</span></li>`;
}

export function reviewHtml(report) {
  const groups=Object.entries(languages).map(([lang,name])=>{
    const rows=report.pages.filter(p=>p.lang===lang);
    const issues=rows.filter(p=>p.issues.length).length;
    const counts=report.coverage[lang];
    if(!rows.length)return "";
    return `<details ${issues?"open":""}><summary>${name} <small>${counts?.tool??0} araç · ${counts?.guide??0} rehber · ${issues} sorunlu adres</small></summary>
      <ol><li class="labels"><b>Canlı adres</b><b>Kapsam</b><b>Metin</b><b>Ayırt edici dizi</b></li>
      ${rows.sort((a,b)=>b.issues.length-a.issues.length||a.path.localeCompare(b.path)).map(entry).join("")}</ol></details>`;
  }).join("");
  const totals=[[report.documents,"HTML dosyası"],[report.inSitemap,"Haritadaki adres"],[report.withPublisherScript,"Reklam betikli sayfa"],[report.needsReview,"Bulgulu adres"]];
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
    <title>ByteQuant · Yayıncı içeriği denetimi</title>
    <style>
      *{box-sizing:border-box}body{margin:0;background:#f2f6f9;color:#152a3f;font:16px/1.6 system-ui,sans-serif}
      main{max-width:1160px;margin:auto;padding:clamp(18px,4vw,52px)}header{background:#112e40;color:white;border-radius:20px;padding:clamp(22px,4vw,42px)}
      header b{color:#80e3d1;letter-spacing:.05em}h1{font-size:clamp(1.55rem,4vw,2.25rem);line-height:1.2;letter-spacing:-.03em;margin:12px 0}
      p{max-width:80ch;margin:10px 0}header p{color:#d6e6eb}section{display:grid;gap:12px;grid-template-columns:repeat(4,1fr);margin:20px 0 36px}
      section div,details,footer{background:white;border:1px solid #dbe5ec;border-radius:14px}section div{padding:16px;color:#4c6173;font-size:.91rem}
      strong{display:block;color:#04685e;font-size:1.8rem}h2{font-size:1.28rem;margin:0}details{margin:12px 0}
      summary{padding:17px;cursor:pointer;color:#134e57;font-weight:700}summary:hover{background:#f6fcfc;border-radius:14px}
      summary small{margin-left:12px}small{font-size:.89rem;color:#526879;font-weight:450}
      ol{padding:0;margin:0}ol li{display:grid;grid-template-columns:minmax(0,1fr) 180px 90px 125px;gap:12px;
      padding:14px 18px;border-top:1px solid #e1e9ef;font-size:.9rem;overflow-wrap:anywhere}
      .labels{background:#f0f8f7}a{color:#086569;text-underline-offset:3px}span{font-variant-numeric:tabular-nums}
      .issue{color:#982f1b;margin:5px 0}footer{margin-top:32px;padding:24px}footer ul{padding-left:20px;margin-bottom:0}
      @media(max-width:800px){section{grid-template-columns:1fr 1fr;gap:8px}section div{padding:12px}
      ol li{display:flex;flex-wrap:wrap;gap:8px 15px}ol li div{width:100%}.labels{display:none}ol li span:last-child:before{content:"Ayırt edici dizi "}summary small{display:block;margin:4px 0 0}}
    </style></head><body><main>
    <header><b>ByteQuant · AdSense</b><h1>Yayıncı içeriği denetimi</h1><p>Üretim derlemesinin statik incelemesi. Sonuçlar Google onayı, reklam gösterimi veya dizine eklenme garantisi vermez.</p></header>
    <section>${totals.map(([count,name])=>`<div><strong>${number(count)}</strong>${name}</div>`).join("")}</section>
    <h2>Sayfa kayıtları</h2>
    <p>İncelemek için bir dili açın. Bağlantılar canlı sayfayı yeni sekmede açar. Varsa bulgular ilk sıradadır.</p>
    <p>Blok sayısı, ana metindeki en az on sözcüklük farklı parçaları gösterir. Ayırt edici dizi oranı, aynı dil ve türde başka bir sayfada bulunmayan beş sözcüklük dizilerin payıdır. Bu oran kalite puanı değildir. Çizgi, ölçümün uygulanmadığını belirtir.</p>
    ${groups}
    <footer><h2>İnsan incelemesi gerekenler</h2><ul>
    <li>İçerik ve örneklerin doğruluğu, lisansı ve okura sağladığı fayda</li>
    <li>Otomatik reklam önizlemesi ve işlem düğmeleriyle reklamlar arasındaki mesafe</li>
    <li>Geçerli bölgelerde Google sertifikalı izin yönetimi ve tercihlerin uygulanması</li>
    <li>AdSense Politika Merkezi, site incelemesi ve Google'ın son ads.txt taraması</li></ul></footer>
    </main></body></html>\n`;
}
