import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { practice, previewPractice } from "../app/lib/community-practice.ts";

test("the five local experiments change one decision at a time", () => {
  const compare = id => [false,true].map(setting => previewPractice(id, setting));
  assert.deepEqual(compare("starter-1"), ["A-17 · *** · 84","84"]);
  assert.deepEqual(compare("starter-2").map(value => JSON.parse(value).id), ["007",7]);
  assert.deepEqual(compare("starter-3"), ["A, a, B","A, B"]);
  assert.deepEqual(compare("starter-4"), ["GET /items\nAccept: application/json","GET /items"]);
  assert.deepEqual(compare("starter-5"), ["B-4, A-2","A-2, B-4"]);
  assert.equal(previewPractice("unknown",true),"");
});

test("local example controls cannot sign, publish, contact a network or store content", async () => {
  const code = await readFile(new URL("../app/components/CommunityExperiment.tsx", import.meta.url),"utf8");
  assert.doesNotMatch(code,/fetch\(|WebSocket|localStorage|sessionStorage|signEvent|publishPost|dangerouslySetInnerHTML/);
  for(const id of Object.keys(practice)) assert.ok(code.includes('"'+id+'"'));
});

test("four localized feeds expose the controls, correct tool and empty private scratchpad", async () => {
  for(const path of ["topluluk","en/community","de/community","zh/community"]){
    const html=await readFile(new URL("../out/"+path+"/index.html",import.meta.url),"utf8");
    const page=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,"");
    assert.equal(page.match(/class="community-experiment"/g)?.length,5,path);
    assert.match(page,/href="[^"]*\/satir-siralayici-tekillestirici\//);
    assert.match(page,/<textarea[^>]*id="community-guide-draft"[^>]*><\/textarea>/);
    assert.match(page,/class="note-actions"[^]*?<button[^>]*disabled/);
  }
});
