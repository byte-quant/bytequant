import type { CpuSize } from "../lib/cpu-profiles";
import { Wllama } from "@wllama/wllama";
import { cpuWeights } from "../lib/model-download";

// Isolate model I/O, WASM and generation from the UI. Only the fixed model
// URL is fetched. No prompt ever becomes a URL or is part of a download.
let model:Wllama;
let current:AbortController|undefined;
let chain=Promise.resolve();
let cancelledThrough=0;

type Task={grammar?:string;profile?:CpuSize;temperature?:number;kind:"init"|"stop"|"generate";id:number;messages:{role:"system"|"assistant"|"user";content:string}[];limit:number};
async function run(task:Task) {
  const id=task.id;
  // A new turn may time out while the previous call unwinds inside WASM.
  // Never spend another decode on a request the page has already cancelled.
  if (task.kind==="generate" && id<=cancelledThrough) return;
  try {
    if (task.kind==="init") {
      const weights=await cpuWeights(fraction=>self.postMessage({kind:"progress",fraction:fraction*.9}),task.profile);
      self.postMessage({kind:"progress",fraction:.94});
      model=new Wllama({default:new URL("/qwen-cpu/wllama-4.1.0.wasm",self.location.origin).href});
      await model.loadModel([weights],{
        n_threads:self.crossOriginIsolated ? Math.max(1,Math.min(4,(navigator.hardwareConcurrency||2)-1)) : 1,
        n_gpu_layers:0,n_ctx:3072,n_batch:128,n_ubatch:64,
        offload_kqv:false,reasoning:false,default_template_kwargs:{enable_thinking:false}
      });
      self.postMessage({kind:"ready"});
      return;
    }
    current=new AbortController();
    const creative=(task.temperature??0)>.7;
    // Await the callback-based API so cancellation is caught in this task.
    // The iterator adapter can leave a rejected producer after an early exit.
    const signal=current.signal;
    await model.createChatCompletion({
      messages:task.messages, ...(task.grammar?{grammar:task.grammar}:{}), max_tokens:Math.min(224,task.limit),
      stream:true, chat_template_kwargs:{enable_thinking:false}, temperature:task.temperature??.35, top_p:creative?1:.92, top_k:20,
      penalty_repeat:1.1, penalty_freq:.12, penalty_present:creative?.7:.25, abortSignal:signal,
      onData(chunk) {
        const token=chunk.choices[0]?.delta?.content;
        if (!signal.aborted && token) self.postMessage({kind:"token",id,token});
      }
    });
    self.postMessage({kind:"done",id});
  } catch (error) {
    if (current?.signal.aborted) return;
    // Keep any inference error details (which can contain input) in the worker.
    self.postMessage({kind:"failed",id,message:task.kind==="init" && error instanceof Error ? error.message.slice(0,160) : "cpu-inference-failed"});
  } finally { current=undefined; }
}
self.onmessage=({data}:MessageEvent<Task>)=>{
  if (data.kind==="stop") {
    cancelledThrough=Math.max(cancelledThrough,data.id);
    current?.abort();
  }
  else chain=chain.then(()=>run(data));
};
