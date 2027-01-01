# ByteQuant AI 8.6

The application version is independent of the model name. Model settings show the current version. The application also accepts valid 7.6, 7.7, 8.0, 8.0.1, 8.1, 8.2, 8.3, 8.4 and 8.5 tool sessions and preserves unfinished input.

## Stage 2 · Evidence and follow-up questions in 8.6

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

Stage 3 will compare engines and device-specific performance with unseen tasks and human review before selecting defaults. Device selection is unchanged in 8.6.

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
