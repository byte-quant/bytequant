import { useTextSize } from "./DesignArtwork";
import { fonts, MAX_EDGE, swatches, type Layer, type Design } from "../lib/design-studio";
import type { DesignLabels } from "../lib/design-labels";

const paths = {
  templates:"M3 4h7v16H3zM14 4h7v7h-7zM14 15h7v5h-7z",
  text:"M4 7V4h16v3M12 4v16M8 20h8",
  shapes:"M3 10 8 2l5 8zM3 14h7v7H3zM21 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  photos:"M3 4h18v16H3zM3 16l5-5 5 5 3-3 5 5M14 8a1 1 0 1 0 2 0 1 1 0 0 0-2 0Z",
  layers:"m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
  canvas:"M4 2v16h18M2 6h18v16M9 6v3m5-3v3M4 13h3",
  properties:"M3 6h5m4 0h9M3 18h9m4 0h5M10 4v4M14 16v4",
  undo:"M8 5 3 10l5 5M3 10h11a6 6 0 0 1 6 6v2", redo:"m16 5 5 5-5 5m5-5H10a6 6 0 0 0-6 6v2",
  close:"m6 6 12 12M6 18 18 6",plus:"M5 12h14M12 5v14",minus:"M5 12h14",
  project:"M3 20V5h7l2 3h9v12z",download:"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  upload:"M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5",
  duplicate:"M9 9h11v12H9zM15 6V3H4v12h2",
  remove:"M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7",
  forward:"M12 20V4m-6 6 6-6 6 6",backward:"M12 4v16m-6-6 6 6 6-6",
  lock:"M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  unlock:"M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0M12 14v3",
  show:"M2 12Q12 -2 22 12 12 26 2 12ZM9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0",
  hide:"M2 12Q12 -2 22 12 12 26 2 12ZM3 3l18 18",
  rotate:"M20 11a8 8 0 1 1-2-5L20 8m0-6v6h-6",
  centerX:"M12 2v20M3 6h18v4H3zM6 14h12v4H6z",centerY:"M2 12h20M6 3h4v18H6zM14 6h4v12h-4z",
  left:"M3 6h18M3 12h12M3 18h18",center:"M3 6h18M6 12h12M3 18h18",right:"M3 6h18M9 12h12M3 18h18",
  back:"M21 12H3m7-7-7 7 7 7",effects:"M3 21 16 8l-2-2L1 19zM17 15v6m-3-3h6M6 2v6M3 5h6M19 2v4M17 4h4",
  preview:"M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5",
  guides:"M8 3v18M16 3v18M3 8h18M3 16h18",
  resize:"M5 19 19 5M9 5h10v10M15 19H5V9",
};
export type IconName = keyof typeof paths;
export function Icon({name}:{name:IconName}){
  return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round"><path d={paths[name]}/></svg>;
}

export function Action({name,label,run,disabled,pressed}:{name:IconName;label:string;run:()=>void;disabled?:boolean;pressed?:boolean}){
  return <button type="button" title={label} aria-label={label} aria-pressed={pressed} disabled={disabled} onClick={run}><Icon name={name}/></button>;
}

export function Paint({value,label,change}:{value:string;label:string;change:(v:string)=>void}){
  return <div className="ds-paint">
    <label>{label}<span>{value.toUpperCase()}<input type="color" value={value} onChange={e=>change(e.target.value)}/></span></label>
    <div>{swatches.map(color=><button type="button" key={color} aria-label={color} aria-pressed={color===value} style={{backgroundColor:color}} onClick={()=>change(color)}/>)}</div>
  </div>;
}

export function Numeric({value,label,onChange,max=MAX_EDGE,min=8}:{value:number;label:string;onChange:(n:number)=>void;max?:number;min?:number}){
  return <label>{label}<input key={value} type="number" min={min} max={max} defaultValue={Math.round(value)}
    onKeyDown={e=>{if(e.key==="Enter")e.currentTarget.blur();}}
    onBlur={e=>{const n=e.currentTarget.valueAsNumber;
      if(Number.isInteger(n)&&n>=min&&n<=max&&n!==Math.round(value)) onChange(n);
      else e.currentTarget.value=String(Math.round(value));
    }}/></label>;
}

