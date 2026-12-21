import assert from "node:assert/strict";
import {test} from "node:test";
import {readFileSync} from "node:fs";
import {research, compareSources, reviewAnalysis, researchPrompt} from "../app/lib/agent-research.ts";
const wiki={batchcomplete:true,query:{pages:[{title:"Solar power",pageid:1,index:1,extract:"Solar power produces electricity with photovoltaic cells. This second sentence should not be displayed."}]}};
const refs={message:{items:[
  {title:["Photovoltaic cells"],DOI:"10.1234/solar.2",published:{"date-parts":[[2023]]}},
  {title:["<b>Photovoltaic cells</b>"],DOI:"10.1234/solar.1"},
  {title:["Risky"],DOI:"javascript:1"}
]}};
test("Research preserves source boundaries, removes duplicates and avoids forwarding private state",async t=>{
  const requests=[];
  t.mock.method(globalThis,"fetch",async (url,opts)=>{
    const parsed=new URL(url);
    requests.push(parsed.hostname);
    assert.equal(opts.credentials,"omit");
    assert.equal(opts.referrerPolicy,"no-referrer");
    assert.equal(opts.cache,"no-store");
    assert.equal(opts.redirect,"error");
    const isWiki=parsed.hostname==="en.wikipedia.org";
    assert.equal(parsed.searchParams.get(isWiki?"gsrsearch":"query.title"),"Solar power");
    return Response.json(isWiki?wiki:refs);
  });
  const result=await research(" Solar power ","en",new AbortController().signal);
  assert.deepEqual(requests,["en.wikipedia.org","api.crossref.org"]);
  assert.equal(result.articles.length,1);
  assert.equal(result.papers.length,1);
  assert.ok(result.articles[0].history.endsWith("action=history"));
  assert.ok(!result.articles[0].excerpt.includes("second"));
  assert.equal(result.papers[0].href,"https://doi.org/10.1234/solar.2");
  const overview=compareSources(result,"en").join(" ");
  assert.match(overview,/2023 · \[2\]/);
  assert.match(overview,/photovoltaic/);
  assert.equal(researchPrompt(result,"en").length,2);
  assert.equal(reviewAnalysis("Some claim [5]",result),"");
  assert.equal(reviewAnalysis("No references",result),"");
  assert.equal(reviewAnalysis("See [1]",result),"See [1]");
  // Metadata-only records were never supplied to the model.
  assert.equal(reviewAnalysis("See [1] and [2]",result),"");
  assert.equal(reviewAnalysis("See [1] https://example.org", result),"");
  assert.equal(reviewAnalysis(wiki.query.pages[0].extract+" [1]",{...result,articles:[{excerpt:wiki.query.pages[0].extract}]}),"");
});
test("Research rejects private-looking inputs before fetch and respects pre-cancellation",async t=>{
  const fetcher=t.mock.method(globalThis,"fetch",()=>{throw Error("unexpected");});
  for(const text of ["","https://example.com","private@example.com","API_KEY=test","x".repeat(121),"123456789"]) {
    await assert.rejects(research(text,"en",new AbortController().signal),/invalid-topic/);
  }
  await assert.rejects(research("Solar","en",AbortSignal.abort()),{name:"AbortError"});
  assert.equal(fetcher.mock.callCount(),0);
});
test("One service failing leaves the other usable and clearly identified",async t=>{
  t.mock.method(globalThis,"fetch",async url=>url.startsWith("https://api.crossref.org/")?new Response(null,{status:503}):Response.json(wiki));
  const result=await research("Sonnenenergie","de",new AbortController().signal);
  assert.deepEqual(result.failed,["Crossref"]);
  assert.match(result.articles[0].href,/^https:\/\/de\.wikipedia\.org/);
  assert.match(compareSources(result,"de").join(" "),/Quellenart/);
});
for (const lang of ["tr","en","de","zh"]) {
  test("Homepage groups sample cards, ordering lesson and interactive examples · "+lang,()=>{
    const html=readFileSync("out/"+(lang==="tr"?"":lang+"/")+"index.html","utf8");
    const start=html.indexOf('id="home-examples"');
    const end=html.indexOf('aria-labelledby="home-next-title"');
    assert.ok(start>0 && end>start);
    const examples=html.slice(start,end);
    assert.equal((examples.match(/name="home-workshop"/g)??[]).length,5);
    assert.match(examples, /class="lab-more order-workshop"><summary>.*?<\/summary><section [^>]*id="order-example"/s);
    for (const selector of ['id="practical-cases-title"','id="order-example"','id="experiments"','id="quick"']) {
      assert.ok(examples.includes(selector));
      assert.equal(html.split(selector).length,2);
    }
    assert.ok(html.includes('href="#home-examples"'));
  });
}
test("Compare only actual lead terms and keep original numbering when a source lacks text",()=>{
  const articles=[{title:"Solar"},{title:"Cells",excerpt:"Solar electricity uses photovoltaic panels."},{title:"Power",excerpt:"Solar electricity and battery storage."}];
  const [line]=compareSources({articles,topic:"energy",papers:[],failed:[]},"en");
  assert.match(line,/electricity/);
  assert.match(line,/\[2\].*photovoltaic/);
  assert.match(line,/storage.*\[3\]/);
  assert.doesNotMatch(line,/\[1\]/);
});
