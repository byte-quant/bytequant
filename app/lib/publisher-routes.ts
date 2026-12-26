// Keep interactive chat, attachments and model-generated output ad-free.
export function isAgentPage(path:string) {
  return /^\/(?:ajan|(?:en|de|zh)\/agent)(?:\/(?:index\.html)?)?$/iu.test(path.split(/[?#]/u,1)[0]);
}