export function Inspector({item:a,doc,c,patch,replace}:{item:Layer;doc:Design;c:DesignLabels;
  patch:(p:Partial<Layer>,group?:string)=>void;replace:()=>void}) {
  const textSize=useTextSize(a);
  function slider(key:"angle"|"opacity"|"radius"|"tracking",title:string,min:number,max:number){
    return <label className="ds-range">{title}<output>{Math.round(a[key])}{key==="angle"?"°":"%"}</output>
      <input type="range" min={min} max={max} value={a[key]} onChange={e=>patch({[key]:e.target.valueAsNumber},key)}/></label>;
  }
  return <div className="ds-inspector">
    {a.kind==="text" && <>
      <textarea rows={3} aria-label={c.text} value={a.text} maxLength={500} onChange={e=>patch({text:e.target.value},"text")}/>
      <select aria-label={c.font} value={a.font} onChange={e=>patch({font:Number(e.target.value)})}>
        {fonts.map((font,i)=><option key={font} value={i}>{font.split(",")[0]}</option>)}
      </select>
      <div className="ds-group">
        <button type="button" aria-label={c.bold} aria-pressed={a.bold} onClick={()=>patch({bold:!a.bold})}><b>B</b></button>
        <button type="button" aria-label={c.italic} aria-pressed={a.italic} onClick={()=>patch({italic:!a.italic})}><i>I</i></button>
        {(["left","center","right"] as const).map((key,i)=><Action key={key} name={key} label={c.align[i]} pressed={a.align===key} run={()=>patch({align:key})}/>)}
      </div>
      <label className="ds-range">{c.scale}<output>{Math.round(textSize)} px</output>
        <input type="range" min={8} max={Math.round(Math.min(doc.height,doc.width)*.65)}
          value={Math.round(textSize)} onChange={e=>{
            const h=a.h*e.target.valueAsNumber/textSize;
            const w=Math.max(8,Math.min(doc.width*3,a.w*h/a.h));
            patch({w,h,x:a.x+(a.w-w)/2,y:a.y+(a.h-h)/2},"scale");
          }}/>
      </label>
      {slider("tracking",c.tracking,0,30)}
    </>}
    {a.kind==="image"? <>
      <button type="button" className="ds-secondary" onClick={replace}><Icon name="photos"/>{c.replace}</button>
      <div className="ds-group">{(["contain","cover"] as const).map(f=><button type="button" key={f} aria-pressed={f===a.fit} onClick={()=>patch({fit:f})}>{c[f]}</button>)}</div>
      {a.fit==="cover"&&<div className="ds-focus">
        <span>{c.focusPoint}</span>
        <div role="group" aria-label={c.focusPoint}>
          {Array.from({length:9},(_,i)=><button type="button" key={i} aria-label={c.rows[Math.floor(i/3)]+" · "+c.positions[i%3]}
            aria-pressed={(a.focus??4)===i} onClick={()=>patch({focus:i})}><span aria-hidden="true">{"↖↑↗←●→↙↓↘"[i]}</span></button>)}
        </div>
      </div>}
    </>:<Paint label={c.color} value={a.color} change={color=>patch({color},"color")}/>}
    <div className="ds-pair">
      <Numeric label={c.width} value={a.w} max={doc.width*3} onChange={w=>patch({w})}/>
      <Numeric label={c.height} value={a.h} max={doc.height*3} onChange={h=>patch({h})}/>
    </div>
    <div className="ds-group">
      <Action name="centerX" label={c.centerX} run={()=>patch({x:(doc.width-a.w)/2})}/>
      <Action name="centerY" label={c.centerY} run={()=>patch({y:(doc.height-a.h)/2})}/>
      <Action name="rotate" label={c.rotate} run={()=>patch({angle:(a.angle+90)%360})}/>
    </div>
    {slider("opacity",c.opacity,0,100)}
    {slider("angle",c.rotate,-360,360)}
    {(a.kind==="box"||a.kind==="image")&&slider("radius",c.radius,0,50)}
  </div>;
}
