// A page update is not a claim that every algorithm was re-reviewed that day.
export const TOOL_PAGE_UPDATED = "2026-12-13";

export const LAB_RELEASE = "2026-12-12";
// Significant revisions only. Publishing the static bundle does not change these dates.
export const HUB_UPDATED = "2026-12-17";
const correctedTools = new Set(["http-durum-kodu-gezgini", "is-gunu-hesaplayici", "zaman-dilimi-toplanti-planlayici", "zaman-bloklama-plani"]);
const revisedExamples = new Set([
  "json-ornek-veri-uretici", "iddia-kanit-boslugu-inceleyici", "kaynak-guncellik-takipcisi", "kelime-sayaci", "buyuk-kucuk-harf-donusturucu", "uuid-uretici", "sha256-ozet-uretici",
  "yakit-maliyeti-hesaplayici", "birikim-hedefi-planlayici", "bilesik-faiz-hesaplayici", "tempo-hiz-donusturucu",
  "srt-altyazi-zaman-kaydirici", "csv-sql-insert-olusturucu", "sayi-tabani-donusturucu", "changelog-bicimlendirici",
  "css-gradient-olusturucu", "css-box-shadow-olusturucu", "csp-nonce-uretici", "parola-politikasi-olusturucu",
  "prompt-risk-kaydi", "prompt-varsayim-haritasi", "prompt-cikti-sozlesmesi-testi", "ajan-gorev-ayristirici",
  "halusinasyon-risk-kontrol-listesi", "rag-kaynak-kalite-puanlayici", "model-karsilastirma-rubrigi",
]);
export function toolPageDate(slug: string) {
  if (!slug) throw new Error("Missing tool slug");
  if (revisedExamples.has(slug)) return "2026-12-18";
  return correctedTools.has(slug) ? "2026-12-17" : TOOL_PAGE_UPDATED;
}
