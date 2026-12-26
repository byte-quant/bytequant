# Third-party open-source notices

ByteQuant uses free, open-source libraries under licenses that allow commercial use. The project does not add a paid SDK or trial-only dependency. Direct browser/runtime dependencies are MIT or Apache-2.0; transitive build and optimization packages retain their own notice and redistribution conditions.

| Package | Version | License | Purpose |
| --- | ---: | --- | --- |
| Next.js | 16.2.12 | MIT | App Router and static export |
| React / React DOM | 19.2.6 | MIT | User interface |
| qrcode | 1.5.4 | MIT | Local QR generation |
| pdf-lib | 1.17.1 | MIT | Local PDF creation, page copy, merge, and extraction |
| yaml | 2.8.3 | ISC | Strict local YAML parsing and serialization with bounded alias expansion |
| drizzle-orm | 0.45.2 | Apache-2.0 | Typed data layer retained by the project |
| nostr-tools | 2.24.1 | Unlicense | Opt-in Nostr event signing, verification, relay subscriptions, and portable identifiers |
| @mlc-ai/web-llm | 0.2.84 | Apache-2.0 | Opt-in WebGPU language-model inference in a dedicated browser Web Worker |

The optional local AI uses the Apache-2.0 `Qwen3-0.6B-q4f16_1-MLC` model distribution prepared by the MLC project. Model weights, tokenizer assets, and the compatible WebAssembly library are fetched only after a visitor explicitly enables local AI, then cached by the browser. Inference and chat content stay on-device; ByteQuant calls no hosted inference endpoint. Upstream model and runtime notices remain controlling.

The Nostr client dependency brings small cryptographic/encoding packages from the Noble and Scure projects plus `nostr-wasm`; the installed versions are MIT licensed. Community code is dynamically imported only when a visitor uses the global network or identity actions. ByteQuant operates no relay and does not bundle relay content.

The image converter and compressor use browser-native Canvas, Blob, File, and Object URL APIs and add no image-processing dependency. PDF functionality dynamically imports pdf-lib only when a PDF operation is requested.

Full license texts and transitive dependency information remain available in each installed package and its upstream source repository. This notice is informational and does not replace the license text.

The dependency scan performed on 2026-07-28 reports 0BSD, Apache-2.0, BSD-2-Clause, BSD-3-Clause, BlueOak-1.0.0, CC0-1.0, CC-BY-4.0, ISC, MIT, Unlicense, MIT OR Apache-2.0, MPL-2.0, Python-2.0, Zlib, and optional Sharp/libvips platform binaries reported as either LGPL-3.0-or-later or Apache-2.0 AND LGPL-3.0-or-later. All are open-source or open-content licenses that permit commercial use, subject to their applicable attribution, notice, source/relinking, file-level copyleft, or redistribution conditions. Run `pnpm audit:licenses` against the frozen lockfile before distribution and retain upstream license files where required.

ByteQuant articles and UI copy are original project content. External standards and official documentation are linked as sources and summarized rather than republished. The ByteQuant logo/favicon is a project-provided asset; generated application icons are first-party derivatives of that mark. No stock-photo, proprietary icon-font, paid SDK, trial asset, remotely hosted script, or third-party article body is bundled into the site.

## Official update-feed records

The build-time update synchronizer reads allowlisted official feeds from NASA, NIST, GOV.UK, NSF, NIH, ESA, NCSC, CISA, and NOAA. It retains a headline, publication date, source name, category, original HTTPS URL, and a visibly attributed feed description capped at 24 words. When a feed has no description it produces a clearly labeled metadata-only note instead of inventing reporting. It does not copy article bodies or images, and each card identifies and links to the original source. Source names identify attribution and do not imply endorsement; logos, insignia, third-party media, and page branding are not bundled as ByteQuant assets.

GOV.UK information is reused under the Open Government Licence v3.0 with visible source attribution and a link to the original record. The OGL does not cover personal data, third-party rights, departmental logos, crests, insignia, or other excluded material; ByteQuant republishes none of those assets. See https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/ for the controlling terms.

## Manrope
Copyright 2019 The Manrope Project Authors (https://github.com/googlefonts/manrope).
The unmodified Latin and Latin Extended variable fonts from @fontsource-variable/manrope 5.3.2
are distributed locally under the [SIL Open Font License 1.1](public/fonts/Manrope-OFL.txt).

## Optional local CPU inference

- [@wllama/wllama 4.1.0](https://github.com/ngxson/wllama) runs the CPU model in a browser worker. The distribution includes its [MIT notice](/qwen-cpu/WLLAMA-LICENSE.txt).
- [llama.cpp](https://github.com/ggml-org/llama.cpp) is distributed within the WebAssembly runtime under the MIT license. Copyright (c) 2023-2024 The ggml authors.
- Alibaba Cloud’s [Qwen3.5-0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B) and [Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) and the [0.8B](https://huggingface.co/unsloth/Qwen3.5-0.8B-GGUF/tree/6ab461498e2023f6e3c1baea90a8f0fe38ab64d0) and [2B](https://huggingface.co/unsloth/Qwen3.5-2B-GGUF/tree/f6d5376be1edb4d416d56da11e5397a961aca8ae) GGUF conversions by Unsloth are licensed under [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0). The CPU worker fetches the selected Q4_K_M file from Hugging Face on request. The site does not redistribute weights. Checksums are recorded in app/lib/cpu-profiles.ts and app/lib/cpu-hashes.ts.

## Public data in ByteQuant AI

- Weather forecasts use [MET Norway Locationforecast](https://api.met.no/weatherapi/locationforecast/2.0/documentation) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). ByteQuant converts wind speeds, aggregates hourly values, and formats local times. The browser sends only fixed city coordinates and uses HTTP caching. The [API terms](https://api.met.no/doc/TermsOfService) permit simple low-volume browser requests. Switch to a caching proxy before scaling up.
- [European Central Bank](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html) reference rates are retrieved through [Frankfurter](https://frankfurter.dev/) with the ECB provider selected. ByteQuant calculates conversions and changes between dated rates. The original reference data are [available free from the ECB](https://www.ecb.europa.eu/services/disclaimer/html/index.en.html).

### Optional research sources on the agent page

- [OpenAlex](https://openalex.org/about) by OurResearch releases its catalog data under CC0. Academic queries can request title, year and DOI from the anonymous public API within its shared free allowance. Only bibliographic references are shown. No articles, abstracts or illustrations are fetched.
- The [U.S. Geological Survey Earthquake Hazards Program](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php) supplies factual event data from its public worldwide M4.5+ feed. ByteQuant formats the most recent qualifying event and credits USGS with a link to the record. No maps, logos or third-party media are used. [USGS rights information](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits).
