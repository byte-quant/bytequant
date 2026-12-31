import { pathToFileURL } from "node:url";
import { samples } from "../app/lib/agent-training.ts";
import { features } from "../app/lib/agent-features.ts";
import { readFileSync, writeFileSync } from "node:fs";

// Kernel ridge regression with a linear kernel on normalized n-grams.
// Cholesky factors the regularized Gram matrix. Store signed fixed-point
// dual coefficients to avoid a matrix solve at first use.
function train(locale) {
  const routes=Object.keys(samples);
  const data=routes.flatMap((label,index)=>samples[label][locale].split("|").map(text=>({index,x:features(text)})));
  const L=data.map((_,i)=>new Float64Array(i+1));
  // Accumulate only shared n-grams. Avoid quadratic vocabulary scans.
  const index=new Map();
  data.forEach(({x},i)=>x.forEach((value,term)=>{
    const posts=index.get(term)??[];
    posts.push([i,value]);
    for(const [j,v] of posts)L[i][j]+=v*value;
    index.set(term,posts);
  }));
  const A=data.map(({index})=>Float64Array.from(routes,(label,i)=>
    i===index ? Math.min(1,Math.sqrt(7/samples[label][locale].split("|").length)) : 0));
  for (let i=0;i<data.length;i++) {
    for (let j=0;j<=i;j++) {
      let v=L[i][j];
      for(let k=0;k<j;k++)v-=L[i][k]*L[j][k];
      L[i][j]=i===j ? Math.sqrt(v+.28) : v/L[j][j];
    }
    for(let c=0;c<routes.length;c++) {
      for(let j=0;j<i;j++)A[i][c]-=L[i][j]*A[j][c];
      A[i][c]/=L[i][i];
    }
  }

  for(let i=data.length-1;i>=0;i--) {
    for(let c=0;c<routes.length;c++){
      for(let j=i+1;j<data.length;j++)A[i][c]-=L[j][i]*A[j][c];
      A[i][c]/=L[i][i];
    }
  }
  return A.map(row=>Array.from(row,v=>Math.round(v*4096) || 0));
}

export const fitAgent=()=>Object.fromEntries(["tr","en","de","zh"].map(locale=>[locale,train(locale)]));
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const path=new URL("../app/lib/agent-coefficients.json",import.meta.url);
  const payload=JSON.stringify(fitAgent())+"\n";
  if(process.argv.includes("--check")){
    if(readFileSync(path,"utf8")!==payload)throw Error("Run npm run train:agent after editing training data.");
  }else writeFileSync(path,payload);
}
