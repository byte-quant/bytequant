import { favoritesStorageKey, usageStorageKey } from "./consent";
import { locales } from "./site";
import { AGENT_AUTO_PREPARE_KEY, AGENT_SESSION_KEY } from "./agent-session";

export const threadKey = (locale: string) => "bytequant:agent-threads:v1:" + locale;
export const conversationKey = (locale: string) => "bytequant:local-agent-conversation:v7:" + locale;
export const readingKey = (locale: string) => "bytequant:reading-list:" + locale;
export const savedCommunityKey = "bytequant:nostr-saved:v1";
export const newsFavoritesKey = "bytequant:news-favorites:v2";
export const newsReviewedKey = "bytequant:news-reviewed:v2";

// Explicit allowlist. Never enumerate browser keys or touch identities, drafts or projects.
const groups = {
  tools: [usageStorageKey, favoritesStorageKey],
  news: [newsFavoritesKey, newsReviewedKey],
  guides: locales.map(readingKey),
  community: [savedCommunityKey],
  chat: [...locales.map(conversationKey), ...locales.map(threadKey), AGENT_SESSION_KEY, AGENT_AUTO_PREPARE_KEY],
};
export type DataGroup = keyof typeof groups;
export const dataGroups = Object.keys(groups) as DataGroup[];

export function deviceData(group: DataGroup, action: "inspect" | "remove") {
  try {
    const store = group === "chat" ? window.sessionStorage : window.localStorage;
    if (action === "remove") {
      for (const key of groups[group]) store.removeItem(key);
    }
    return groups[group].some(key => store.getItem(key) !== null) ? "present" : "empty";
  } catch {
    return "unavailable";
  }
}
