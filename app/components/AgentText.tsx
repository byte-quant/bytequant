import { Fragment } from "react";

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
export function AgentText({text}:{text:string}){
  const lines=text.split("\n");
  const blocks=[];
  for(let i=0;i<lines.length;i++){
    const line=lines[i];
    if(!line.trim()) continue;
    if(line.startsWith("\x60\x60\x60")){
      const start=++i;
      while(i<lines.length && !lines[i].startsWith("\x60\x60\x60")) i++;
      blocks.push(<pre key={start-1} tabIndex={0}><code>{lines.slice(start,i).join("\n")}</code></pre>);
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
