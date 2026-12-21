import {mkdir,copyFile} from "node:fs/promises";
import {createRequire} from "node:module";
import path from "node:path";

// Served from the same origin. No CDN executable or model weights in the build.
const require=createRequire(import.meta.url);
const runtime=path.dirname(require.resolve("@wllama/wllama"));
const dir="public/qwen-cpu";
await mkdir(dir,{recursive:true});
await copyFile(path.join(runtime,"wasm/wllama.wasm"),dir+"/wllama-4.1.0.wasm");
await copyFile(path.join(runtime,"../LICENCE"),dir+"/WLLAMA-LICENSE.txt");
