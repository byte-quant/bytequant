import { Fragment, useState } from "react";
import type { Locale } from "../lib/site";
import { AgentIcon } from "./AgentIcon";

function CodeSample({text,lang,locale}:{text:string;lang:string;locale:Locale}){
  const [state,setState]=useState<"copy"|"done"|"manual">("copy");
  const labels={
    tr:["Kodu kopyala","Kopyalandı","Kodu seçip kopyala"],
    en:["Copy code","Copied","Select and copy the code"],
    de:["Code kopieren","Kopiert","Code markieren und kopieren"],
    zh:["复制代码","已复制","请选中并复制代码"]
  }[locale];
  return <div className="agent-code">
    <div><span>{/^[a-z0-9+#.-]{1,20}$/iu.test(lang)?lang:""}</span>
      <button type="button" onClick={async()=>{
        try{await navigator.clipboard.writeText(text);setState("done");}
        catch{setState("manual");}
        window.setTimeout(()=>setState("copy"),2000);
      }}><AgentIcon name={state==="done"?"check":"copy"}/>{labels[state==="copy"?0:state==="done"?1:2]}</button></div>
    <pre tabIndex={0}><code>{text}</code></pre>
  </div>;
}

// Render a small subset of plain-text formatting. Untrusted HTML, links,
// actions and images are never interpreted by the renderer.
function inline(text:string){
  return text.split(/(\*\*[^*\n]{1,300}\*\*|\x60[^\x60\n]{1,300}\x60)/gu).map((part,i)=>
    part.startsWith("**") && part.endsWith("**") && part.length>4 ? <strong key={i}>{part.slice(2,-2)}</strong> :
      part.startsWith("\x60") && part.endsWith("\x60") && part.length>2 ? <code key={i}>{part.slice(1,-1)}</code> :
        <Fragment key={i}>{part}</Fragment>);
}
const cells=(line:string)=>line.trim().replace(/^\||\|$/gu,"").split("|").map(value=>value.trim());
const bullet=/^\s*(?:[-*•]|\d{1,3}[.)])\s+(.+)/u;
export function AgentText({text,locale,fast=false}:{text:string;locale:Locale;fast?:boolean}){
  if(fast && text.length<1800 && text.includes("\n")){
    const lines=text.split("\n");
    const [heading,amounts,...steps]=text.split("\n\n");
    if (/ · \d+\s*(?:kişilik|servings?|Portionen?|人份)$/u.test(heading) && amounts && steps.length)
      return <div className="ai-recipe"><strong>{heading}</strong><p>{amounts}</p>
        <ol>{steps.map((step,i)=><li key={i}>{step}</li>)}</ol></div>;
    const schedule=lines.map(line=>line.match(/^(\d{1,3}–\d{1,3} (?:dk|min|Min\.|分钟)) · (.+)$/u));
    if(schedule.every(row=>row!==null))return <ol className="ai-time-plan">{schedule.map((row,i)=>
      <li key={i}><b>{row[1]}</b><span>{row[2]}</span></li>)}</ol>;
    const values=lines.map(line=>line.match(/^([^\d·=][^·=]{0,31}) · ([\d−].*)$/u));
    if(values.every(row=>row!==null))return <dl className="ai-cost-rows">{values.map((row,i)=>
      <div key={i}><dt>{row[1]}</dt><dd>{row[2]}</dd></div>)}</dl>;
    if(values[0] && values.at(-1) && lines.slice(1,-1).every(row=>/ × .+ = /u.test(row)))
      return <div className="ai-price-steps"><strong>{lines[0]}</strong>{lines.slice(1,-1).map((line,i)=>
        <span key={i}>{line}</span>)}<b>{lines.at(-1)}</b></div>;
  }
  // Numerical answers keep the full equation and the original decimal conventions.
  const equation=fast && text.split("\n")[0].match(/^([\d\s,.+×*÷/−%()°²³€₺$\p{L}-]{1,80})\s*([=≈])\s*([−+\d-][\d\s,.%°²³€₺$\p{L}/-]{0,38})$/u);
  if(equation && /\d/u.test(equation[1])){
    const note=text.slice(equation[0].length).trim();
    return <div className="agent-equation"><p>{equation[1].trim()} {equation[2]} <strong>{equation[3]}</strong></p>
      {note && <p>{note}</p>}</div>;
  }
  if(fast && !/^\s*(?:\x60{3}|\||#{1,4} )/mu.test(text) && !/^\s*(?:[-*•]|\d{1,3}[.)])\s+/mu.test(text)) return <p>{text}</p>;
  const lines=text.split("\n");
  const blocks=[];
  for(let i=0;i<lines.length;i++){
    const line=lines[i];
    if(!line.trim()) continue;
    if(line.startsWith("\x60\x60\x60")){
      const start=++i;
      while(i<lines.length && !lines[i].startsWith("\x60\x60\x60")) i++;
      blocks.push(<CodeSample key={start-1} lang={line.slice(3).trim()} text={lines.slice(start,i).join("\n")} locale={locale}/>);
      continue;
    }
    if(line.includes("|") && lines[i+1]?.includes("|") && cells(lines[i+1]).every(c=>/^:?-{3,}:?$/u.test(c))){
      const headers=cells(line);
      const rows=[];
      const start=i;
      i++;
      while(lines[i+1]?.includes("|") && cells(lines[i+1]).length===headers.length) rows.push(cells(lines[++i]));
      blocks.push(<div className="response-table" key={start} tabIndex={0}><table>
        <thead><tr>{headers.map((label,k)=><th scope="col" key={k}>{inline(label)}</th>)}</tr></thead>
        <tbody>{rows.map((row,j)=><tr key={j}>{row.map((cell,k)=><td key={k}>{inline(cell)}</td>)}</tr>)}</tbody>
      </table></div>);
      continue;
    }
    if(bullet.test(line)){
      const items=[];
      const start=i;
      const ordered=/^\s*\d/u.test(line);
      while(i<lines.length && bullet.test(lines[i]) && ordered===/^\s*\d/u.test(lines[i]))
        items.push(<li key={i}>{inline(lines[i++].match(bullet)![1])}</li>);
      i--;
      blocks.push(ordered?<ol key={start} start={Number.parseInt(line,10)}>{items}</ol>:<ul key={start}>{items}</ul>);
      continue;
    }
    if(/^#{1,4}\s+/u.test(line)) blocks.push(<h3 key={i}>{inline(line.replace(/^#+\s+/u,""))}</h3>);
    else blocks.push(<p key={i}>{inline(line)}</p>);
  }
  return <div className="response-text">{blocks}</div>;
}
