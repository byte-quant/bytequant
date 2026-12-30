import { memo, useId, useMemo, type PointerEvent, type Ref } from "react";
import { fonts, gradientLine, type Design, type Layer } from "../lib/design-studio";

export function useTextSize(a:Layer) {
  const lines=a.text.split("\n");
  const family=fonts[a.font];
  return useMemo(()=>{
    if(a.kind!=="text")return 1;
    const ctx=document.createElement("canvas").getContext("2d");
    if(!ctx) return 1;
    ctx.font=(a.italic?"italic ":"")+(a.bold?"700 ":"400 ")+"100px "+family;
    const longest=Math.max(1,...a.text.split("\n").map(line=>ctx.measureText(line).width+line.length*a.tracking));
    return Math.min(a.h/(1.08*lines.length),a.w*99/longest);
  },[a.kind,a.h,a.w,a.text,a.italic,a.bold,a.tracking,lines.length,family]);
}

function Lettering({item:a}:{item:Layer}) {
  const lines=a.text.split("\n");
  const family=fonts[a.font];
  const size=useTextSize(a);
  return <text fill={a.color} fontFamily={family} fontWeight={a.bold?700:400} fontStyle={a.italic?"italic":"normal"}
    fontSize={size} letterSpacing={size*a.tracking/100} textAnchor={a.align==="left"?"start":a.align==="right"?"end":"middle"} xmlSpace="preserve">
    {lines.map((line,i)=><tspan key={i} x={a.align==="left"?0:a.align==="right"?a.w:a.w/2}
      y={a.h/2+size*((i-(lines.length-1)/2)*1.08+.34)}>{line}</tspan>)}
  </text>;
}
function Mark({item:a}:{item:Layer}) {
  const clip=useId().replace(/:/g,"");
  const r=Math.min(a.w,a.h)*a.radius/100;
  if(a.kind==="text") return <Lettering item={a}/>;
  if(a.kind==="image") return <>
    <defs><clipPath id={clip}><rect width={a.w} height={a.h} rx={r}/></clipPath></defs>
    <image href={a.src} width={a.w} height={a.h} clipPath={"url(#"+clip+")"} preserveAspectRatio={a.fit==="cover"?"x"+["Min","Mid","Max"][(a.focus??4)%3]+"Y"+["Min","Mid","Max"][Math.floor((a.focus??4)/3)]+" slice":"xMidYMid meet"}/>
  </>;
  if(a.kind==="box") return <rect width={a.w} height={a.h} rx={r} fill={a.color}/>;
  return <g transform={"scale("+a.w/100+" "+a.h/100+")"} fill={a.color}>
    {a.kind==="disc" && <circle cx="50" cy="50" r="50"/>}
    {a.kind==="arch" && <path d="M0 100V50a50 50 0 1 1 100 0v50Z"/>}
    {a.kind==="diamond" && <path d="M50 0 100 50 50 100 0 50Z"/>}
    {a.kind==="star" && <path d="M50 0 62 36 100 36 69 60 81 97 50 74 19 97 31 60 0 36 38 36Z"/>}
    {a.kind==="spark" && <path d="M50 0Q53 47 100 50Q53 53 50 100Q47 53 0 50Q47 47 50 0Z"/>}
    {a.kind==="ring" && <circle cx="50" cy="50" r="43" fill="none" stroke={a.color} strokeWidth="14"/>}
    {a.kind==="wave" && <path d="M0 32Q10 -16 20 32T40 32T60 32T80 32T100 32V68Q90 20 80 68T60 68T40 68T20 68T0 68Z"/>}
    {a.kind==="hills" && <path d="M0 24Q17 55 36 32T66 10Q80 -1 100 7V100H0Z"/>}
    {a.kind==="flower" && Array.from({length:10},(_,i)=><ellipse key={i} cx="50" cy="28" rx="13" ry="28" transform={"rotate("+i*36+" 50 50)"}/>)}
    {a.kind==="sun" && <>{Array.from({length:18},(_,i)=><path key={i} d="M47 32 50 0 53 32Z" transform={"rotate("+i*20+" 50 50)"}/>)}<circle cx="50" cy="50" r="20"/></>}
    {a.kind==="record" && <>
      <circle cx="50" cy="50" r="50"/>
      {Array.from({length:10},(_,i)=><circle key={i} cx="50" cy="50" r={22+2.7*i} fill="none" stroke="white" strokeOpacity=".21" strokeWidth=".32"/>)}
      <path d="M22 12Q32 4 50 3L50 50Z M78 88Q68 96 50 97L50 50Z" fill="white" opacity=".12"/>
      <circle cx="50" cy="50" r="17" fill="#ffe562"/><circle cx="50" cy="50" r="3"/>
    </>}
  </g>;
}

const PaintedLayer=memo(function PaintedLayer({item:a}:{item:Layer}){
  return <g opacity={a.opacity/100} transform={"translate("+a.x+" "+a.y+") rotate("+a.angle+" "+a.w/2+" "+a.h/2+")"}>
    <Mark item={a}/>
  </g>;
});

export function Artwork({doc,svgRef,onPick,onEdit}:{doc:Design;svgRef?:Ref<SVGSVGElement>;
  onPick?:(event:PointerEvent<SVGGElement>,a:Layer)=>void;onEdit?:(a:Layer)=>void}) {
  const id="paper"+useId().replace(/[^a-z0-9_-]/giu,"");
  return <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" width={doc.width} height={doc.height}
    viewBox={"0 0 "+doc.width+" "+doc.height} aria-hidden="true" className="ds-art">
    {doc.gradient&&<defs><linearGradient id={id} gradientUnits="userSpaceOnUse" {...gradientLine(doc,doc.gradient.angle)}>
      <stop stopColor={doc.paper}/><stop offset="1" stopColor={doc.gradient.color}/>
    </linearGradient></defs>}
    <rect width="100%" height="100%" fill={doc.gradient?"url(#"+id+")":doc.paper}/>
    {doc.layers.filter(item=>!item.hidden).map(a=><g key={a.id}
      data-layer={onPick?a.id:undefined} pointerEvents={a.locked?"none":undefined}
      onPointerDown={onPick?e=>onPick(e,a):undefined} onDoubleClick={()=>onEdit?.(a)}>
      <PaintedLayer item={a}/>
      {onPick && !a.locked && <rect data-hit="" x={a.x} y={a.y} width={a.w} height={a.h} fill="transparent"
        transform={"rotate("+a.angle+" "+(a.x+a.w/2)+" "+(a.y+a.h/2)+")"}/>}
    </g>)}
  </svg>;
}
