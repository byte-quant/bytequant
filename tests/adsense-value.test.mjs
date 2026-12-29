import test from "node:test";
import assert from "node:assert/strict";
import { adFreeRoute } from "../app/lib/publisher-routes.ts";
import { legacyGuideSlugs } from "../app/lib/guide-aliases.ts";
import { toolAliases } from "../app/lib/tool-aliases.ts";
import { reviewHtml } from "../scripts/publisher-report.mjs";
import { compareLocales, comparePages, examine, publisher } from "../scripts/publisher-evidence.mjs";

const url="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client="+publisher;
const script='<script async src="'+url+'"></script>';
const inspect=(body, {head=script,path="/en/help/",lang="en",listed=true,excluded=false}={})=>
  examine(path,'<html lang="'+lang+'"><head>'+head+'</head><body><main>'+body+'</main></body></html>',{listed,excluded});
const rules=page=>page.issues.map(x=>x.rule);
const copy=[
  "This order contains three individual invoices with distinct dates for the same store and region.",
  "Select the month and record both the original sale price and the signed amount after refunds.",
  "Use the transaction identifier to trace the missing return through the local export and source file.",
  "A duplicate import creates an additional row which can be tracked by comparing the reference numbers.",
  "Subtract the total value of returns from the gross amount to find the actual net sales.",
  "An empty period should remain blank until the final data file arrives from the second branch."
];
function guide(slug, paragraphs=copy, lang="en") {
  const sections=paragraphs.map((p,i)=>'<section id="section-'+i+'"><h2>Part '+i+'</h2><p>'+p+'</p></section>');
  return inspect('<article class="article-body">'+sections.join("")+'</article>',{path:"/"+lang+"/blog/"+slug+"/",lang});
}

test("all legacy addresses skip ads while their canonical destinations stay eligible",()=>{
  for (const lang of ["","en/","de/","zh/"]) {
    for(const [directory,aliases] of [[lang?"tools/":"araclar/",toolAliases],["blog/",legacyGuideSlugs]]) {
      for(const [old,slug] of Object.entries(aliases)) {
        const path="/"+lang+directory;
        for(const suffix of ["","/","/index.html?from=history#top"])
          assert.ok(adFreeRoute(path+old+suffix),path+old+suffix);
        assert.equal(adFreeRoute(path+slug+"/"),false,path+slug);
      }
    }
  }
});

test("an actual preload leaks on an excluded page, but a string inside a framework payload does not",()=>{
  const head='<link rel="preload" as="script" href="'+url+'">';
  assert.deepEqual(rules(inspect("",{head,listed:false})),["excluded-bootstrap"]);
  assert.deepEqual(rules(inspect("",{head:'<script>const src="'+url+'"</script>',listed:false})),[]);
  const noindex='<meta name="robots" content="noindex,follow">';
  assert.ok(rules(inspect("",{head:script+noindex})).includes("sitemap-noindex"));
  assert.ok(rules(inspect("",{head,excluded:true})).includes("excluded-bootstrap"));
  assert.ok(rules(inspect("",{head:script+head})).includes("duplicate-bootstrap"));
  assert.ok(rules(inspect("",{head:script.replace(publisher,"other")})).includes("publisher-mismatch"));
  assert.ok(rules(inspect("",{head:script.replace("pagead2.","other.")})).includes("publisher-mismatch"));
  assert.ok(rules(inspect('<ins class="adsbygoogle"></ins>')).includes("manual-ad"));
  assert.ok(rules(inspect("",{head:""})).includes("missing-bootstrap"));
});

test("hidden filler, menus and application controls cannot masquerade as publisher content",()=>{
  const p='<p>'+copy.join(" ")+'</p>';
  for (const box of ["nav","button","pre","form","template","a","div hidden",'div aria-hidden="true"','div style="display:none!important"','div id="tool-workbench"']) {
    const tag=box.split(" ")[0];
    const page=inspect("<"+box+">"+p+"</"+tag+">");
    assert.ok(rules(page).includes("navigation-only"),box);
  }
  assert.deepEqual(rules(inspect("<details><summary>Read more</summary>"+p+"</details>")),[]);
  const missing=examine("/en/help/","<html lang=en></html>",{listed:true,excluded:true});
  assert.ok(rules(missing).includes("missing-main"));
  assert.doesNotThrow(()=>comparePages([missing]));
});

