# ByteQuant AdSense review checklist

Repository checks updated on 2026-12-28

This document separates repository checks from account-side controls. Passing the repository checks improves readiness but cannot guarantee Google approval.

## Locked publisher identity

- [x] Auto Ads script loads once with publisher `ca-pub-4158794981134847`.
- [x] `public/ads.txt` contains `google.com, pub-4158794981134847, DIRECT, f08c47fec0942fa0`.
- [x] Automated audits fail if either value changes.
- [x] No manual ad placeholders compete with Auto Ads.

## Publisher-content quality

See [the page-level content audit](ADSENSE-VALUE-REVIEW.md) for the four-language report, how to interpret a failure and the manual checks.

- [x] All 342 distinct public tools remain indexable and are included in the sitemap.
- [x] Twelve legacy alias URLs preserve old links, point to the canonical tool, and remain `noindex` to prevent duplicate indexing.
- [x] Every tool page discloses its method, acceptance check, limitations, local-processing behavior, and publication status.
- [x] Community and official-source update landing pages are indexable editorial entry points; the publisher script is withheld on those routes. Confirm the matching account exclusions separately.
- [x] About, contact, privacy, cookies, terms, FAQ, guides, and editorial ownership remain visible in navigation and the sitemap.
- [x] A four-language Publishing & Trust Standards center makes ownership, review method, corrections, advertising independence, data boundaries, sourcing, and AI assistance directly auditable.
- [x] No placeholder, “under construction”, scraped article body, or ad-click encouragement is published.
- [x] The final Stage 4 gate checks every canonical URL for a unique localized title and description, one main landmark and H1, reciprocal hreflang, visible FAQ/HowTo claims, and valid page-specific JSON-LD.
- [x] Organization and WebSite identity schema is limited to the home and About surfaces instead of being repeated throughout the tool catalog.
- [x] The real `/sw.js` path is protected from stale caching, fingerprinted assets receive immutable caching where the host supports `_headers`, and a current `/.well-known/security.txt` publishes the security contact.

## Required AdSense account actions

- [ ] In **Privacy & messaging**, publish a Google-certified IAB TCF CMP for the EEA, UK, and Switzerland. The ByteQuant local-preferences dialog is not advertising consent.
- [ ] In **Ads → By site → ByteQuant → Excluded areas/pages**, exclude `/topluluk/`, `/en/community/`, `/de/community/`, `/zh/community/`, `/guncel/`, `/en/updates/`, `/de/updates/`, `/zh/updates/`, and `/workspace/` from Auto Ads.
- [ ] Inspect the Auto Ads preview at desktop and mobile widths; block placements that obscure navigation, tool inputs, result controls, legal notices, or download buttons.
- [ ] Check **Policy center** and the rejection email for the exact reason before requesting another review.
- [ ] Confirm the live `/ads.txt` response and site ownership inside AdSense.

## Editorial review

Run `node scripts/audit-publisher-surface.mjs --strict --report=/tmp/bytequant-pages.json` after a production build. The report lists every canonical page by language and prioritizes pages with multiple signals. Its word and paragraph counts cover the whole main section, including expandable worked comparisons. They are local triage criteria. Google does [not prescribe a word count](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).

For each flagged page, check that the user can complete its main task, understand a failure, verify the result and tell when a different tool is appropriate. Keep examples aligned with the current controls. Inspect collapsed and expanded states with a keyboard and on a narrow screen. Avoid repeating the same answer or adding unrelated links to reach a count.

Verify the live canonical and language links against the sitemap. Use [URL Inspection](https://support.google.com/webmasters/answer/9012289) in the verified property to check Google's indexed version and selected canonical. A successful HTTP request only confirms that the URL is reachable.

## Release gate

Run `pnpm run lint`, `pnpm run test`, `pnpm run build`, `pnpm run audit:static`, `pnpm run audit:adsense`, `pnpm run audit:adsense-value`, `pnpm run audit:content`, `pnpm run audit:stage4`, `pnpm run audit:licenses`, and `pnpm run build:sites`. A release is not ready if any command fails.

Official references:

- https://support.google.com/adsense/answer/7299563
- https://support.google.com/publisherpolicies/answer/11112688
- https://support.google.com/publisherpolicies/answer/11190248
- https://support.google.com/adsense/answer/13554116
- https://developers.google.com/search/docs/fundamentals/creating-helpful-content

## If AdSense reports “Not found”

1. Run `npm run audit:ads-live` against the deployed site. It verifies HTTP, HTTPS, both hostnames, redirects, compressed GET responses, the exact authorized seller record, crawler rules and the home account tag. These requests simulate user agents. They cannot verify traffic originating from Google.
2. For the account owner, open **Sites → bytequant.org → Check for updates** in AdSense. This refreshes the ads.txt status. It is separate from a site review. Compare the seller ID with the one supplied in this account.
3. If the alert persists, compare its last crawl time with deployment time. Check CDN events for actual blocked or challenged requests to `/ads.txt` and `/robots.txt`. Investigate the specific rule before changing access. Avoid blanket exceptions based on a user agent alone.
4. Google says status updates may take several days or up to a month for sites with few ad requests. Keep the working seller record stable during recrawls.

[Google ads.txt guide](https://support.google.com/adsense/answer/7532444) · [Troubleshooting](https://support.google.com/adsense/answer/12171244) · [Ad placement policies](https://support.google.com/adsense/answer/1346295)
