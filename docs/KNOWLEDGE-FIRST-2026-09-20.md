# Information-first discovery and readable AI sections

The homepage previously led with tool search and AI automation. It now introduces technology and data literacy, offers two original reading paths, explains how to use the official-source update directory, and helps readers formulate a useful community question. Existing worked-method guides precede supporting tools. Desktop, mobile and footer navigation prioritize guides, updates and community; all 342 tools and AI/workstation entry points remain available.

## New editorial material

Two guides, each with six explanatory sections, are published in Turkish, English, German and Simplified Chinese:

- Reading technology claims: separate announcements, measurements and interpretations; calculate a 50% improvement in one stage versus a 20% end-to-end improvement; retain slow trials; write a short evidence record.
- Preserving data meaning: distinguish identifiers from numbers, zero from unknown quantity, decoding from structure, and ambiguous dates from a declared calendar format; compare a two-record inventory against explicit acceptance conditions.

The examples are original synthetic teaching scenarios. They are explicitly not real product benchmarks or reported events. MDN, RFC 8259 and W3C documentation support the technical definitions; the scenario calculations and implications are presented separately. Both guides expose their full prose and source links in initial HTML. German/Chinese articles now support visible source lists and matching `BlogPosting.citation` fields. New material is discoverable from all four guide indexes, RSS feeds, reciprocal language links, sitemap, homepage and the update directory.

Homepage titles, descriptions, Open Graph, FAQ answers and collection schema reflect the reading experience. `llms.txt` points to canonical articles and distinguishes feed excerpts from independent reporting; it is a discovery aid, not a promise of AI citations or rankings. Only substantially changed static pages receive the new sitemap modification date.

## AI and shared CSS correction

Browser inspection confirmed a real dark-theme contrast defect: `.agent-privacy` used `--navy` as its background, but that variable becomes a light foreground color in dark mode. The paragraph remained translucent white. A stable `--inverse-surface` now serves dark backgrounds across AI privacy, workflow, editorial policy, community boundary and publishing-source sections. Foreground uses of `--navy` remain theme-aware.

AI capability, scenario, privacy and FAQ explanations now use a readable 16px scale and consistent spacing; cards use two columns on larger screens and one on mobile. The same source CSS is shared across all four languages. The homepage feature uses the existing `--teal` token, and dropdown links use the theme text color.

## Verification and boundaries

Production build, lint, application tests and existing publication audits are required before release. Added checks validate initial-HTML reading priority, complete four-language article text, visible citations matching structured data, and update-to-guide links. Outdated literal homepage/count assertions were updated to the new editorial hierarchy and actual guide count.

The publisher audit incorrectly treated `/en`, `/de` and `/zh` homepages as Turkish; root locale recognition is corrected without lowering thresholds. Generated reports were refreshed for the two new guide records. No audit threshold was weakened.

Visual review covers mobile/desktop, light/dark themes, the AI lower sections and representative shared inverse sections. Browser and live verification outcomes are recorded in the task's release logs. AdSense script and `ads.txt` remain byte-for-byte unchanged. No paid dependency, model download, account action or AdSense resubmission is included.

Passing these checks does not establish AdSense approval, universal originality of older tool guidance, or manual review of every tool in every browser. The official-source feed remains a discovery directory. Editorial work should continue in response to real reader questions and documented product changes.

Editorial reference: [Google's people-first content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content). It recommends original value, clear sourcing and useful scope; adding pages or reaching a word count alone does not establish quality.

### Local verification completed on 21 September

- Production export and lint passed; 218 application tests passed. All 22 existing publication audits passed. The final sitemap-only adjustment was followed by a fresh build, application tests and static audit.
- Static audit: 1,913 HTML files, 1,868 valid JSON-LD blocks, 1,848 unique sitemap URLs, zero broken internal links.
- 32 HTTP/content checks for the reading release and 25 prior design/tool regression checks passed against the production export.
- 20 browser route/viewport cases had no horizontal document overflow: Turkish home/AI at 320, 820 and 1280px; English/German/Chinese home/AI at 390px; three new-guide language samples; Turkish guide index, standards, community, updates and JSON/CSV tool at 390px.
- Light/dark screenshots were reviewed. AI privacy background resolves to rgb(13, 38, 53), explanatory text to rgb(213, 229, 234), and the capability/scenario/privacy/FAQ paragraphs to 16px. Guide-index and standards inverse sections retain white headings on the stable dark background. The 320px mobile menu stays inside the viewport and scrolls internally.
- Live deployment verification remains a separate post-push step; these local results alone do not prove publication.
