import { assessLocalAIResponseQuality, sanitizeLocalAIOutput } from "./local-ai";
import type { Locale } from "./site";

type Message={role:"user"|"system"|"assistant";content:string};
type Capabilities={expectedInputs:{type:"text";languages:string[]}[];expectedOutputs:{type:"text";languages:string[]}[]};
type BuiltInModel={
  availability(options:Capabilities):Promise<string>;
  create(options:Capabilities & {initialPrompts:Message[];signal:AbortSignal}):Promise<{
    prompt(text:string,options:{signal:AbortSignal}):Promise<string>;
    destroy():void;
  }>;
};

export function installedModelAPI():BuiltInModel|undefined {
  if(typeof window==="undefined" || !window.isSecureContext) return;
  return (window as Window & {LanguageModel?:BuiltInModel}).LanguageModel;
}

// Prompt API inference is an opportunistic local capability. Do not fall
// back to a hosted API or initialize a model that would require downloading.
export async function promptInstalledModel(messages:Message[],locale:Locale,signal:AbortSignal,
  api=installedModelAPI(),timeoutMs=24000){
  const request=messages.at(-1);
  if(!api || !request || request.role!=="user" || signal.aborted) return;
  const options:Capabilities={
    expectedInputs:[{type:"text",languages:[locale]}],
    expectedOutputs:[{type:"text",languages:[locale]}]
  };
  const controller=new AbortController();
  let finish:()=>void;
  const stopped=new Promise<undefined>(resolve=>{finish=()=>resolve(undefined);});
  const abort=()=>{controller.abort();finish();};
  const timer=setTimeout(abort,timeoutMs);
  signal.addEventListener("abort",abort,{once:true});
  const active=controller.signal;
  const run=async()=>{
    if(await api.availability(options)!=="available" || active.aborted) return;
    const session=await api.create({...options,initialPrompts:messages.slice(0,-1),signal:active});
    try{
      if(active.aborted) return;
      const text=await session.prompt(request.content,{signal:active});
      if(active.aborted || !assessLocalAIResponseQuality(text,request.content).valid) return;
      return sanitizeLocalAIOutput(text);
    }finally{
      session.destroy();
    }
  };
  try{
    return await Promise.race([run(),stopped]);
  }catch{ return; }
  finally{
    signal.removeEventListener("abort",abort);
    clearTimeout(timer);
  }
}
