import { adsenseAccountExclusionPaths } from "./content-quality";

// Keep interactive chat, attachments and model-generated output ad-free.
export function isAgentPage(path:string) {
  return /^\/(?:ajan|(?:en|de|zh)\/agent)(?:\/(?:index\.html)?)?$/iu.test(path.split(/[?#]/u,1)[0]);
}

// Apply the documented exclusions at the source, before a third-party script can run.
export function adFreeRoute(path:string) {
  const page=path.split(/[?#]/u,1)[0].toLowerCase().replace(/\/index\.html$/u,"/").replace(/\/?$/u,"/");
  return isAgentPage(page) || adsenseAccountExclusionPaths.some(root=>page.startsWith(root)) ||
    /^\/(?:404(?:\.html)?|_not-found|offline\.html|__debug)\//u.test(page);
}
