import type { Locale } from "./site";
import { features } from "./agent-features";
import { samples, type Route } from "./agent-training";
import coefficients from "./agent-coefficients.json" with {type:"json"};

// Project the trained classifier once per language. Only the labelled
// corpus participates in this step. Chat data is never used for training.
function project(locale:Locale) {
  const routes=Object.keys(samples) as Route[];
  const data=routes.flatMap(label=>samples[label][locale].split("|").map(features));
  const A=coefficients[locale];
  const weights=new Map<string,Float32Array>();
  for (let i=data.length-1;i>=0;i--) {
    for (const [term,value] of data[i]) {
      const w=weights.get(term)??new Float32Array(routes.length);
      for(let c=0;c<w.length;c++)w[c]+=A[i][c]*value/4096;
      weights.set(term,w);
    }
  }
  return {routes,weights};
}

const models=new Map<Locale,ReturnType<typeof project>>();
export function predictIntent(input:string, locale:Locale) {
  if(input.length>280 || !input.trim() || /[\n\r@{}<>\x60]|https?:|📎|🖼/iu.test(input))return;
  const model=models.get(locale)??project(locale);
  models.set(locale,model);
  const {routes,weights}=model;
  const scores=new Float64Array(routes.length);
  for(const [term,value] of features(input)){
    const w=weights.get(term);
    if(w)for(let j=0;j<w.length;j++)scores[j]+=value*w[j];
  }
  const [best,next]=routes.map((route,i)=>({route,score:scores[i]})).sort((a,b)=>b.score-a.score);
  // Scores are not probabilities. Prefer no prediction to an ambiguous match.
  if(best.route==="other" || best.score<.23 || best.score-next.score<.09)return;
  return {...best,margin:best.score-next.score};
}
