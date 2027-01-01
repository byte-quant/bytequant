import type {LocalAIEnvironment,LocalAIProfileId} from "./local-ai";
import {cpuProfiles,type CpuSize} from "./cpu-profiles";

// Recommendations only. Never download a second set of weights to benchmark
// the device. Unknown memory or quota is not a failed capability check.
export function devicePlan(env:LocalAIEnvironment|null, saved:Record<CpuSize,number>, cpu:boolean, offline:boolean){
  const memory=env?.deviceMemoryGB;
  const limited=!!((memory && memory<=4) || (env?.cores && env.cores<=2));
  const ready=(id:CpuSize)=>saved[id]===cpuProfiles[id].bytes;
  const fits=(id:CpuSize)=>env?.storageAvailableMB===undefined ||
    cpuProfiles[id].bytes-saved[id]<=env.storageAvailableMB*1024*1024;
  const cpuSize:CpuSize=!ready("small") && ready("large") && (!limited || offline)?"large":"small";
  const gpuCache=env?.cachedProfiles??[];
  const normal=limited || env?.saveData?"lite":env?.recommendedProfile??"lite";
  const preference:LocalAIProfileId[]=[normal,"lite","balanced","advanced"];
  const profile=preference.find(id=>gpuCache.includes(id) && (id!=="advanced" || env?.advancedEligible || offline)
    && (!limited || offline || id==="lite"))??normal;
  const cachedGPU=gpuCache.includes(profile);
  const gpu=!!env?.supported && !env.softwareGPU;
  const useCPU=cpu && (!gpu || (!cachedGPU && ready(cpuSize)));
  const reason=offline && !(useCPU?ready(cpuSize):cachedGPU) ? "offline"
    : useCPU && !fits(cpuSize) ? "space"
    : (useCPU?ready(cpuSize):cachedGPU) ? "saved"
    : limited || env?.saveData ? "light"
    : gpu ? "gpu":"cpu";
  return {cpuSize,profile,useCPU,limited,reason,fits};
}

// Reuse timing signals only for the life of this loaded model. No question,
// answer or fingerprint is persisted. Never skip generation without a draft.
export type DraftStats={attempts:number;slow:number};
export function draftBudget(stats:DraftStats,limited:boolean){
  if(stats.attempts>=2 && stats.slow>=2)return 3500;
  return limited?5500:7000;
}
export function recordDraft(stats:DraftStats,elapsed:number,budget:number,accepted:boolean){
  stats.attempts++;
  stats.slow=accepted ? 0 : elapsed>=budget*.9 ? Math.min(2,stats.slow+1):Math.max(0,stats.slow-1);
}


// Called on submission, before entering the worker. Cancelling a generation
// omits this sample entirely, so an early user choice cannot skew timing.
export function startDraftTimer(stats:DraftStats,limited:boolean){
  const limit=draftBudget(stats,limited);
  const start=performance.now();
  return {limit,finish(accepted:boolean){recordDraft(stats,performance.now()-start,limit,accepted);}};
}
