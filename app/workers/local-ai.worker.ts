import { WebWorkerMLCEngineHandler } from "@mlc-ai/web-llm";
import { prepareModel } from "../lib/model-download";

const handler = new WebWorkerMLCEngineHandler();

self.onmessage = async (event: MessageEvent) => {
  if (event.data?.kind !== "prepare-files") return handler.onmessage(event);
  // This dedicated worker receives only the model record checked against
  // WebLLM's pinned allowlist. No user content is part of this request.
  try {
    await prepareModel(event.data.profile, self.caches, progress => {
      self.postMessage({kind:"transfer",progress});
    });
    self.postMessage({kind:"prepared"});
  } catch (error) {
    const message = error instanceof Error ? error.name+" "+error.message : String(error);
    self.postMessage({kind:"prepare-error",message});
  }
};
