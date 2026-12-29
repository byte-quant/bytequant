import assert from "node:assert/strict";
import test from "node:test";
import { runFrontierTool } from "../app/components/FrontierWorkbenches.tsx";
import { workedCases } from "../app/lib/frontier-worked-cases.ts";
import { locales } from "../app/lib/site.ts";

for (const locale of locales) {
  test(locale+" — published purchasing and sample calculations match the running tools",async()=>{
    const story=slug=>workedCases[slug][locale].flatMap(part=>part.paragraphs).join(" ");
    const metrics=async(slug,input)=>(await runFrontierTool(slug,input,"","default",locale)).metrics.map(m=>String(m[1]));
    const statistical=story("orneklem-guven-araligi-kapasite-rehberi");
    const purchase=story("seffaf-operasyon-hesaplari-rehberi");
    const [sample]=await metrics("oran-arastirmasi-orneklem-planlayici","confidence=95\nmargin=5\nproportion=50");
    assert.equal(sample,"385");
    assert.ok(statistical.includes(sample));
    const bounds=await metrics("guven-araligi-hesaplayici","mean=12\nsd=5\nn=100\nconfidence=95");
    assert.deepEqual(bounds,["11.02","12.98"]);
    for(const value of bounds) assert.ok(statistical.replaceAll(",",".").includes(value));
    const cost="paket-birim-maliyet-karsilastirici";
    assert.equal((await metrics(cost,"A|90|1000|g\nB|96|1000|g"))[1],"A");
    assert.equal((await metrics(cost,"A|102|1000|g\nB|96|1000|g"))[1],"B");
    for(const [days,expected] of [[5,"50"],[7,"66"]]) {
      const [stock]=await metrics("stok-yeniden-siparis-hesaplayici","dailyDemand=8\nleadDays="+days+"\nsafetyStock=10");
      assert.equal(stock,expected);
      assert.ok(purchase.includes(stock));
    }
    const meeting=await metrics("toplanti-maliyeti-hesaplayici","durationMinutes=30\nP1=300\nP2=300\nP3=300\nP4=300");
    assert.deepEqual(meeting,["4","600"]);
    assert.equal((await metrics("nakit-pisti-hesaplayici","cash=30000\nmonthlySpend=5000"))[1],"6");
    const times=["20260508T233000Z","20260509T001500Z"];
    const event=await runFrontierTool("ical-etkinlik-olusturucu","title=Workshop\nstart="+times[0]+"\nend="+times[1],"","default",locale);
    for (const time of times) {
      assert.ok(story("takvim-kisi-karti-veri-tasinabilirligi-rehberi").includes(time));
      assert.ok(event.output.includes(time));
    }
  });
}
