// These cache names and keys match the pinned WebLLM CacheStorage backend.
// Only the reviewed model selected by the caller is prepared, never chat data.
export type ModelFiles = {modelUrl: string; modelLibUrl: string};
type FileSpec = { bucket: string; url: string; bytes?: number };
type Shard = {dataPath: string; nbytes: number};
const base = (model: ModelFiles) => model.modelUrl + "/resolve/main/";
const manifest = (model: ModelFiles) => ({bucket:"webllm/model",url:base(model)+"tensor-cache.json"});
const resources = (model: ModelFiles) => [
  {bucket:"webllm/config", url:base(model)+"mlc-chat-config.json"},
  {bucket:"webllm/wasm", url:model.modelLibUrl},
  {bucket:"webllm/model", url:base(model)+"tokenizer.json"},
];

async function shards(model: ModelFiles, response: Response): Promise<FileSpec[]> {
  const {records} = await response.json() as {records: Shard[]};
  if (!Array.isArray(records) || !records.length || records.length > 256) throw new Error("invalid-model-manifest");
  return records.map(({dataPath,nbytes},i) => {
    if (dataPath !== "params_shard_"+i+".bin" || !Number.isSafeInteger(nbytes) || nbytes < 1) throw new Error("invalid-model-manifest");
    return {bucket:"webllm/model",url:base(model)+dataPath,bytes:nbytes};
  });
}

async function cached(cache: Cache, file: FileSpec) {
  const response = await cache.match(file.url);
  if (!response?.ok || response.status !== 200) return;
  const size = response.headers.get("content-length");
  if (size === "0" || (size && file.bytes && !response.headers.has("content-encoding") && Number(size) !== file.bytes)) return;
  return response;
}

export async function modelIsComplete(model: ModelFiles, storage: CacheStorage) {
  try {
    const cache = await storage.open("webllm/model");
    const index = await cached(cache, manifest(model));
    if (!index) return false;
    const files = await shards(model,index);
    for (const file of resources(model)) {
      if (!await cached(await storage.open(file.bucket),file)) return false;
    }
    for (const file of files) if (!await cached(cache,file)) return false;
    return true;
  } catch { return false; }
}

// Cache.add gives no progress until the entire response has been stored.
// Stream into CacheStorage, retaining only complete, size-checked shards.
async function download(cache: Cache, file: FileSpec, report: (bytes:number)=>void) {
  for (let attempt=0; ; attempt++) {
    try {
      const response = await fetch(file.url,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});
      if (response.status !== 200 || !response.body || response.headers.get("content-type")?.includes("text/html")) {
        await response.body?.cancel();
        throw new Error("model-download-http-"+response.status);
      }
      let bytes=0, last=0;
      const stream=response.body.pipeThrough(new TransformStream<Uint8Array,Uint8Array>({
        transform(chunk,controller) {
          bytes+=chunk.byteLength;
          if (Date.now()-last>400) { report(bytes); last=Date.now(); }
          controller.enqueue(chunk);
        },
        flush() {
          if (!bytes || (file.bytes && file.bytes!==bytes)) throw new Error("model-download-incomplete");
        }
      }));
      const headers = new Headers({"content-type":response.headers.get("content-type") || "application/octet-stream"});
      if (file.bytes) headers.set("content-length",String(file.bytes));
      await cache.put(file.url,new Response(stream,{headers}));
      return;
    } catch (err) {
      if (attempt >= 2 || (err instanceof DOMException && /Quota|Security|Abort/.test(err.name)) ||
          /http-40[014]/.test(String(err))) throw err;
      await new Promise(resolve => setTimeout(resolve, 600 * 2**attempt));
    }
  }
}

