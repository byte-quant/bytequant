import assert from "node:assert/strict";
import test from "node:test";
import { commit, layer, MAX_LAYERS, moveLayer, readProject, resizeDesign, scaleFromCorner, serializeProject, startHistory, templates, travel } from "../app/lib/design-studio.ts";
import { designLabels } from "../app/lib/design-labels.ts";

for(const lang of ["tr","de","en","zh"])test(lang+" templates round-trip and stay editable",()=>{
  const entries=templates(lang);
  assert.equal(new Set(entries.map(d=>d.name)).size,6);
  assert.ok(designLabels(lang).save);
  for(const doc of entries){
    assert.deepEqual(readProject(serializeProject(doc)),doc);
    assert.ok(doc.layers.some(l=>l.kind==="text"));
    assert.ok(doc.layers.some(l=>l.kind!=="text"));
    for(const [w,h] of [[64,64],[4096,1080],[1080,1920]]){
      const next=resizeDesign(doc,w,h);
      assert.equal(readProject(serializeProject(next)).height,h);
      assert.ok(Math.abs(doc.layers[0].w/doc.layers[0].h-next.layers[0].w/next.layers[0].h)<1e-5);
    }
  }
});
test("a rotated corner drag preserves the opposite corner and proportions",()=>{
  const a=layer(1,"box",150,120,210,105,"#abcdef",{angle:90});
  const b=scaleFromCorner(a,-105,210);
  assert.equal(b.w,420);assert.equal(b.h,210);
  const anchor=r=>[r.x+r.w/2+r.h/2,r.y+r.h/2-r.w/2].map(Math.round);
  assert.deepEqual(anchor(b),anchor(a));
  assert.ok(scaleFromCorner(a,3000,-5000,true).w>=8);
});
test("layers reorder without mutating earlier snapshots, redo branches and history is bounded",()=>{
  const base=templates("tr")[0];
  const changed=moveLayer(base,1,1);
  assert.equal(base.layers[0].id,1);
  assert.equal(changed.layers[1].id,1);
  assert.equal(moveLayer(base,1,-1),base);
  let state=commit(startHistory(base),changed);
  assert.equal(travel(state).present,base);
  assert.equal(travel(travel(state),true).present,changed);
  state=commit(travel(state),{...base,name:"other"});
  assert.equal(state.future.length,0);
  for(let i=0;i<58;i++)state=commit(state,{...base,name:String(i)});
  assert.equal(state.past.length,40);
});
test("untrusted projects cannot introduce remote images, markup, styling or invalid geometry",()=>{
  const doc=templates("en")[0];
  for(const patch of [{paper:"url(https://example.com)"},{width:4097},{height:-12},{name:"a".repeat(100)},{layers:Array(MAX_LAYERS+1).fill(doc.layers[0])}])
    assert.throws(()=>readProject(serializeProject({...doc,...patch})));
  for(const patch of [{kind:"script"},{kind:"image",src:"https://example.com/"},{kind:"image",src:"data:image/svg+xml;base64,YQ=="},{w:-1},{angle:900},{font:5},{text:"\u0000"},{opacity:null},{color:"url(#foo)"}]){
    assert.throws(()=>readProject(serializeProject({...doc,layers:[{...doc.layers[0],...patch}]})));
  }
  const restored=readProject(serializeProject({...doc,layers:[{...doc.layers[0],onload:"bad",style:"bad"}]}));
  assert.equal(restored.layers[0].onload,undefined);
  assert.equal(restored.layers[0].style,undefined);
});
