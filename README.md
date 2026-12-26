# ByteQuant

[English site](https://bytequant.org/en/) · [Türkçe site](https://bytequant.org/) · [MIT license](LICENSE)

[![Build and deploy](https://github.com/byte-quant/bytequant/actions/workflows/publish.yml/badge.svg?branch=main)](https://github.com/byte-quant/bytequant/actions/workflows/publish.yml)

ByteQuant is a browser-based workshop for everyday file and data tasks. The tools do the work; the guides explain how to check the result. The site is available in Turkish, English, German and Simplified Chinese.

The catalogue lists 342 distinct browser tools. The local assistant is ByteQuant AI 8.0.1.

## Start with a task

- [Merge PDFs](https://bytequant.org/en/tools/pdf-birlestirme/) and check the page order before sending the result.
- [Compare two grocery prices](https://bytequant.org/en/tools/birim-fiyat-karsilastirici/) by the same unit, even when the pack sizes differ.
- [Ask ByteQuant AI](https://bytequant.org/en/agent/) “Which is cheaper, 750 g 6 EUR or 1 kg 8.50 EUR?” The quick mode does not require a model download.
- [Try a rate experiment](https://bytequant.org/en/), then read the [worked guide](https://bytequant.org/en/blog/yuzde-puan-ve-tamamlanma-orani/) to see how a percentage can hide a change in the underlying count. [Browse the other guides](https://bytequant.org/en/blog/).

## Run locally

Requires Node.js 22.13 or later and pnpm 11.7.0 (pinned in [package.json](package.json)).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Use the local URL printed by the dev server. To check a change:

```sh
pnpm lint
pnpm build
pnpm test
```

The Next.js static export is written to `out/`. GitHub Pages publishes that folder after the checks in the [deployment workflow](.github/workflows/deploy.yml). Use [CONTRIBUTING.md](CONTRIBUTING.md) for the review checklist and [the docs index](docs/README.md) for release checks, editorial records and tool coverage.

| Looking for… | Start here |
| --- | --- |
| Tool definitions and translations | [Catalogue](app/lib/tools.ts), [translations](app/lib/tool-locales.ts) |
| Tool execution | [Workbench](app/components/ToolWorkbench.tsx) |
| Locale paths and links | [Site routing](app/lib/site.ts) |
| Guides and Gündem | [Guides](app/lib/posts.ts), [official-source sync](scripts/sync-news.mjs), [feed UI](app/components/NewsPage.tsx) |
| Local AI and visual workflows | [Agent planner](app/lib/agent-core.ts), [model runtime](app/lib/local-ai.ts), [Workstation](app/components/WorkstationClient.tsx) |
| Styling and tests | [Shared styles](app/globals.css), [test suite](tests/) |

## What stays on the device

Core tools process input in the active browser tab, not on a ByteQuant application server. The service worker caches same-origin static resources and previously visited pages; it does not cache selected files, form input or generated output. Saved Workstation projects use encrypted browser storage. This does not protect a compromised browser or device.

Optional AI models download from disclosed external hosts and run on the device. The Community feature can publish to public Nostr relays; do not post private information there. Manual peer sessions use a separate WebRTC connection. For the trust boundaries and reporting process, see [SECURITY.md](SECURITY.md).

## Contact and credits

[Report a correction](https://bytequant.org/en/contact/) with the route, locale and a small fictional example. Report undisclosed security issues privately via [SECURITY.md](SECURITY.md).

[Community guidelines](COMMUNITY_GUIDELINES.md) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [X](https://x.com/byte_quant) · [Instagram](https://www.instagram.com/byte.quant) · bytequant@yahoo.com