test("visible ad incentives and placeholders are flagged in all four languages",()=>{
  assert.ok(rules(inspect("<nav><button>Click our ads</button></nav>")).includes("ad-incentive"));
  for(const example of ["Reklamlara tıklayın","Click our ads","Klicken Sie auf die Anzeigen","请点击广告"])
    assert.ok(rules(inspect("<div>"+example+"</div>")).includes("ad-incentive"),example);
  for(const example of ["Yakında eklenecek","coming soon","In Kürze verfügbar","敬请期待"])
    assert.ok(rules(inspect("<p>"+example+"</p>")).includes("unfinished-copy"),example);
});

test("near copies, identical passages and repetition within a guide are separate findings",()=>{
  const one=guide("first"), two=guide("second",copy.map(s=>s+" Extra detail.")), other=guide("other",copy,"de");
  assert.deepEqual(rules(one),[]);
  comparePages([one,two,other]);
  assert.ok(rules(two).includes("near-copy"));
  assert.ok(rules(one).includes("mostly-shared"));
  assert.deepEqual(rules(other),[]);
  const part=guide("third",[copy[0],...copy.slice(1).map(s=>s.split(" ").reverse().join(" "))]);
  comparePages([part,guide("fourth")]);
  assert.deepEqual(rules(part),["shared-paragraph"]);
  const repeated=guide("repeat",Array(12).fill(copy[1]));
  assert.ok(rules(repeated).includes("repeated-passage"));
  assert.ok(rules(repeated).includes("thin-primary"));
  assert.equal(repeated.blocks,1);
});

test("missing editions and untranslated primary content cannot hide behind different paths",()=>{
  const pages=[guide("same"),guide("same",copy,"de")];
  compareLocales(pages);
  assert.ok(rules(pages[0]).includes("missing-edition"));
  assert.ok(rules(pages[1]).includes("untranslated-body"));
  assert.ok(rules(inspect("",{lang:"tr"})).includes("wrong-language-tag"));
});

test("a substantial subject-specific tool still needs distinct steps, an example and an answer",()=>{
  const path="/en/tools/sample/";
  const core='<div class="tool-answer-copy"><p>'+copy.join("</p><p>")+'</p></div>';
  const incomplete=inspect(core+'<section id="self-test"></section>',{path});
  assert.deepEqual(rules(incomplete),["missing-instructions","missing-case","missing-check"]);
  const steps='<div id="guide-method"><ol><li>Choose a month</li><li>Enter the price</li><li>Subtract the refund</li></ol></div>';
  const body=core+steps+'<div id="guide-examples"><p>A sale of 45 less 5 yields 40.</p></div>'+
    '<div id="self-test"><details><summary>What happens on a return?</summary><p>Subtract the amount returned.</p></details></div>';
  assert.deepEqual(rules(inspect(body,{path})),[]);
  assert.ok(rules(inspect(body.replace("Enter the price","Choose a month"),{path})).includes("missing-instructions"));
});

test("the offline report keeps unsafe evidence inert, covers technical pages and orders failures first",()=>{
  const sample=guide("example");
  sample.issues.push({rule:"shared-paragraph",detail:"</p><script>untrusted</script>"});
  const report=reviewHtml({documents:3,inSitemap:2,withPublisherScript:2,needsReview:1,
    coverage:{en:{tool:0,guide:2}},
    pages:[guide("another"),sample,inspect("",{path:"/404.html",head:"",listed:false})]});
  assert.doesNotMatch(report,/<script\b/iu);
  assert.match(report,/&lt;script&gt;untrusted/);
  assert.match(report,/Harita dışı/);
  assert.ok(report.includes("/en/blog/example/") && report.indexOf("/en/blog/example/")<report.indexOf("/en/blog/another/"));
  assert.match(report,/rel="noopener noreferrer"/);
});
