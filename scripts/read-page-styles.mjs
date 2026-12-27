import {readFileSync} from "node:fs";

// Follow the actual imports so a dropped stylesheet also fails the layout checks.
function read(relative) {
  return readFileSync(new URL("../app/" + relative, import.meta.url), "utf8");
}

export function pageStyles(...pages) {
  const files = new Set(["globals.css"]);
  for (const page of pages) {
    const component = read("components/" + page + "Page.tsx");
    for (const [,file] of component.matchAll(/import ["']\.\/([\w-]+\.css)["']/g)) {
      files.add("components/" + file);
    }
  }
  return [...files].map(read).join("\n");
}
