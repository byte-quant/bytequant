// Download only the model selected by the user. Sizes are decimal bytes.
// Immutable upstream revisions and LFS checksums, see THIRD_PARTY_NOTICES.md.
export const cpuProfiles={
  "small": {
    "label": "0.8B",
    "url": "https://huggingface.co/unsloth/Qwen3.5-0.8B-GGUF/resolve/6ab461498e2023f6e3c1baea90a8f0fe38ab64d0/Qwen3.5-0.8B-Q4_K_M.gguf",
    "bytes": 532517120,
    "sha256": "bd258782e35f7f458f8aced1adc053e6e92e89bc735ba3be89d38a06121dc517"
  },
  "large": {
    "label": "2B",
    "url": "https://huggingface.co/unsloth/Qwen3.5-2B-GGUF/resolve/f6d5376be1edb4d416d56da11e5397a961aca8ae/Qwen3.5-2B-Q4_K_M.gguf",
    "bytes": 1280835840,
    "sha256": "aaf42c8b7c3cab2bf3d69c355048d4a0ee9973d48f16c731c0520ee914699223"
  }
} as const;
export type CpuSize=keyof typeof cpuProfiles;
export const bytesPerPart=16*1024*1024;
export const cpuBucket="qwen-cpu/model";

export function cpuPartKey(profile:CpuSize,index:number){
  return cpuProfiles[profile].url+"?part="+index;
}

// Count only contiguous blocks. The worker rechecks the bytes before use.
export async function cachedCpuBytes(profile:CpuSize) {
  if(typeof caches==="undefined" || !await caches.has(cpuBucket)) return 0;
  const cache=await caches.open(cpuBucket);
  const keys=new Set((await cache.keys()).map(request=>request.url));
  const total=cpuProfiles[profile].bytes;
  let offset=0;
  while(offset<total && keys.has(cpuPartKey(profile,offset/bytesPerPart))) offset+=bytesPerPart;
  return Math.min(total,offset);
}
