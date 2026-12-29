import { legacyGuideSlugs } from "./guide-aliases";
import { isToolAlias } from "./tool-aliases";
import { adsenseAccountExclusionPaths } from "./content-quality";

// Keep interactive chat, attachments and model-generated output ad-free.
export function isAgentPage(path:string) {
  return /^\/(?:ajan|(?:en|de|zh)\/agent)(?:\/(?:index\.html)?)?$/iu.test(path.split(/[?#]/u,1)[0]);
}

// Apply the documented exclusions at the source, before a third-party script can run.
export function adFreeRoute(path:string) {
  const page=path.split(/[?#]/u,1)[0].toLowerCase().replace(/\/index\.html$/u,"/").replace(/\/?$/u,"/");
  const legacy=page.match(/^\/(araclar|blog|(?:en|de|zh)\/(?:tools|blog))\/([^/]+)\/$/u);
  if (legacy && (legacy[1].endsWith("blog") ? Object.hasOwn(legacyGuideSlugs,legacy[2]) : isToolAlias(legacy[2]))) return true;
  return isAgentPage(page) || adsenseAccountExclusionPaths.some(root=>page.startsWith(root)) ||
    /^\/(?:404(?:\.html)?|_not-found|offline\.html|__debug)\//u.test(page);
}
