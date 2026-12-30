# ByteQuant AI 8.3

The application version is independent of the model name. Model settings show the current version. The application also accepts valid 7.6, 7.7, 8.0, 8.0.1, 8.1 and 8.2 tool sessions and preserves unfinished input.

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
