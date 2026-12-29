import assert from "node:assert/strict";
import test from "node:test";
import { shareable, transferText } from "../app/lib/tool-transfer.ts";
import { runInsightTool } from "../app/lib/insight-runtime.ts";

test("structured secrets and disguised credential names are blocked before a handoff", () => {
  for (const value of ['{"client_secret":"demo"}', 'refresh_\u200btoken=test', 'Set-Cookie: user=demo', 'eyJaaaaaaa.eyJaaaaaaaaa.a', '-----BEGIN RSA PRIVATE KEY-----']) {
    assert.equal(shareable("json", value), false);
  }
  assert.equal(shareable("json", '{"name":"example"}'), true);
});

test("a handoff is destination-bound and cleared if the browser refuses navigation", () => {
  const old = ["sessionStorage","window"].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]);
  let record, url;
  try {
    Object.defineProperty(globalThis,"sessionStorage",{configurable:true,value:{
      setItem(_,value){record=JSON.parse(value);},removeItem(){record=undefined;}
    }});
    Object.defineProperty(globalThis,"window",{configurable:true,value:{location:{assign(path){url=path;}}}});
    for(const bad of ["/ajan/", "//example.org/araclar/csv", "/en/tools/other", "/araclar/csv?data=x", "/araclar/../csv"]) {
      assert.equal(transferText("json","csv","hello",bad), false);
    }
    assert.equal(record,undefined);
    assert.equal(transferText("json","csv","hello","/en/tools/csv/"), true);
    assert.equal(url, "/en/tools/csv/#carry-"+record.id);
    assert.equal(record.value,"hello");
    window.location.assign=()=>{throw new Error("restricted");};
    assert.equal(transferText("json","agent","hello","/ajan"),false);
    assert.equal(record,undefined);
  } finally {
    for(const [key,descriptor] of old) {
      if(descriptor) Object.defineProperty(globalThis,key,descriptor);
      else delete globalThis[key];
    }
  }
});

test("the portfolio example uses a stable reference day and rejects impossible dates",()=>{
  const run = (date,day) => runInsightTool("icerik-guncellik-portfoyu-planlayici",{records:"Guide|"+date+"|2|3",capacity:"1"},"en",Date.parse(day+"T00:00:00Z")).output;
  assert.match(run("2026-12-20","2026-12-21"), /2026-12-20\D+1\D+2\D+3/);
  assert.match(run("2026-12-20","2026-12-29"), /2026-12-20\D+9\D+2\D+3/);
  assert.throws(()=>run("2026-02-30","2026-12-21"),/invalid date/);
});
