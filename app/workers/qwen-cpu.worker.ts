import type { CpuSize } from "../lib/cpu-profiles";
import { Wllama } from "@wllama/wllama";
import { cpuWeights } from "../lib/model-download";

// Isolate model I/O, WASM and generation from the UI. Only the fixed model
// URL is fetched. No prompt ever becomes a URL or is part of a download.
let model:Wllama;
let current:AbortController|undefined;
let chain=Promise.resolve();

type Task={profile?:CpuSize;temperature?:number;kind:"init"|"stop"|"generate";id:number;messages:{role:"system"|"assistant"|"user";content:string}[];limit:number};
async function run(task:Task) {
  const id=task.id;
  try {
    if (task.kind==="init") {
      const weights=await cpuWeights(fraction=>self.postMessage({kind:"progress",fraction:fraction*.9}),task.profile);
      self.postMessage({kind:"progress",fraction:.94});
      model=new Wllama({default:new URL("/qwen-cpu/wllama-4.1.0.wasm",self.location.origin).href});
      await model.loadModel([weights],{
        n_threads:1,n_gpu_layers:0,n_ctx:3072,n_batch:128,n_ubatch:64,
        offload_kqv:false,reasoning:false,default_template_kwargs:{enable_thinking:false}
      });
      self.postMessage({kind:"ready"});
      return;
    }
    current=new AbortController();
    const stream=await model.createChatCompletion({
      messages:task.messages, max_tokens:Math.min(224,task.limit),
      stream:true, chat_template_kwargs:{enable_thinking:false}, temperature:task.temperature??.35, top_p:.92, abortSignal:current.signal
    });
    for await (const chunk of stream) {
      if (current.signal.aborted) break;
      const token=chunk.choices[0]?.delta?.content;
      if (token) self.postMessage({kind:"token",id,token});
    }
    self.postMessage({kind:"done",id});
  } catch (error) {
    // Keep any inference error details (which can contain input) in the worker.
    self.postMessage({kind:"failed",id,message:task.kind==="init" && error instanceof Error ? error.message.slice(0,160) : "cpu-inference-failed"});
  } finally { current=undefined; }
}
self.onmessage=({data}:MessageEvent<Task>)=>{
  if (data.kind==="stop") current?.abort();
  else chain=chain.then(()=>run(data));
};
