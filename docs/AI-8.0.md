# ByteQuant AI 8.0.1

The application version is independent of the model name. Model settings show the current version. The application also accepts valid 7.6, 7.7 and 8.0 tool sessions and preserves unfinished input.

## How a reply is produced

- Fast mode can handle recognized calculations, files, conversions and short conversational exchanges using local code. It can ask for missing information or respond to a hypothetical without sending a search request.
- When a user starts Qwen, the model can use selected context to draft and revise answers. The model runs on the device. Hardware, available memory and browser support determine which profiles work. A smaller CPU model can produce fluent but incorrect text, especially when translating. For supported language pairs the app first tries a translation pack already installed in the browser.
- On compatible browsers, Fast mode can use the Prompt API for open questions if the browser reports a model already available for the interface language. It skips a model that needs downloading, times out stalled requests and releases the session. Files and tool workflows are excluded from this path.
- Automatic research can send public search terms to reference providers. Providers see the device IP address. Filters can miss private details. Use **Device only** for a private conversation. A supported source lookup can return a short excerpt with attribution, structured data, or links. When Qwen is active, it may also return a separate interpretation. Citation and number checks cannot establish that every claim follows from its source.

A change of subject drops unrelated turns from the model prompt. A short request alone does not pull in the last answer. Explicit edits, shared subjects and relevant preferences still carry context forward.

## Release checks

Use the Turkish, English, German and Chinese agent routes. Include a narrow phone viewport and a desktop viewport.

1. Open a prompt category, choose a sample and edit it. No query should run until the user sends it. Selecting a different prompt must preserve an unfinished draft.
2. Ask a question that needs clarification. Follow it with a creative scenario, a request to explain the reasoning, and an edit. Then switch to a calculation. Check that the request stays in the right mode.
3. Compare two public subjects and ask about the second. Check the source links and whether a shared name led to the wrong entity.
4. Select **Device only**. Inspect requests while counting the words in a local file and asking for a web search. Neither action should send a search request.
5. Test an installed model, cancellation and unsupported hardware separately. Check that a failed response leaves the previous answer usable.
6. Check direct entry and navigation from a publisher page. The chat document should have no AdSense bootstrap. Other publisher pages retain the configured tag.

The release workflow runs static audits and automated tests. Publisher account status and AdSense acceptance require separate verification.
