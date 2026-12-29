export const consentStorageKey = "bq-consent-v1";
export const usageStorageKey = "bq-tool-usage-v1";
export const favoritesStorageKey = "bq-tool-favorites-v1";
export const consentChangeEvent = "bq-consent-change";
export const openPrivacySettingsEvent = "bq-open-privacy-settings";

const consentVersion = 1;
const consentLifetimeMs = 180 * 24 * 60 * 60 * 1000;

export type ConsentRecord = {
  version: typeof consentVersion;
  decidedAt: number;
  expiresAt: number;
  preferences: boolean;
};

function isConsentRecord(value: unknown): value is ConsentRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<ConsentRecord>;
  return record.version === consentVersion
    && typeof record.decidedAt === "number"
    && Number.isFinite(record.decidedAt) && record.decidedAt > 0 && record.decidedAt <= Date.now()
    && typeof record.expiresAt === "number"
    && Number.isFinite(record.expiresAt) && record.expiresAt > Date.now()
    && record.expiresAt - record.decidedAt <= consentLifetimeMs
    && typeof record.preferences === "boolean";
}

// A failed write must not resurrect an older opt-in in this document.
let memoryChoice: ConsentRecord | undefined;

function removeOptionalData() {
  for (const key of [usageStorageKey, favoritesStorageKey]) {
    try { window.localStorage.removeItem(key); } catch { /* Storage may be blocked. */ }
  }
}

export function readConsent(refresh = false): ConsentRecord | null {
  if (typeof window === "undefined") return null;
  if (refresh) memoryChoice = undefined;
  if (memoryChoice && isConsentRecord(memoryChoice)) return memoryChoice;
  let parsed: unknown;
  try {
    const raw = window.localStorage.getItem(consentStorageKey);
    if (raw && raw.length < 512) parsed = JSON.parse(raw);
  } catch { /* Treat malformed or inaccessible records as undecided. */ }
  if (!isConsentRecord(parsed)) {
    try { window.localStorage.removeItem(consentStorageKey); } catch { /* unavailable */ }
    removeOptionalData();
    return null;
  }
  if (!parsed.preferences) removeOptionalData();
  return parsed;
}

export function hasPreferenceConsent() {
  return readConsent()?.preferences === true;
}

export function saveConsent(preferences: boolean) {
  const now = Date.now();
  const record: ConsentRecord = {
    version: consentVersion,
    decidedAt: now,
    expiresAt: now + consentLifetimeMs,
    preferences,
  };
  try {
    window.localStorage.setItem(consentStorageKey, JSON.stringify(record));
    memoryChoice = undefined;
  } catch {
    memoryChoice = { ...record, preferences: false };
    try { window.localStorage.removeItem(consentStorageKey); } catch { /* unavailable */ }
  } finally {
    if (!preferences || memoryChoice) removeOptionalData();
    window.dispatchEvent(new CustomEvent(consentChangeEvent, { detail: memoryChoice ?? record }));
  }
  return memoryChoice ?? record;
}

export function openPrivacySettings() {
  window.dispatchEvent(new Event(openPrivacySettingsEvent));
}
