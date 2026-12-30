import test from "node:test";
import assert from "node:assert/strict";
import { changeDesign, commit, gradientLine, headlineLayer, layer, readProject, serializeProject, snapLayer, startHistory, templates, travel } from "../app/lib/design-studio.ts";
import { designBrief, reviseDesign } from "../app/lib/design-brief.ts";

test("studio and chat interpret named gradients in order and keep title ink separate",()=>{
  for(const prompt of ["Arka planı pembe ve mavi geçişli yap","Make the background a gradient from pink to blue","Mach den Hintergrund als Verlauf von Rosa zu Blau","背景改成粉色到蓝色渐变"]){
    for(const parse of [designBrief,reviseDesign]){
      const r=parse(prompt);
      assert.equal(r.paper,"#ffc9df",prompt);
      assert.deepEqual(r.gradient,{angle:135,color:"#cee6ff"});
    }
  }
  const base=templates("tr")[0];
  for(const prompt of ["Başlığı beyaz yap, arka planı #183456 ve #101010 geçişli yap","Set the background to a #183456 #101010 gradient and make the title white","背景改成#183456到#101010渐变，标题改成白色"]){
    const doc=changeDesign(base,reviseDesign(prompt));
    assert.equal(doc.paper,"#183456",prompt);
    assert.equal(doc.gradient.color,"#101010");
    assert.equal(headlineLayer(doc).color,"#ffffff");
    assert.deepEqual(readProject(serializeProject(doc)),doc);
    const latest=changeDesign(doc,reviseDesign("Make the background green"));
    assert.equal(latest.gradient,undefined);
    assert.equal(travel(commit(startHistory(doc),latest)).present,doc);
  }
});

test("gradient directions are measured in artboard units, and invalid project data is rejected",()=>{
  const doc={...templates("en")[0],width:1920,height:1080};
  const line=gradientLine(doc,135);
  assert.ok(Math.abs(line.x2-line.x1-(line.y2-line.y1))<1e-6);
  assert.deepEqual(gradientLine(doc,0),{x1:960,y1:1080,x2:960,y2:0});
  for(const gradient of [null,{angle:0,color:"url(bad)"},{angle:366,color:"#ffffff"},{angle:"135",color:"#000000"}]){
    assert.throws(()=>readProject(serializeProject({...doc,gradient})));
  }
  const img=layer(1,"image",10,20,200,100,"#000000",{src:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",focus:2});
  assert.equal(readProject(serializeProject({...doc,layers:[img]})).layers[0].focus,2);
  for(const focus of [9,-1,2.5,"3"])assert.throws(()=>readProject(serializeProject({...doc,layers:[{...img,focus}]})));
});

test("snap against canvas and rotated neighbors within five screen pixels, excluding hidden layers",()=>{
  const neighbor=layer(1,"box",100,100,200,100,"#bbbbbb",{angle:90});
  const a=layer(2,"box",254,321,50,50,"#555555");
  const doc={...templates("tr")[0],layers:[neighbor,a]};
  assert.equal(snapLayer(doc,a,1).item.x,250);
  assert.equal(snapLayer(doc,a,2).item.x,254);
  assert.deepEqual(snapLayer({...doc,layers:[{...neighbor,hidden:true}]},a,1).guides,{});
  assert.equal(snapLayer(doc,{...a,x:4},1).guides.x,0);
  assert.equal(snapLayer(doc,{...a,x:516},1).guides.x,540);
  assert.equal(a.x,254);
});


test("a dark preset preserves visibility without changing a locked layer or an explicit ink choice",()=>{
  const base=templates("tr")[0];
  const paint={paper:"#17223f",gradient:{color:"#6452b6",angle:135}};
  const title=headlineLayer(base);
  const next=changeDesign(base,paint);
  assert.equal(headlineLayer(next).color,"#ffffff");
  const locked={...base,layers:[{...title,locked:true}]};
  assert.equal(headlineLayer(changeDesign(locked,paint)).color,title.color);
  assert.equal(headlineLayer(changeDesign(base,{...paint,titleColor:"#ffc9df"})).color,"#ffc9df");
});
