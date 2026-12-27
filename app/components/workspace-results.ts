// A table or formatted preview need not have the same text as the export.
// Associate raw results with their mounted panel only, never with a URL or disk.
export const workspaceResults = new WeakMap<Element, string>();
