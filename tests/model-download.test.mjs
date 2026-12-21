import assert from "node:assert/strict";
import {test} from "node:test";
import {prepareModel,modelIsComplete} from "../app/lib/model-download.ts";
const model={modelUrl:"https://example.org/model",modelLibUrl:"https://example.org/engine.wasm"};
const base=model.modelUrl+"/resolve/main/";
const records=[0,1].map(i=>({dataPath:"params_shard_"+i+".bin",nbytes:4}));
function setup(t,overrides=()=>undefined) {
  const saved=new Map(),calls=[];
  const storage={open:async bucket=>({
    match:async url=>saved.get(bucket+":"+url)?.clone(),
    put:async (url,res)=>saved.set(bucket+":"+url,new Response(await res.arrayBuffer(),{headers:res.headers}))
  })};
  t.mock.method(globalThis,"fetch",async (url,options)=>{
    calls.push(url);
    assert.equal(options.credentials,"omit");
    return overrides(url,calls)??(url.endsWith("tensor-cache.json")?Response.json({records}):new Response("1234"));
  });
  return {storage,calls,saved};
}
test("Qwen downloads only incomplete files and reuses warm caches across attempts",async t=>{
  const {storage,calls,saved}=setup(t);
  const seen=[];
  assert.equal(await modelIsComplete(model,storage),false);
  await prepareModel(model,storage,p=>seen.push(p));
  assert.equal(calls.length,6);
  assert.equal(seen.at(-1),1);
  assert.deepEqual(seen,seen.slice().sort((a,b)=>a-b));
  assert.equal(await modelIsComplete(model,storage),true);
  await prepareModel(model,storage,()=>{});
  assert.equal(calls.length,6);
  for (const key of [...saved.keys()]) {
    const url=key.slice(key.indexOf(":")+1);
    if(key.endsWith(".bin"))saved.set(key,new Response("12",{headers:{"Content-Length":"2"}}));
    else saved.delete(key);
    assert.equal(await modelIsComplete(model,storage),false,key);
    calls.length=0;
    await prepareModel(model,storage,()=>{});
    assert.deepEqual(calls,[url]);
    assert.equal(await modelIsComplete(model,storage),true);
  }
});
test("Qwen retries transient errors and broken streams without restarting previous shards",async t=>{
  const {storage,calls}=setup(t,(url,list)=>{
    if (!url.endsWith(".bin") || list.filter(u=>u===url).length>1) return;
    return url.endsWith("0.bin")?new Response(null,{status:503}):new Response("12");
  });
  await prepareModel(model,storage,()=>{});
  assert.equal(await modelIsComplete(model,storage),true);
  assert.equal(calls.length,8);
});
test("Qwen rejects unsafe paths before they can be fetched",async t=>{
  const {storage,calls}=setup(t,()=>Response.json({records:[{dataPath:"https://elsewhere.example/",nbytes:1}]}));
  await assert.rejects(prepareModel(model,storage,()=>{}),/invalid-model-manifest/);
  assert.deepEqual(calls,[base+"tensor-cache.json"]);
});
test("Qwen stops on permanent missing resources",async t=>{
  const {storage,calls}=setup(t,()=>new Response(null,{status:404}));
  await assert.rejects(prepareModel(model,storage,()=>{}),/404/);
  assert.equal(calls.length,1);
});
