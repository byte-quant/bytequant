"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as DragEvent, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { type Locale } from "../lib/site";
import { designLabels } from "../lib/design-labels";
import type { StudioLaunch } from "./AgentVisualStudioLoader";
import { designBrief } from "../lib/design-brief";
import { personalizedDesign, changeDesign, palettes, recolorDesign, commit, constrain, ink, layer, MAX_LAYERS, MAX_PROJECT, moveLayer, nextId, readProject,
  resizeDesign, scaleFromCorner, shapes, snapLayer, startHistory, templates, travel, type Design, type Kind, type Layer } from "../lib/design-studio";
import { exportDesign, importPhoto, verifyImages, type Output } from "../lib/design-files";
import { StudioAssistant } from "./StudioAssistant";
import { LineIcon } from "./LineIcon";
import { Artwork } from "./DesignArtwork";
import { Action, Icon, Inspector, Paint } from "./DesignControls";
import "./DesignStudio.css";

type Props=StudioLaunch & { startWithTools:boolean;
  Tools:ComponentType<{locale:Locale;initialCommand?:string;initialFile?:File|null;onInsert:(blob:Blob)=>void}> };
const tabs=["templates","text","shapes","photos","layers","canvas"] as const;
type Tab=typeof tabs[number]|"properties"|"assistant";
const sizes=[[1080,1080],[1080,1350],[1080,1920],[1920,1080],[1200,630]];
type Gesture = {type:"move"|"resize"|"rotate";pointer:number;start:Design;a:Layer;x:number;y:number;scale:number;rotation:number};
const patchLayer=(doc:Design,item:Layer)=>({...doc,layers:doc.layers.map(a=>a.id===item.id?item:a)});

