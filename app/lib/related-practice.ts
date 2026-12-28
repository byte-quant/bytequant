import type { Tool } from "./tools";
import { taskChoices } from "./task-checks";

// Only compare tools that an editor placed in the same task group. Give a
// specialised tool a chance before a popular one takes every related link.
export function practiceIndex(catalog:Tool[]) {
  const links = new Map<string, Tool[]>();
  const incoming = new Map<string,number>();
  const neighbors = catalog.map(tool => ({tool, options:taskChoices(tool,catalog).adjacent}));
  neighbors.sort((a,b)=>a.options.length-b.options.length);
  for(const {tool,options} of neighbors){
    const terms=(t:Tool)=>new Set(t.slug.split("-").filter(word=>word.length>2));
    const own=terms(tool);
    const score=(t:Tool)=>Array.from(terms(t)).filter(w=>own.has(w)).length*2+
      Number(tool.category===t.category);
    const preferred=options.slice().sort((a,b)=>score(b)-score(a));
    const chosen:Tool[]=[];
    for(const next of preferred){
      const hits=incoming.get(next.slug)??0;
      if(hits>=5) continue;
      chosen.push(next);
      incoming.set(next.slug,hits+1);
      if(chosen.length===4)break;
    }
    links.set(tool.slug,chosen);
  }
  return links;
}