export async function prepareModel(model: ModelFiles, storage: CacheStorage, progress:(fraction:number)=>void) {
  const cache = await storage.open("webllm/model");
  const index = manifest(model);
  const saved = await cached(cache,index);
  let files: FileSpec[] | undefined;
  if (saved) {
    try { files=await shards(model,saved); } catch { /* refresh unreadable index below */ }
  }
  if (!files) {
    await download(cache,index,()=>progress(0));
    const fresh=await cached(cache,index);
    if (!fresh) throw new Error("model-cache-unavailable");
    files=await shards(model,fresh);
  }
  for (const file of resources(model)) {
    const bucket=await storage.open(file.bucket);
    if (!await cached(bucket,file)) await download(bucket,file,()=>progress(0));
  }
  const total=files.reduce((sum,f)=>sum+f.bytes!,0);
  let completed=0, high=0;
  // One large shard at a time keeps memory bounded on mobile. A failed request
  // cannot discard previously completed files, even across tab reloads.
  for (const file of files) {
    if (!await cached(cache,file)) await download(cache,file,bytes=>{
      high=Math.max(high,Math.min(1,(completed+bytes)/total));
      progress(high);
    });
    completed+=file.bytes!;
    progress(completed/total);
  }
}

// Pinned, publisher-provided Q4_K_M build. Unlike the GPU shards this is
// a single GGUF file, shared by all CPU sessions on the current origin.
const cpuFile={
  bucket:"qwen-cpu/model",
  url:"https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_k_m.gguf",
  bytes:491400032
};
// SHA-256 of consecutive 16 MiB blocks from the official GGUF.
// Whole-file SHA-256: 74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db
const hashes=[
  "28b2136968798fdd915c64a63f7f1e0a418393447359fcd73a78aa5d67dddd47",
  "35d0c092e8fa763a8cc1f6f1a2fe8ecc68f491f1ce4b38097ea2691dcae12b0b",
  "2429ba3bdab3a3ed7db359dd9b7f8a5e150d7ad6ca849845cd8bea6dd54130bb",
  "bfadf6c4f5719b742f9860f44df7dcf9e83b3383f74ae106dc892bd34205b3bb",
  "29b25e34dd3ff2edddcc498b9640932c200cd378e63b82b37eca08575d54487d",
  "3a53fcfe9d8153b6a22ad7ddb52f31a975be32ea35f742f611bd95cdc30b2df2",
  "3b570c3482acbcc527b64f86fc815faf43adc615c06492c8205aa78d8af31bcd",
  "51e6dc0ca3715a06ea52f6c6081d0c401fc96c570ac2fec2c204bc311e9e1867",
  "25ee6b94eb5f59060720492c7d148c223f646574fff5f3c60bffcf81e9de320d",
  "22485e51840821f5f110c038f1e28b3ee3939de9d1a35e8fe60f798e6db3632d",
  "953d1ad2da541c6f149378c0c6d133b682af2b5be124a1a43b8934c24d9f29de",
  "552194d3fc1ce273eb93b6877c46a7d8e21582001dcb3dc01e1d5f8780582d59",
  "6f83d1bf4dd9d132e21e5285c0a7e5a5a5092633ec400c71524d858a0582798b",
  "eef528e3a6f4ce71ffae4ebb369377a295af35b8ff86ed5451b9943261223f71",
  "53fa45a27c117316a3f69a91dce1e318b60e4320b4a58df5606d5b99463c8834",
  "20058851ee34dcf748b2cbb5cd5877268a3d67084e8b10151b89e7849fa42892",
  "576d709f04d1731c7da962dae02b8a410387e4763306f518a63fe91cde3ddab7",
  "8d8ca2030e343d7d6f75e12ea3e0bfdda6e4fca5e1274ba9d59e8774a90d6523",
  "259228b0a1caa07b122bd88b34f00e0dcbf0796ffba4832b07c093081c823456",
  "4480bf5553037465a940c093f19d55e94e8bf7f3a3dcc04a8375104bb955ce57",
  "4eaeb95dcf4bd0e83154b1dcb364c34fc0102cd399f445a403826f36e5cab6e7",
  "b288ad9001eaaa01ca0fd088b46691640eb2e96c2a6c30015e4f744595ec719f",
  "6dd590bbb75e873aba969cca27fb37ae26e832ea68cda2c983ab87e696435c81",
  "69f85997268e2d1cb4b24340b08c1f727f1889b567772024ca7b461e61a184ef",
  "7bd7538e75d0a46d2d60949a4719a6eadb718198720dc46f64d6cdeeaaacd587",
  "2b3b2fce514a80776334d5a322510026dee3fe67df70b31cdbe3eb9cc0bbac43",
  "20dfbdd7bb8a054a504fd696cf02471ceb7b224ca90b24a869e9ebaf4521c8e2",
  "a42877a447c0eaec2ddfec736813989fd290467e4883f9b1fc4bdfd89a533eaf",
  "29597bd2848cc3adf04da2fe9800f4b771b502bb56aa3919dfa3da5ae87b4632",
  "8a47ddb4f90bfb1ea7bdde6e7cb4382947f73b637c53f5e086fa488dc8097337",
];
const bytesPerPart=16*1024*1024;
function partKey(index:number) { return cpuFile.url+"?part="+index; }
async function verified(part:Blob,index:number) {
  const hash=await crypto.subtle.digest("SHA-256",await part.arrayBuffer());
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("")===hashes[index];
}