export function DesignStudio({locale,startWithTools,onClose,session,revision,Tools,initialCommand,initialFile}:Props) {
  const c=designLabels(locale);
  const choices=useMemo(()=>templates(locale),[locale]);
  const [history,setHistory]=useState(()=>{
    const base=session?.history??startHistory(choices[0]);
    if(revision)return session?commit(base,changeDesign(base.present,revision)):
      startHistory(personalizedDesign(choices[0],revision));
    if(!startWithTools&&initialCommand){
      const brief=designBrief(initialCommand);
      const design=personalizedDesign(choices[brief.template],brief);
      return session?commit(base,design):startHistory(design);
    }
    return base;
  });
  const doc=history.present;
  const [selection,select]=useState<number|null>(null);
  const item=doc.layers.find(a=>a.id===selection);
  const editable=item&&!item.locked&&!item.hidden?item:undefined;
  const [tab,setTab]=useState<Tab>("templates");
  const [menu,setMenu]=useState<"project"|"download"|null>(null);
  const [showTools,setShowTools]=useState(startWithTools);
  const [zoom,setZoom]=useState(1);
  const [snap,setSnap]=useState(true);
  const [guides,setGuides]=useState<{x?:number;y?:number}>({});
  const [previewing,setPreviewing]=useState(false);
  const preview=useRef<HTMLDialogElement>(null);
  const paint=doc.gradient?"linear-gradient("+doc.gradient.angle+"deg,"+doc.paper+","+doc.gradient.color+")":doc.paper;
  const [active,setActive]=useState(false);
  const [notice,message]=useState(revision&&session&&history.present===session.history.present?c.blocked:"");
  const [busy,setBusy]=useState(false);
  const [view,setView]=useState({w:400,h:400});
  const [folded,setFolded]=useState(false);
  const saved=useRef(session?.saved??choices[0]);
  const textLayers=doc.layers.filter(a=>a.kind==="text"&&!a.hidden).map(a=>a.text).join("\n").trim();
  const dialog=useRef<HTMLDialogElement>(null);
  const viewport=useRef<HTMLDivElement>(null);
  const stage=useRef<HTMLElement>(null);
  const artwork=useRef<SVGSVGElement>(null);
  const photo=useRef<HTMLInputElement>(null);
  const project=useRef<HTMLInputElement>(null);
  const replaceId=useRef<number|null>(null);
  const gesture=useRef<Gesture|null>(null);
  const group=useRef("");
  const scale=Math.max(.001,Math.min((view.w-64)/doc.width,(view.h-64)/doc.height))*zoom;
  const width=Math.round(doc.width*scale),height=Math.round(doc.height*scale);

  useEffect(()=>{
    const element=dialog.current!;
    const focus=document.activeElement;
    element.showModal();
    return ()=>{element.close();if(focus instanceof HTMLElement)focus.focus({preventScroll:true});};
  },[]);
  useEffect(()=>{
    const node=viewport.current;
    if(!node) return;
    const observer=new ResizeObserver(([entry])=>setView({w:entry.contentRect.width,h:entry.contentRect.height}));
    observer.observe(node);
    return ()=>observer.disconnect();
  },[showTools]);
  useEffect(()=>{
    const node=viewport.current;
    if(node)node.scrollTo((node.scrollWidth-node.clientWidth)/2,(node.scrollHeight-node.clientHeight)/2);
  },[width,height,showTools]);
  useEffect(()=>{
    function guard(e:BeforeUnloadEvent){
      if(history.present!==saved.current){e.preventDefault();e.returnValue=true;}
    }
    window.addEventListener("beforeunload",guard);
    return ()=>window.removeEventListener("beforeunload",guard);
  },[history.present]);

  function exit(){
    if(busy)return;
    if(menu){setMenu(null);return;}
    if(showTools&&!startWithTools){setShowTools(false);return;}
    onClose(session||doc!==choices[0]||history.future.length?{history,saved:saved.current,preview:<Artwork doc={doc}/>}:null);
  }
  function change(next:Design,key="") {
    const merge=key!==""&&key===group.current;
    group.current=key;
    setHistory(prev=>merge?{...prev,present:next,future:[]}:commit(prev,next));
  }
  function undo(redo=false){
    if(active||busy)return;
    group.current="";
    setHistory(prev=>travel(prev,redo));
    select(null);if(tab==="properties")setTab("layers");
  }
  function choose(next:Tab){
    setTab(next);setMenu(null);setFolded(false);
  }
  function inspect(a:Layer,focus=false){
    select(a.id);
    if(a.locked||a.hidden)return;
    choose("properties");
    if(focus&&a.kind==="text")requestAnimationFrame(()=>dialog.current?.querySelector("textarea")?.select());
  }
  function patch(values:Partial<Layer>,key=""){
    if(editable)change(patchLayer(doc,constrain({...editable,...values},doc)),key?editable.id+key:"");
  }
  function insert(a:Layer){
    if(doc.layers.length>=MAX_LAYERS||doc.layers.reduce((n,x)=>n+x.src.length,a.src.length)>MAX_PROJECT-200000){
      message(c.full);return;
    }
    change({...doc,layers:[...doc.layers,a]});inspect(a,a.kind==="text");
  }
  function add(kind:Kind,text="",size=.18){
    const short=Math.min(doc.width,doc.height);
    const w=kind==="text"?doc.width*.76:short*.36,h=kind==="text"?short*size:w;
    insert(layer(nextId(doc),kind,(doc.width-w)/2,(doc.height-h)/2,w,h,kind==="text"?ink:"#7042ed",{text,bold:size>.09,align:"center"}));
  }
  function duplicate(){
    if(editable)insert(constrain({...editable,id:nextId(doc),x:editable.x+doc.width*.04,y:editable.y+doc.height*.04},doc));
  }
  function remove(){
    if(!editable)return;
    change({...doc,layers:doc.layers.filter(a=>a.id!==editable.id)});
    select(null);choose("layers");
  }
  function replaceDesign(next:Design) {
    change(next);setZoom(1);select(null);setMenu(null);choose("templates");
  }
  function pickImage(replace=false){
    replaceId.current=replace?selection:null;
    photo.current?.click();
  }
  async function loadPhoto(file:Blob,replace:number|null,internal=false){
    if(busy)return;
    setBusy(true);message("");
    try {
      const img=await importPhoto(file,internal);
      if(internal&&startWithTools&&!session&&doc===choices[0]){
        const width=Math.max(64,img.width),height=Math.max(64,img.height);
        const a=layer(1,"image",0,0,width,height,ink,{src:img.src,fit:"contain"});
        const next={width,height,paper:"#ffffff",name:c.photos,layers:[a]};
        await verifyImages(next);
        change(next);setShowTools(false);inspect(a);return;
      }
      const ratio=Math.min(.75*doc.width/img.width,.75*doc.height/img.height);
      const w=img.width*ratio,h=img.height*ratio;
      const a=layer(nextId(doc),"image",(doc.width-w)/2,(doc.height-h)/2,w,h,ink,{src:img.src});
      const next=replace!==null&&editable?patchLayer(doc,{...editable,src:img.src}):{...doc,layers:[...doc.layers,a]};
      if(next.layers.length>MAX_LAYERS || next.layers.reduce((n,x)=>n+x.src.length,0)>MAX_PROJECT-200000){
        message(c.full);return;
      }
      await verifyImages(next);
      change(next);setShowTools(false);inspect(replace!==null&&editable?editable:a);
    }catch{message(c.fileError);}
    finally{setBusy(false);}
  }
  async function openProject(file:File){
    if(busy)return;
    setBusy(true);message("");
    try{
      if(file.size>MAX_PROJECT)throw Error("size");
      const next=readProject(await file.text());
      await verifyImages(next);
      replaceDesign(next);
      saved.current=next;
    }catch{message(c.projectError);}
    finally{setBusy(false);}
  }
  async function download(format:Output){
    if(!artwork.current||busy)return;
    setMenu(null);message("");setBusy(true);
    try{
      await exportDesign(doc,artwork.current,format);
      if(format==="bqdesign")saved.current=doc;
    }catch{message(c.exportError);}
    finally{setBusy(false);}
  }
  function start(e:DragEvent,a:Layer,type:Gesture["type"]){
    if(gesture.current||e.button!==0||a.hidden||a.locked||busy)return;
    e.stopPropagation();
    const rect=artwork.current!.getBoundingClientRect();
    const k=rect.width/doc.width;
    const rotation=Math.atan2(e.clientY-rect.top-(a.y+a.h/2)*k,e.clientX-rect.left-(a.x+a.w/2)*k);
    gesture.current={pointer:e.pointerId,type,start:doc,a,x:e.clientX,y:e.clientY,scale:k,rotation};
    e.currentTarget.setPointerCapture(e.pointerId);
    group.current="";
    select(a.id);setActive(true);
  }
  function move(e:DragEvent){
    const g=gesture.current;
    if(!g||g.pointer!==e.pointerId)return;
    const dx=(e.clientX-g.x)/g.scale,dy=(e.clientY-g.y)/g.scale;
    const {a}=g;
    let next={...a,x:a.x+dx,y:a.y+dy};
    if(g.type==="resize")next=scaleFromCorner(a,dx,dy,e.shiftKey);
    else if(g.type==="rotate"){
      const r=artwork.current!.getBoundingClientRect();
      const angle=Math.atan2(e.clientY-r.top-(a.y+a.h/2)*g.scale,e.clientX-r.left-(a.x+a.w/2)*g.scale);
      const step=e.shiftKey?15:1;
      next={...a,angle:Math.round((a.angle+(angle-g.rotation)*180/Math.PI)/step)*step%360};
    }else if(snap&&!e.altKey){
      const aligned=snapLayer(g.start,next,g.scale);
      next=aligned.item;
      setGuides(aligned.guides);
    }else setGuides({});
    setHistory(prev=>({...prev,present:patchLayer(g.start,constrain(next,g.start))}));
  }
  function end(e:DragEvent,cancel=false){
    const g=gesture.current;
    if(!g||g.pointer!==e.pointerId)return;
    gesture.current=null;setActive(false);setGuides({});
    const moved=Math.hypot(e.clientX-g.x,e.clientY-g.y)>2;
    setHistory(prev=>{
      const base={...prev,present:g.start};
      return cancel||!moved?base:commit(base,prev.present);
    });
    if(!cancel&&g.type==="move"&&(!folded||!moved))inspect(g.a);
  }
  function keypress(e:React.KeyboardEvent){
    if(showTools||busy||active||preview.current?.open)return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){
      e.preventDefault();void download("bqdesign");return;
    }
    if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||e.target instanceof HTMLSelectElement)return;
    const key=e.key.toLowerCase();
    if(e.metaKey||e.ctrlKey){
      if(!["z","y","d"].includes(key))return;
      e.preventDefault();
      if(key==="d")duplicate();
      else undo(key==="y"||e.shiftKey);
    }else if(editable){
      if(["backspace","delete"].includes(key)){e.preventDefault();remove();}
      if(["arrowright","arrowleft","arrowdown","arrowup"].includes(key)){
        e.preventDefault();const step=e.shiftKey?10:1;
        patch({x:editable.x+(key==="arrowleft"?-step:key==="arrowright"?step:0),
          y:editable.y+(key==="arrowup"?-step:key==="arrowdown"?step:0)},"move");
      }
    }
  }
  function layerName(a:Layer){
    if(a.kind==="image")return c.photos;
    if(a.kind==="text")return a.text.trim()||c.text;
    return c.shapesList[shapes.indexOf(a.kind)];
  }
  function pane(){
    if(tab==="assistant")return <StudioAssistant doc={doc} choices={choices} locale={locale} apply={next=>{
      change(next);select(null);setZoom(1);
      stage.current?.focus({preventScroll:true});
    }}/>;
    if(tab==="properties"&&editable) return <Inspector c={c} item={editable} doc={doc} patch={patch} replace={()=>pickImage(true)}/>;
    if(tab==="templates")return <>
      <button type="button" className="ds-secondary" onClick={()=>replaceDesign({...doc,name:c.blank,paper:"#ffffff",gradient:undefined,layers:[]})}><Icon name="plus"/>{c.blank}</button>
      <section className="ds-palettes" aria-label={c.palettes}>
        <h3>{c.palettes}</h3>
        <div>{palettes.map(p=><button key={p.name} type="button" aria-label={c.paletteNames[p.name]}
          title={c.paletteNames[p.name]} onClick={()=>change(recolorDesign(doc,p))}>
          {p.colors.map(color=><i key={color} style={{background:color}}/>)}
        </button>)}</div>
      </section>
      <h3>{c.designs}</h3>
      <div className="ds-templates">{choices.map(choice=><button type="button" key={choice.name} onClick={()=>replaceDesign(choice)}>
        <span><Artwork doc={choice}/></span><b>{choice.name}</b><small>{choice.width} × {choice.height}</small>
      </button>)}</div>
      <p>{c.templateHint}</p>
    </>;
    if(tab==="text")return <div className="ds-type">{[c.headline,c.subtitle,c.body].map((v,i)=>
      <button type="button" key={i} onClick={()=>add("text",v,[.18,.12,.075][i])}>{v}</button>)}</div>;
    if(tab==="shapes")return <div className="ds-shapes">{shapes.map((kind,i)=>
      <button type="button" key={kind} aria-label={c.shapesList[i]} title={c.shapesList[i]} onClick={()=>add(kind)}>
        <Artwork doc={{width:100,height:100,paper:"#f4f5fb",name:"",layers:[layer(1,kind,11,11,78,78,["#6748e5","#e65b41","#228978"][i%3])]}}/>
      </button>)}</div>;
    if(tab==="photos")return <>
      <button type="button" className="ds-primary" onClick={()=>pickImage()}><Icon name="upload"/>{c.upload}</button>
      <p>{c.uploadHint}</p>
      <button type="button" className="ds-secondary" onClick={()=>setShowTools(true)}><Icon name="effects"/>{c.effects}</button>
      <p>{c.effectHint}</p>
    </>;
    if(tab==="canvas")return <>
      <div className="ds-group ds-fill-mode" role="group" aria-label={c.background}>
        <button type="button" aria-pressed={!doc.gradient} onClick={()=>doc.gradient&&change({...doc,gradient:undefined})}>{c.solid}</button>
        <button type="button" aria-pressed={!!doc.gradient} onClick={()=>!doc.gradient&&change({...doc,gradient:{color:doc.paper==="#7042ed"?"#ffc9df":"#7042ed",angle:135}})}>{c.gradient}</button>
      </div>
      {doc.gradient&&<div className="ds-ramps">{[
        ["#fff0cf","#fc8a88"],["#cafaf2","#afbcff"],["#17223f","#6452b6"],["#082e3d","#177467"]
      ].map(([paper,color])=><button key={paper} type="button" aria-label={paper+" → "+color}
        style={{background:"linear-gradient(135deg,"+paper+","+color+")"}} onClick={()=>change(changeDesign(doc,{paper,gradient:{color,angle:135}}))}/>)}</div>}
      <Paint label={doc.gradient?c.startColor:c.background} value={doc.paper} change={paper=>change({...doc,paper},"paper")}/>
      {doc.gradient&&<>
        <Paint label={c.endColor} value={doc.gradient.color} change={color=>change({...doc,gradient:{color,angle:doc.gradient!.angle}},"end-color")}/>
        <label className="ds-range">{c.direction}<output>{doc.gradient.angle}°</output>
          <input type="range" min="0" max="360" value={doc.gradient.angle} onChange={e=>change({...doc,gradient:{angle:e.target.valueAsNumber,color:doc.gradient!.color}},"gradient-angle")}/>
        </label>
      </>}
      <form key={doc.width+"x"+doc.height} onSubmit={e=>{
        e.preventDefault();const form=new FormData(e.currentTarget);
        change(resizeDesign(doc,Number(form.get("width")),Number(form.get("height"))));setZoom(1);
      }}>
        <div className="ds-pair">{(["width","height"] as const).map(k=>
          <label key={k}>{c[k]}<input required type="number" name={k} min="64" max="4096" defaultValue={doc[k]}/></label>)}</div>
        <button type="submit" className="ds-primary">{c.apply}</button>
      </form>
      <div className="ds-sizes">{sizes.map(([w,h],i)=><button type="button" key={i} aria-pressed={doc.width===w&&doc.height===h}
        onClick={()=>{change(resizeDesign(doc,w,h));setZoom(1);}}>
        {c.presets[i]}<small>{w} × {h}</small></button>)}</div>
    </>;
    return <div className="ds-layers">{!doc.layers.length&&<p>{c.noLayers}</p>}
      {doc.layers.slice().reverse().map(a=><div key={a.id} data-selected={a.id===selection}>
        <button type="button" title={layerName(a)} onClick={()=>select(a.id)}>
          <Icon name={a.kind==="text"?"text":a.kind==="image"?"photos":"shapes"}/><span>{layerName(a)}</span>
        </button>
        <Action name={a.hidden?"hide":"show"} label={a.hidden?c.show:c.hide} run={()=>change(patchLayer(doc,{...a,hidden:!a.hidden}))}/>
        <Action name={a.locked?"lock":"unlock"} label={a.locked?c.unlock:c.lock} run={()=>change(patchLayer(doc,{...a,locked:!a.locked}))}/>
      </div>)}
    </div>;
  }
  const current=tab==="properties"&&!editable?"layers":tab;
  const back=()=>setShowTools(false);
  return createPortal(<dialog className="ds" ref={dialog} aria-label={c.title} onCancel={e=>{e.preventDefault();exit();}}
    onKeyDown={keypress} onPointerDown={()=>{group.current="";}} onBlur={()=>{group.current="";}}
    onDragOver={e=>e.preventDefault()} onDrop={e=>{
      e.preventDefault();
      const file=e.dataTransfer.files[0];
      if(file&&!showTools)void loadPhoto(file,null);
    }}>
    <div className="ds-layout" data-folded={folded} inert={busy}>
      <header className="ds-head">
        <span className="ds-brand"><Icon name="layers"/><b>{c.title}</b></span>
        {!showTools&&<>
          <Action name="project" label={c.project} run={()=>setMenu(menu==="project"?null:"project")}/>
          <input aria-label={c.name} maxLength={80} value={doc.name} onChange={e=>change({...doc,name:e.target.value},"name")}/>
          <Action name="undo" label={c.undo} disabled={!history.past.length} run={()=>undo()}/>
          <Action name="redo" label={c.redo} disabled={!history.future.length} run={()=>undo(true)}/>
          <button type="button" className="ds-export" aria-label={c.download} onClick={()=>setMenu(menu==="download"?null:"download")}>
            <Icon name="download"/><span>{c.download}</span></button>
        </>}
        {showTools&&<button type="button" className="ds-back" onClick={back}><Icon name="back"/>{c.back}</button>}
        {showTools?<Action name="close" label={c.close} run={exit}/>:
          <button type="button" className="ds-to-chat" aria-label={c.chat} title={c.chat} onClick={exit}>
            <Icon name="back"/><span>{c.chat}</span>
          </button>}
      </header>
      {menu&&<>
        <div className="ds-overlay" onClick={()=>setMenu(null)}/>
        <div className={"ds-menu ds-"+menu}>
          <strong>{c[menu]}</strong>
          {menu==="download"&&<div>{(["png","jpg","svg","pdf"] as const).map(format=>
            <button type="button" key={format} onClick={()=>void download(format)}>{format.toUpperCase()}<Icon name="download"/></button>)}</div>}
          <button type="button" onClick={()=>void download("bqdesign")}><Icon name="download"/>{c.save}</button>
          {menu==="project"&&<button type="button" onClick={()=>{setMenu(null);project.current?.click();}}><Icon name="project"/>{c.load}</button>}
          {menu==="project"&&textLayers&&<button type="button" onClick={()=>{
            onClose({history,saved:saved.current,preview:<Artwork doc={doc}/>},textLayers);
          }}><LineIcon name="spark"/>{c.sendText}</button>}
          <p>{c.local}</p>
        </div>
      </>}
      {showTools?<div className="ds-tools"><Tools locale={locale} initialCommand={initialCommand} initialFile={initialFile} onInsert={blob=>void loadPhoto(blob,null,true)}/></div>:<>
        <nav className="ds-tabs" aria-label={c.title}>
          {tabs.map(t=><button key={t} type="button" aria-pressed={current===t&&!folded} onClick={()=>current===t&&!folded?setFolded(true):choose(t)}>
            <Icon name={t}/><span>{c[t]}</span></button>)}
        </nav>
        <aside className="ds-panel" hidden={folded}>
          <div className="ds-panel-heading"><h2>{c[current]}</h2>
            {current!=="assistant"?<button type="button" className="ds-talk" onClick={()=>choose("assistant")}>
              <LineIcon name="spark"/>{c.assistant}</button>:
              <button type="button" className="ds-talk" onClick={()=>choose("templates")}><Icon name="back"/>{c.templates}</button>}
            <Action name="close" label={c.close} run={()=>setFolded(true)}/></div>
          <div className="ds-fields" key={current}>{pane()}</div>
        </aside>
        <section className="ds-stage" ref={stage} tabIndex={-1} aria-label={c.canvas}>
          <div className="ds-bar">
            {editable?<>
              <Action name="properties" label={c.properties} run={()=>inspect(editable,true)}/>
              <Action name="duplicate" label={c.duplicate} run={duplicate}/>
              <Action name="backward" label={c.backward} disabled={doc.layers[0]===editable} run={()=>change(moveLayer(doc,editable.id,-1))}/>
              <Action name="forward" label={c.forward} disabled={doc.layers.at(-1)===editable} run={()=>change(moveLayer(doc,editable.id,1))}/>
              <Action name="lock" label={c.lock} run={()=>{change(patchLayer(doc,{...editable,locked:true}));choose("layers");}}/>
              <Action name="remove" label={c.remove} run={remove}/>
            </>:<>
              <button type="button" onClick={()=>choose("canvas")}><i style={{background:paint}}/>{doc.width} × {doc.height}</button>
              {(current!=="photos"||folded)&&<button type="button" onClick={()=>setShowTools(true)}><Icon name="effects"/>{c.effects}</button>}
            </>}
          </div>
          <div className="ds-viewport" ref={viewport} onPointerDown={()=>{select(null);if(tab==="properties")setTab("layers");}}
            onPointerMove={move} onPointerUp={e=>end(e)} onPointerCancel={e=>end(e,true)} onLostPointerCapture={e=>end(e,true)}>
            <div className="ds-mat">
              <div className="ds-page" style={{width,height}}>
                <Artwork doc={doc} svgRef={artwork} onPick={(e,a)=>start(e,a,"move")} onEdit={a=>inspect(a,true)}/>
                {editable&&<div className="ds-selection" style={{left:editable.x*scale,top:editable.y*scale,width:editable.w*scale,
                  height:editable.h*scale,transform:"rotate("+editable.angle+"deg)"}}>
                  <button type="button" className="ds-resize" aria-label={c.resize} onPointerDown={e=>start(e,editable,"resize")} onClick={e=>{if(e.detail===0)inspect(editable);}}><Icon name="resize"/></button>
                  <button type="button" className="ds-rotate" aria-label={c.rotate} onPointerDown={e=>start(e,editable,"rotate")} onClick={e=>{if(e.detail===0)patch({angle:(editable.angle+15)%360});}}><Icon name="rotate"/></button>
                </div>}
                {guides.x!==undefined&&<i className="ds-guide-x" style={{left:guides.x*scale}}/>}
                {guides.y!==undefined&&<i className="ds-guide-y" style={{top:guides.y*scale}}/>}
              </div>
            </div>
          </div>
          <div className="ds-zoom">
            <Action name="guides" label={c.snap} pressed={snap} run={()=>setSnap(!snap)}/>
            <Action name="preview" label={c.preview} run={()=>{setPreviewing(true);preview.current?.showModal();}}/>
            <Action name="minus" label={c.zoomOut} disabled={zoom<=.5} run={()=>setZoom(zoom-.25)}/>
            <button type="button" onClick={()=>setZoom(1)}>{Math.round(zoom*100)}% · {c.contain}</button>
            <Action name="plus" label={c.zoomIn} disabled={zoom>=3} run={()=>setZoom(zoom+.25)}/>
          </div>
        </section>
      </>}
      <input ref={photo} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={e=>{
        const file=e.target.files?.[0];e.target.value="";if(file)void loadPhoto(file,replaceId.current);
      }}/>
      <input ref={project} type="file" hidden accept=".bqdesign,application/json" onChange={e=>{
        const file=e.target.files?.[0];e.target.value="";if(file)void openProject(file);
      }}/>
    </div>
    <dialog className="ds-preview" ref={preview} onClose={()=>setPreviewing(false)} aria-label={c.preview} onCancel={e=>e.stopPropagation()}>
      <Action name="close" label={c.close} run={()=>preview.current?.close()}/>
      {previewing&&<Artwork doc={doc}/>}
    </dialog>
    {busy&&<div className="ds-busy" role="status">{c.working}</div>}
    {notice&&<div className="ds-notice" role="alert">{notice}<Action name="close" label={c.close} run={()=>message("")}/></div>}
  </dialog>,document.body);
}
