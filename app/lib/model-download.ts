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
