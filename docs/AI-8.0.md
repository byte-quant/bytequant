# ByteQuant AI 8.9

The application version is independent of the model name. Model settings show the current version. The application also accepts valid 7.6, 7.7, 8.0, 8.0.1, 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.6.1, 8.7, 8.7.1, 8.8, 8.8.1 and 8.8.2 tool sessions and preserves unfinished input.

## 8.9 · Context, local reasoning and sourced answers

The assistant combines local solvers, catalogue retrieval, optional network research and optional on-device models. A matching calculation runs locally. Other questions can still need a model, clarification or better evidence. The version number identifies the application, independently of model weights.

- Linear equations propagate coefficients through parentheses and check the result on both sides. Series, formulas, places and numeric code transformations can replay recent user instructions. Tools, attachments, source inspections and a locale change bound the replay.
- Python and JavaScript examples compose list transformations. The assistant prints code and an example call. It never runs submitted code. A new numeric programming request replaces the previous program.
- Ranking combines the current request with relevant earlier turns. A remembered revision can bring along its adjacent parent. Edits to an offline draft stay in memory, subject to the same private-data checks as other edits. Site search transfers an editable draft using a single-use session key. The link contains a random ID. Only Send submits the draft.
- Optional research uses the World Bank Indicators API for selected WDI series and the npm registry for the latest version and declared license of recognized packages. Requests use public identifiers and omit credentials. Missing years stay missing. Consecutive observations support a relative change. Country data must not be substituted for a city. WDI attribution follows the [World Bank terms](https://www.worldbank.org/en/about/legal/terms-of-use-for-datasets). Package source and README text are excluded.
- Short Wikipedia passages keep author-history links and CC BY-SA attribution. The answer and its copy avoid repeating the same quote. Publication metadata alone cannot establish paper findings.

### Reproducing the dialogue evaluation

Run the production build and then `python scripts/check-agent-dialogues.py /tmp/agent-results.jsonl` with Python Playwright and Chromium installed. Use a new output path. Append `legacy`, `transfer` or `threads` to select subsets. This optional local check is outside the regular static build and has no production dependency.

The fixtures cover 500 distinct single-message cases and 50 separate conversations with 152 messages. Each case starts in a new chat. Only a conversation meeting every turn's checks passes. The 390 × 840 browser blocks external traffic and service workers, selects local-only mode and records the actual rendered answers. The development fixtures have informed fixes. Their numeric, phrase and rejection checks are regression tests, not a blind estimate of factual accuracy. Review the saved outputs for relevance and completeness. Live web responses and model outputs need separate checks.

## 8.8.2 · Conversation and installed app

Short, independent requests can share one message. Each runs through the same local solvers with isolated context. If one part needs a model, only that part goes to the available on-device model. Remaining gaps are labeled. Replies to a pending question can retain the last local exchange even when they have no keywords in common.

The installed app accepts one supported file per launch where the browser supports file handling. Incoming shares stay in worker memory for up to two minutes or until claimed. Choose a file or shared text to attach to a draft. Additional offline pages can be downloaded from App settings for the current release. New sources and model downloads still require a connection.

## 8.8.1 · Section revisions

For known wordy phrases the editor can preview a local simplification without a model. When a model response is too close to the input, a change to a number, or a detected negation reversal, it keeps the input or labels the local fallback. The user decides which edits to apply.

## 8.8 · Local retrieval, editing and offline use

- The assistant can search the local thread list and, on explicit request, quote an earlier user question, retrieve its answer or show short excerpts from the last chat. The existing 12-thread, 48-turn and storage limits still apply. These local recalls stay out of the next model prompt. There is no account-level, cross-device memory.
- A short question about a text attachment uses sentence and paragraph chunks, ranked locally with BM25. Extractive answers preserve reference indices for the current reading session. Very long rows are split at word boundaries. For a two-year comparison both observations must be unique, refer to the requested field and use the same unit. File import still reads only the bounded prefix and reports truncation.
- Recognizable role delimiters, instruction overrides, secret requests and private records are filtered from retrieval, research and history. Screening is a second layer on top of prompt escaping, existing input limits and host-controlled actions. It cannot guarantee detection of every paraphrase.
- The last eligible plain answer can be edited, shortened by section or converted to a list, Markdown table or JSON. With Qwen loaded, single-section generation sends only the selected line to the local model. Applying is explicit and undo is available in the current editor. Manually changing a generated answer does not rerun a tool, publish content or rewrite any source.
- Public science questions can use the OpenAlex CC0 metadata catalog in place of book lookup. Original local explanations link to independent background reading in English at NASA, EIA, NHTSA and NOAA/NWS. No article body, logo, illustration, paid model or new third-party package was imported.
- On an offline navigation fallback the user can ask the worker to enumerate up to twelve previously visited tools and guides in their language whose entry HTML and linked bundles are available. The worker does not inspect answers, form inputs or model storage. Shell navigations without a query may use the cached entry after 3.5 seconds on a stalled network.

## 8.7.1 · Question interpretation and source relevance

Question wording alone can match a misleading publication title. The title scorer now discounts possessives and articles in questions and ignores common Chinese question prefixes. Direct English questions with a leading auxiliary also check the first subject word. These are lexical safeguards. They may reject useful paraphrases and cannot establish a publication’s findings.

Short questions can use a corrected spelling, including two missing internal letters in an unambiguous long vocabulary word. Short inverted questions are reordered only for supported patterns. The original text still drives permission checks, tools, and the user’s message in chat. An explicit search uses a corrected public subject only after the raw command passes the existing privacy checks. A spelling guess cannot turn a message into an explicit search command.

For some questions, the encyclopedia search omits filler words. A short title with a subject match can be supported by the selected passage. This does not add providers or extra requests. The settings panel identifies the current mode separately from the app version and the selected model size.

## Stage 3 · Device selection and output checks in 8.7

Device recommendations use the available adapter, installed profiles, browser memory and core hints, remaining storage, network availability and the optional data-saver signal. Some browsers withhold these values. The recommendation prefers a compatible cached profile over another large download and avoids automatically selecting advanced GPU weights on a limited device. A CPU-only browser can still read the storage estimate. A cached profile must pass the existing load-time integrity checks. A recommendation never starts a new download. The user can select another profile.

Short writing requests with a complete draft let the user accept it without waiting for generation. This interrupts the worker while keeping the accepted text. The separate stop button cancels the turn and returns the original request to the composer. The two actions must remain distinct.

When a local draft already exists, CPU refinement has a 7 second allowance, or 5.5 seconds on devices reporting at most four GB of RAM or two logical processors. Two consecutive slow unsuccessful attempts reduce the allowance to 3.5 seconds. A successful answer restores the original budget. Closing or reloading the model clears these counters. Explicitly accepting the draft does not count as a slow response. CPU refinement skips the second generation attempt for an already usable draft. These limits do not apply to downloading, loading, or requests that lack a local draft.

For explicit requests of two to twelve words, the CPU worker uses a bounded grammar from the existing Wllama runtime. Only trusted grammar fragments, an optional small vocabulary for supported descriptive topics and a validated word count shape decoding. For these topics, including libraries and cities, the model selects words from authored groups. Other requests use an open vocabulary. Explicit retries bypass the ordinary answer cache. A separate output check still counts words in the language of the answer. Short title candidates are checked for repeated halves before replacing an initial draft. Stronger claims about correctness, quality or speed require independent measurements on the intended hardware.

No extra checkpoint or dependency was added. See `tests/agent-adaptive.test.mjs` for the profile, timing, output and conversation cases. Test language quality separately from format and time. Count local drafts, model calls and accepted generations separately. The 0.8B and 2B CPU runs in a Chromium instance are not physical mobile or GPU benchmarks.

## Stage 2 · Evidence and follow-up questions in 8.6

The 8.6.1 patch keeps a complete first draft when the model times out or only announces a list of suggestions. Short, single-sentence stories with a clear subject have a local draft in each language. A few Turkish description and dialogue formats have additional drafts. These are limited, authored fallbacks. Only accepted model output is marked as generated by the model. Test the displayed final answer separately from the time to first draft.

- Paste a question and a short passage in one turn, for example “According to the text, what was the 2024 budget? The 2024 budget was £35. The 2025 budget was £80.” Try “What about 2025?” and then “[1]”. The reader ranks the original sentences again, keeps their numbers and requires an exact match for numeric identifiers. It quotes the matching text. It cannot infer facts absent from the passage.
- The reader accepts up to 20,000 characters, 160 sentences and 700 characters per sentence. It keeps the working text in memory for consecutive reading turns. A change of topic or thread ends the reading session. The document and the source inspection turns stay out of saved history and subsequent chat prompts.
- Immediately after a research result, enter a source number such as “[2]” or “Second source”. The answer uses the displayed records without sending another query. Wikipedia excerpts keep a link to attribution and the license. A bibliographic record alone cannot establish a study's findings.
- Research synthesis ranks evidence before prompting a ready model. It checks numbers and vocabulary against the records attached to each claim, rejects dangling references and keeps the underlying records if the model fails. These checks cannot prove factual accuracy or detect every reversed or misleading claim.
- Short writing requests now check explicit word counts. For supported briefs, a model reply is compared with the local draft before display. A very short acknowledgement or a heading that drops the entire topic can be discarded. The checks are heuristics and can miss low-quality replies.
- Run `node --experimental-strip-types --import ./tests/register-ts-loader.mjs tests/agent-grounding.test.mjs` for the four-language regression cases.

## Stage 1 · Local routing in 8.5

The small classifier under `app/lib/agent-intent.ts` predicts a task or a topic. It has separate parameters for Turkish, English, German and simplified Chinese. Character features tolerate some inflection and typing variation. Out-of-scope examples and a minimum score and margin let the classifier abstain. These scores have no probabilistic interpretation. A topic prediction cannot run a tool, trigger network access, override protected flows or certify factual accuracy.

- Train with `npm run train:agent` after changing the original labelled examples or the feature extractor. Training solves regularized kernel ridge regression, quantizes coefficients in units of 1/4096, then saves JSON. The test suite verifies the artifact against a fresh solve. No training code runs in the browser. Only the current language's projection is computed on first use.
- Evidence retrieval checks both the subject and the requested effect. A successful match returns a human-authored explanation. The meal planner combines a grain, available vegetables and portions and rescales quantities on follow-up turns. It has limited ingredient coverage and cannot guarantee dietary suitability.
- Short writing requests can have a local draft while an enabled generator runs. For a supported draft, allow 9 seconds for a readable preview and 12 in total. The UI shows the first draft until the model's final text passes output checks. Unfinished text stays out of history. Other requests retain the limits below. Neither the classifier nor the planner generates unrestricted text. Qwen or an already available local browser model handles generative inference.
- Evaluation must distinguish intent, answer usefulness, generation attempts, accepted model text, fallback and end-to-end time. Reusing edited prompts measures regressions. Reserve new prompts to measure transfer.

### Commercial-use options reviewed

| Component | Upstream license | Decision |
| --- | --- | --- |
| [Qwen3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B) and [2B](https://huggingface.co/Qwen/Qwen3.5-2B) | Apache-2.0 | Keep the existing optional CPU profiles. Downloads remain opt-in. |
| [Multilingual E5 small](https://huggingface.co/intfloat/multilingual-e5-small) | MIT | Candidate for a separate retrieval experiment. About 118M parameters, only worth the extra download if it improves retrieval on held-out examples. |
| [Multilingual MiniLM L12 v2](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2) | Apache-2.0 | Alternative sentence encoder for the same experiment. Check the actual converted distribution before adoption. |
| [SmolLM2 360M Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct) | Apache-2.0 | Smaller candidate. No verified four-language quality advantage, so excluded from this release. |

No new pretrained checkpoint, hosted inference endpoint, external training corpus, paid plan or runtime dependency ships with this change. Existing notices and download sources are in THIRD_PARTY_NOTICES.md.

## Conversation behavior inherited from 8.4

Inference on a ready Qwen engine has a 12 second limit to the first readable preview and a 20 second total budget, including repair. When a candidate answer is already available these drop to 6 and 10 seconds. Optional research synthesis has 8 and 12 seconds. Downloads and model initialization are separate. The app interrupts late generations, discards incomplete text and keeps a useful local response where available. These limits do not guarantee that a device can generate an answer in time.

Recent chats groups exchanges under the first eligible question. Starting or switching chats stores up to twelve inactive conversations per language in the tab, within a 480,000-character archive. Each restored chat passes the existing conversation limits. Deleting a chat asks for confirmation. Private turns, attachments and web briefs stay out of the archive. With Web off, new turns remain in memory only. The device data controls also clear the archive.

The Studio entry below the composer and the sidebar shortcut launch the same editor. Local kitchen replies scale ingredient amounts and keep cooking times fixed. Changing the subject ends the scaling context. Short factual lookups use local tables and browser locale data. Unsupported questions may require research or a generative model. Topic matching discounts question words and rejects a conflicting year.

For CPU inference, short plain requests can use a smaller prompt. Complete sentences can appear before the final response. Output checks catch several repetition and instruction leaks but cannot prove a claim. Slow rejected generations do not trigger a second full wait. The WebAssembly runtime uses one thread unless cross-origin isolation is available. Hardware WebGPU and larger models depend on device support and explicit user activation.

The engine and checkpoint licenses are documented in THIRD_PARTY_NOTICES.md. Model sampling was checked against the [Qwen model card](https://huggingface.co/Qwen/Qwen3.5-0.8B) and the [Wllama runtime documentation](https://github.com/ngxson/wllama). This release adds no network provider or paid inference dependency.

## Reasoning and conversation in 8.3

Fast mode can evaluate strict comparison chains, check conflicting premises, explain a possible arithmetic or geometric continuation, and reuse compatible measurements for a follow-up question. Small offline explanations support concrete examples. Short notes use explicit labels, for example “Remember: team color = amber” and “What was team color?”. They are drawn from recent user turns in the current conversation. They are not external evidence.

When an on-device model is enabled, calculations and supported direct answers still use local functions. Open-ended requests can use generative inference. The small model has a shorter Turkish writing prompt and the answer filter can reject restated instructions or a broken sentence count. A rejected completion may leave a Fast answer. Short explicit requests such as “According to the text, when does registration open? [passage]” retrieve matching sentences with their original sentence numbers, without sending the passage for web research. This is extractive retrieval and does not check the truth of the passage. Quality varies with language, prompt, browser capabilities and profile.

## Local tasks in 8.2

Fast mode can revise a shared bill, adjust successive discounts, price a fuel estimate or change the statistic for a list of numbers. Only adjacent turns in the same language count. Switching to a file, web search, workflow or model response ends that chain. Meal ideas use a limited set of ingredients. Study plans divide the requested duration into timed blocks. The built-in explanations, draft letters and poems cover specific subjects.

The studio accepts two-color gradients and separate background and title colors. Its project file preserves the direction and photo crop focus. Alignment guides stay in the editor. Export uses the same artwork as the preview. Older projects without the new fields still use a solid background and a centered photo.

## How a reply is produced

- Fast mode can handle recognized calculations, files, conversions and short conversational exchanges using local code. It can ask for missing information or respond to a hypothetical without sending a search request.
- When a user starts Qwen, the model can use selected context to draft and revise answers. The model runs on the device. Hardware, available memory and browser support determine which profiles work. A smaller CPU model can produce fluent but incorrect text, especially when translating. For supported language pairs the app first tries a translation pack already installed in the browser.
- On compatible browsers, Fast mode can use the Prompt API for open questions if the browser reports a model already available for the interface language. It skips a model that needs downloading, times out stalled requests and releases the session. Files and tool workflows are excluded from this path.
- Automatic research can send public search terms to reference providers. Providers see the device IP address. Filters can miss private details. Use **Device only** for a private conversation. A supported source lookup can return a short excerpt with attribution, structured data, or links. When Qwen is active, it may also return a separate interpretation. Citation and number checks cannot establish that every claim follows from its source.

A change of subject drops unrelated turns from the model prompt. A short request alone does not pull in the last answer. Explicit edits, shared subjects and relevant preferences still carry context forward.

## Local CPU profiles and offline use

Qwen3.5 runs on a dedicated WebAssembly worker with the 0.8B (533 MB) or 2B (1.28 GB) profile. The visitor chooses when to download. The downloaded size excludes runtime memory. The larger profile can be slow on a phone. Both models can produce irrelevant or inaccurate answers, including fluent mistakes in Turkish. A source link, date and unit help check an answer.

The CPU files are pinned by revision. Check the upstream Apache-2.0 model card, the LFS size and SHA-256, then recompute the checksums in file order for each 16 MiB block. Each cache key includes the model revision. The worker verifies blocks again before loading. The PWA keeps application assets in a separate cache. An offline model needs the full set of weights and a prior online start of the worker and runtime. Clearing site data removes both.

The web reader ranks short source passages according to the question. A quotation includes its source and license. An interpretation is labeled separately. Topical overlap and citation checks cannot prove that a response follows from its sources.

## Release checks

Use the Turkish, English, German and Chinese agent routes. Include a narrow phone viewport and a desktop viewport.

1. Open a prompt category, choose a sample and edit it. No query should run until the user sends it. Selecting a different prompt must preserve an unfinished draft.
2. Ask a question that needs clarification. Follow it with a creative scenario, a request to explain the reasoning, and an edit. Then switch to a calculation. Check that the request stays in the right mode.
3. Compare two public subjects and ask about the second. Check the source links and whether a shared name led to the wrong entity.
4. Select **Device only**. Inspect requests while counting the words in a local file and asking for a web search. Neither action should send a search request.
5. Test an installed model, cancellation and unsupported hardware separately. Check that a failed response leaves the previous answer usable.
6. Check direct entry and navigation from a publisher page. The chat document should have no AdSense bootstrap. Other publisher pages retain the configured tag.

The release workflow runs static audits and automated tests. Publisher account status and AdSense acceptance require separate verification.
