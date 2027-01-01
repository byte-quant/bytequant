import { cachedCpuBytes, cpuProfiles, type CpuSize } from "./cpu-profiles";
import type { LocalAIEngine, LocalAILease, LocalAIProgress } from "./local-ai";

export function supportsCpu() {
  return typeof window!=="undefined" && window.isSecureContext && typeof Worker!=="undefined"
    && typeof WebAssembly!=="undefined" && typeof TransformStream!=="undefined" && "caches" in window;
}

export async function acquireCpuEngine(onProgress:(p:LocalAIProgress)=>void,signal:AbortSignal,profile:CpuSize="small"):Promise<LocalAILease> {
  signal.throwIfAborted();
  if (!supportsCpu()) throw new Error("cpu-browser-unavailable");
  const estimate=await navigator.storage?.estimate?.().catch(()=>undefined);
  if (estimate?.quota) {
    const needed=cpuProfiles[profile].bytes-await cachedCpuBytes(profile);
    if (needed && estimate.quota-(estimate.usage??0)<needed) throw new Error("storage-quota");
  }
  signal.throwIfAborted();
  const worker=new Worker(new URL("../workers/qwen-cpu.worker.ts",import.meta.url),{type:"module",name:"bytequant-qwen-cpu"});
  let id=0;
  let closed=false;
  type Output={id:number;kind:string;message:string;token:string;fraction:number};
  type Pending={id:number;tokens:string[];done:boolean;fail?:Error;wake?:()=>void};
  let pending:Pending|undefined;
  let rejectBoot:(error:Error)=>void;
  const fail=(error:Error)=>{
    rejectBoot?.(error);
    if (pending) { pending.fail=error;pending.wake?.(); }
  };
  const stop=()=>{
    if (!pending) return;
    worker.postMessage({kind:"stop",id:pending.id});
    pending.done=true;
    pending.wake?.();
  };
  const release=()=>{
    if (closed) return;
    closed=true;
    fail(new DOMException("Stopped","AbortError"));
    worker.terminate();
  };
  signal.addEventListener("abort",release,{once:true});
  try {
    await new Promise<void>((resolve,reject)=>{
      rejectBoot=reject;
      worker.onerror=worker.onmessageerror=()=>fail(new Error("cpu-worker-failed"));
      worker.onmessage=({data}:MessageEvent<Output>)=>{
        if (data.kind==="progress") onProgress({progress:data.fraction,text:data.fraction<.94?"download":"start"});
        else if (data.kind==="ready") resolve();
        else if (data.id===id) {
          if (data.kind==="failed") fail(new Error(data.message));
          else if (pending) {
            if (data.kind==="token") pending.tokens.push(data.token);
            if (data.kind==="done") pending.done=true;
            pending.wake?.();
          }
        }
      };
      worker.postMessage({kind:"init",id,profile});
    });
  } catch(error) { release();throw error; }
  finally { signal.removeEventListener("abort",release); }
  const engine:LocalAIEngine={
    chat:{completions:{async create(request){
      if (closed || (pending && !pending.done)) throw new Error("cpu-busy");
      const output:Pending={id:++id,tokens:[],done:false};
      pending=output;
      worker.postMessage({kind:"generate",id:output.id,messages:request.messages,grammar:request.grammar,limit:request.max_tokens,temperature:request.temperature});
      return (async function*() {
        try {
          while (true) {
            if (output.fail) throw output.fail;
            if (output.tokens.length) yield {choices:[{delta:{content:output.tokens.splice(0).join("")}}]};
            else if (output.done) break;
            else await new Promise<void>(resolve=>{output.wake=resolve;});
          }
        } finally { if (pending===output) pending=undefined; }
      })();
    }}},
    interruptGenerate:stop,
    async unload(){release();}
  };
  return {engine,release,profileId:"lite",cpu:true};
}
