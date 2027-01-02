import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = file => readFileSync(new URL("../out" + file, import.meta.url), "utf8");
const worker = read("/sw.js");
const shell = JSON.parse(worker.match(/const SHELL = (\[[^;]+\]);/)[1]);
for (const lang of ["tr", "en", "de", "zh"]) {
  const root = lang === "tr" ? "/" : "/" + lang + "/";
  const manifest = root + (lang === "tr" ? "manifest.webmanifest" : "app.webmanifest");
  const flow = root + (lang === "tr" ? "is-istasyonu/" : "workstation/");
  const tools = root + (lang === "tr" ? "araclar/" : "tools/");

  test(lang + " installation keeps the app identity and launches in the selected language", () => {
    const app = JSON.parse(read(manifest));
    for(const path of [root,flow,tools,app.file_handlers[0].action]){
      const html=read(path+"index.html");
      assert.ok(html.includes('<!--email_off--><a href="mailto:bytequant@yahoo.com">bytequant@yahoo.com</a><!--/email_off-->'));
      assert.ok(!html.includes("<!--email_off--><!--email_off-->"));
    }
    assert.match(read(flow+"index.html"),/<!--email_off--><p>[^<]*ada@example\.com[^<]*lin@example\.com[^<]*<\/p><!--\/email_off-->/u);
    assert.equal(app.id, "/");
    assert.equal(app.scope, "/");
    assert.equal(app.display, "standalone");
    assert.equal(app.share_target.method,"POST");
    assert.equal(app.share_target.enctype,"multipart/form-data");
    assert.equal(app.share_target.action,"/share-target/?lang="+lang);
    assert.equal(app.file_handlers[0].action,root+(lang==="tr"?"ajan/":"agent/"));
    assert.equal(app.launch_handler.client_mode,"navigate-new");
    assert.deepEqual(app.share_target.params.files[0].accept,Object.keys(app.file_handlers[0].accept));
    assert.deepEqual(app.screenshots.map(s=>s.form_factor),["narrow","wide"]);
    for(const shot of app.screenshots){
      assert.ok(shot.src.startsWith("/pwa/"+lang+"-"));
      assert.equal(readFileSync(new URL("../out"+shot.src,import.meta.url)).readUInt16BE(0),0xffd8);
    }
    assert.equal(app.lang, lang === "zh" ? "zh-CN" : lang);
    assert.equal(app.start_url, root + "?source=pwa");
    assert.equal(app.shortcuts[0].url, flow + "?source=pwa-shortcut");
    assert.ok(shell.includes(manifest) && shell.includes(flow) && shell.includes(root));
    for (const shortcut of app.shortcuts) {
      const target = shortcut.url.split("?")[0];
      assert.ok(target.startsWith(root));
      assert.ok(read(target + "index.html").includes('href="' + manifest + '"'));
    }
    for (const size of [192, 512]) {
      const icon = app.icons.find(image => image.type === "image/png" && image.sizes === size + "x" + size);
      const bytes = readFileSync(new URL("../out" + icon.src, import.meta.url));
      assert.equal(bytes.readUInt32BE(16), size);
      assert.equal(bytes.readUInt32BE(20), size);
    }
  });

  test(lang + " separates primary actions from the page index and keeps every shortcut reachable", () => {
    const home = read(root + "index.html").split("</body>")[0];
    const community = read(root + (lang === "tr" ? "topluluk/" : "community/") + "index.html").split("</body>")[0];
    for (const [html, group, ids] of [
      [home, "home-contents", ["reading", "knowledge-readings-title", "home-examples", "home-library-title", "faq"]],
      [community, "community-options", ["feed-connect", "community-compose", "community-sharing-guide", "community-private-tools"]],
    ]) {
      const menu = html.split('<details class="' + group + '">')[1]?.split("</details>")[0];
      assert.ok(menu?.startsWith("<summary>"));
      for (const id of ids) {
        assert.ok(menu.includes('href="#' + id + '"'),id);
        assert.ok(html.includes('id="' + id + '"'),id);
      }
    }
    const primary = community.split('<nav class="community-entry-actions"')[1]?.split("</nav>")[0];
    assert.deepEqual([...primary.matchAll(/href="([^"]+)"/g)].map(m => m[1]), ["#community-feed", "#question-draft"]);
    assert.ok(home.indexOf('class="home-flow-entry"') > home.indexOf('class="home-next-links"'));
    assert.equal(home.split('class="home-flow-entry"').length, 2);
  });

  test(lang + " sample journey and practice anchors are available in the exported document", () => {
    const home = read(root + "index.html").split("</body>")[0];
    assert.ok(home.includes('class="home-flow-entry" href="' + flow + '#workstation-app"'));
    assert.ok(home.indexOf('class="app-install-card"') > 0);
    assert.doesNotMatch(home, /<details[^>]*>\s*<summary>[^]*?<\/summary>\s*<section class="app-install-card"/);
    const page = read(flow + "index.html");
    const example = page.match(/<section class="section workstation-example">([\s\S]*?)<\/section>/)?.[1];
    assert.ok(example?.includes("[EMAIL_1]") && example.includes("001"));
    assert.ok(page.indexOf('class="section workstation-example"') < page.indexOf('class="lab-more workstation-optional-guide"'));
    for (const slug of ["csv-inceleyici", "kvkk-veri-maskeleyici", "json-csv-donusturucu"]) {
      assert.ok(example.includes('href="' + tools + slug + '/"'));
      const tool = read(tools + slug + "/index.html");
      assert.ok(tool.includes('href="#self-test"'));
      assert.match(tool, /<details class="study-practice" id="self-test"><summary>[^<]+<\/summary><fieldset class="reason-check">/);
    }
  });
}