// CacheStorage may reject a single ~491 MB response. Verify each block
// against the pinned release, then make it available for the next session.
export async function cpuWeights(progress:(fraction:number)=>void) {
  const cache=await caches.open(cpuFile.bucket);
  const parts:Blob[]=[];
  let persist=true;
  let offset=0;
  for (let index=0;index<hashes.length;index++) {
    const response=await cache.match(partKey(index));
    if (!response) break;
    const part=await response.blob();
    if (part.size!==Math.min(cpuFile.bytes-offset,bytesPerPart) || !await verified(part,index)) break;
    parts.push(part);
    offset+=part.size;
    progress(offset/cpuFile.bytes);
  }
  for (let attempt=0;offset<cpuFile.bytes;attempt++) {
    try {
      const response=await fetch(cpuFile.url,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",
        headers:offset && attempt!==2?{Range:"bytes="+offset+"-"}:{}});
      if (![200,206].includes(response.status) || !response.body) throw new Error("model-download-http-"+response.status);
      let skip=response.status===200?offset:0;
      const reader=response.body.getReader();
      try {
        let buffer=new Uint8Array(Math.min(bytesPerPart,cpuFile.bytes-offset));
        let filled=0,last=0;
        while (offset<cpuFile.bytes) {
          const {done,value}=await reader.read();
          if (done) throw new Error("model-download-incomplete");
          let start=Math.min(value.length,skip);
          skip-=start;
          while (start<value.length && offset<cpuFile.bytes) {
            const length=Math.min(buffer.length-filled,value.length-start);
            buffer.set(value.subarray(start,start+length),filled);
            start+=length;
            filled+=length;
            if (Date.now()-last>500) {last=Date.now();progress((offset+filled)/cpuFile.bytes);}
            if (filled===buffer.length) {
              const part=new Blob([buffer]);
              if (!await verified(part,parts.length)) throw new Error("model-download-integrity");
              if (persist) {
                try { await cache.put(partKey(parts.length),new Response(part)); }
                catch (error) {
                  if (!(error instanceof DOMException) || !["QuotaExceededError","UnknownError"].includes(error.name)) throw error;
                  persist=false; // Still use verified blocks for this session.
                }
              }
              parts.push(part);offset+=filled;filled=0;
              buffer=new Uint8Array(Math.min(bytesPerPart,cpuFile.bytes-offset));
            }
          }
        }
      } finally { await reader.cancel().catch(()=>{}); }
    } catch(error) {
      if (attempt>=2 || error instanceof DOMException) throw error;
      await new Promise(resolve=>setTimeout(resolve,800*(attempt+1)));
    }
  }
  return new Blob(parts);
}
