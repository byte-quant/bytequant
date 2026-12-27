import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { WORKSPACE_AGENT_INPUT_KEY, WORKSPACE_TOOL_START_KEY, readWorkspaceAgentGoal, readWorkspaceAgentInput, readWorkspaceHandoff, readWorkspaceToolStart } from "../app/lib/workspace-handoff.ts";
import { COLLABORATION_SIGNAL_LIFETIME_MS, createCollaborationSafetyCode, decodeCollaborationSignal, encodeCollaborationSignal } from "../app/lib/workspace-p2p.ts";
import { createWorkspaceRecipe, decodeWorkspaceRecipe, encodeWorkspaceRecipe } from "../app/lib/workspace-recipe.ts";
import { assertWorkspaceQuota, decryptWorkspace, encryptWorkspace } from "../app/lib/workspace-storage.ts";
import { WORKSPACE_MAX_NODES, changeWorkspaceInput, createWorkspace, documentFromRecipe, layoutWorkspaceGraph, propagateWorkspaceOutput, validateWorkspaceDocument, workspaceGraphSummary } from "../app/lib/workspace-types.ts";

function sampleWorkspace() {
  const document = createWorkspace("en", "Private workflow");
  document.nodes = [
    { id: "node-json", toolSlug: "json-bicimlendirici", title: "JSON Formatter", x: 20, y: 30, input: '{"secret":"value"}', output: "", status: "ready" },
    { id: "node-csv", toolSlug: "json-csv-donusturucu", title: "JSON CSV", x: 320, y: 30, input: "", output: "", status: "idle" },
  ];
  document.edges = [{ id: "edge-json-csv", from: "node-json", to: "node-csv" }];
  return document;
}

test("workspace schema preserves bounded nodes and deterministic output handoff", () => {
  const document = sampleWorkspace();
  assert.equal(validateWorkspaceDocument(document), true);
  const next = propagateWorkspaceOutput(document, "node-json", "formatted-json");
  assert.equal(next.nodes[0].output, "formatted-json");
  assert.equal(next.nodes[1].input, "formatted-json");
  assert.equal(next.nodes[1].status, "ready");
  const layout = layoutWorkspaceGraph(document);
  assert.ok(layout.nodes[1].x > layout.nodes[0].x);
  assert.deepEqual(workspaceGraphSummary(next), { nodes: 2, edges: 1, ready: 1, complete: 1, errors: 0 });

  const overflow = structuredClone(document);
  overflow.nodes = Array.from({ length: WORKSPACE_MAX_NODES + 1 }, (_, index) => ({ ...document.nodes[0], id: `node-${index}` }));
  assert.equal(validateWorkspaceDocument(overflow), false);
});

test("URL recipes compress configuration and exclude sensitive content by default", async () => {
  const document = sampleWorkspace();
  const safeRecipe = createWorkspaceRecipe(document);
  assert.equal(safeRecipe.nodes[0].input, "");
  const code = await encodeWorkspaceRecipe(safeRecipe);
  assert.match(code, /^(?:g1|j1)\./);
  const decoded = await decodeWorkspaceRecipe(code);
  assert.equal(decoded.nodes.length, 2);
  assert.equal(documentFromRecipe(decoded).nodes[0].output, "");

  const explicit = await decodeWorkspaceRecipe(await encodeWorkspaceRecipe(createWorkspaceRecipe(document, true)));
  assert.equal(explicit.nodes[0].input, '{"secret":"value"}');
  await assert.rejects(() => decodeWorkspaceRecipe("g1.invalid***"));
});

test("IndexedDB payload encryption uses non-extractable AES-GCM and detects tampering", async () => {
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  assert.equal(key.extractable, false);
  const document = sampleWorkspace();
  const record = await encryptWorkspace(document, key);
  assert.equal(record.algorithm, "AES-GCM-256");
  assert.notEqual(record.ciphertext.includes("secret"), true);
  assert.deepEqual(await decryptWorkspace(record, key), document);
  const tampered = { ...record, ciphertext: `${record.ciphertext.slice(0, -4)}AAAA` };
  await assert.rejects(() => decryptWorkspace(tampered, key));
});

test("storage quota guard reserves headroom before encrypted IndexedDB writes", () => {
  assert.doesNotThrow(() => assertWorkspaceQuota({ quota: 10_000_000, usage: 1_000_000 }, 1_000_000));
  assert.throws(() => assertWorkspaceQuota({ quota: 10_000_000, usage: 9_500_000 }, 300_000), /workspace-quota/);
  assert.throws(() => assertWorkspaceQuota(undefined, 5_100_000), /workspace-size/);
});

test("manual WebRTC signaling is expiring, bounded, typed, and room-scoped", async () => {
  const issuedAt = 1_800_000_000_000;
  const offer = { v: 2, kind: "offer", roomId: "room-abcd", offerId: "offer-abcde", from: "peer-abcde", issuedAt, sdp: { type: "offer", sdp: "v=0\r\na=fingerprint:sha-256 AA:BB\r\n" } };
  const code = encodeCollaborationSignal(offer);
  assert.match(code, /^p2\./);
  assert.deepEqual(decodeCollaborationSignal(code, issuedAt + 1_000), offer);
  assert.throws(() => decodeCollaborationSignal(code, issuedAt + COLLABORATION_SIGNAL_LIFETIME_MS + 1));
  assert.throws(() => decodeCollaborationSignal("p2.not-valid***", issuedAt));
  const first = await createCollaborationSafetyCode("room-abcd", "peer-a", "peer-b", "a=fingerprint:sha-256 AA:BB", "a=fingerprint:sha-256 CC:DD");
  const reverse = await createCollaborationSafetyCode("room-abcd", "peer-b", "peer-a", "a=fingerprint:sha-256 CC:DD", "a=fingerprint:sha-256 AA:BB");
  assert.equal(first, reverse);
  assert.match(first, /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  await assert.rejects(() => createCollaborationSafetyCode("room-abcd", "peer-a", "peer-b"), /safety-code-material/);
});

test("tool handoff rejects forged paths, password-sized data, and malformed ids", () => {
  const valid = { version: 1, workspaceId: "ws-abcdef", nodeId: "node-abcdef", toolSlug: "json-bicimlendirici", input: "{}", output: "", returnPath: "/en/workstation", completed: false };
  assert.deepEqual(readWorkspaceHandoff(JSON.stringify(valid)), valid);
  assert.equal(readWorkspaceHandoff(JSON.stringify({ ...valid, returnPath: "https://attacker.example" })), null);
  assert.equal(readWorkspaceHandoff(JSON.stringify({ ...valid, toolSlug: "../escape" })), null);
  assert.equal(readWorkspaceAgentGoal("  compare two JSON documents  "), "compare two JSON documents");
  assert.equal(readWorkspaceAgentGoal("x"), null);
  assert.equal(WORKSPACE_AGENT_INPUT_KEY, "bytequant:workstation-agent-input:v1");
  assert.equal(readWorkspaceAgentInput("  {\"safe\":true}  "), '{"safe":true}');
  assert.equal(readWorkspaceAgentInput("   "), null);
  assert.equal(readWorkspaceAgentInput("x".repeat(200_001)), null);
  const toolStart = { version: 1, toolSlug: "json-bicimlendirici", input: '{"safe":true}', locale: "tr", createdAt: Date.now() };
  assert.equal(WORKSPACE_TOOL_START_KEY, "bytequant:workstation-tool-start:v1");
  assert.deepEqual(readWorkspaceToolStart(JSON.stringify(toolStart)), toolStart);
  assert.equal(readWorkspaceToolStart(JSON.stringify({ ...toolStart, toolSlug: "../escape" })), null);
  assert.equal(readWorkspaceToolStart(JSON.stringify({ ...toolStart, locale: "fr" })), null);
  assert.equal(readWorkspaceToolStart(JSON.stringify({ ...toolStart, createdAt: Date.now() - 21 * 60 * 1000 })), null);
});

test("workstation keeps Agent input, guided navigation, localized loading, and locale-safe recipe routes", async () => {
  const [client, loader] = await Promise.all([
    readFile(new URL("../app/components/WorkstationClient.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/WorkstationLoader.tsx", import.meta.url), "utf8"),
  ]);

  assert.ok(client.includes("readWorkspaceAgentInput(sessionStorage.getItem(WORKSPACE_AGENT_INPUT_KEY))"));
  assert.ok(client.includes("input: index === 0 ? (inputHandoff ?? planHandoff.goal) : \"\""));
  assert.ok(client.includes("sessionStorage.removeItem(WORKSPACE_AGENT_INPUT_KEY)"));
  assert.ok(client.includes('pathFor(locale, "workstation")}?recipe='));
  assert.ok(client.includes('search.replace("{count}", String(publicTools.length))'));
  assert.ok(client.includes("Quick workflow planner"));
  assert.ok(client.includes("Schneller Ablaufplaner"));
  assert.ok(client.includes("快速流程规划器"));
  assert.ok(client.includes("workspaceFlowCopy[locale].runNext"));
  assert.ok(client.includes('className="workspace-guided-dashboard"'));
  assert.ok(client.includes('!guidedMode && <nav className="workspace-mobile-nav"'));
  assert.ok(client.includes("setOnboardingOpen(true)"));
  assert.ok(!client.includes("setOnboardingOpen(!alreadyStarted"));
  assert.doesNotMatch(client, /\b309\b/u);

  assert.ok(loader.includes("ByteQuant İş İstasyonu cihazınızda hazırlanıyor…"));
  assert.ok(loader.includes("ByteQuant Workstation is loading on your device…"));
  assert.ok(loader.includes("ByteQuant Workstation wird auf Ihrem Gerät geladen…"));
  assert.ok(loader.includes("ByteQuant 工作站正在您的设备上加载…"));
});

test("changing an upstream input invalidates every derived result, including cycles, and leaves other branches alone", () => {
  const flow = sampleWorkspace();
  flow.nodes.push({...flow.nodes[1],id:"last"}, {...flow.nodes[0],id:"independent"});
  flow.edges.push({id:"next",from:"node-csv",to:"last"});
  let completed = propagateWorkspaceOutput(flow, "node-json", "derived");
  completed = propagateWorkspaceOutput(completed, "node-csv", "last input");
  completed = propagateWorkspaceOutput(completed, "last", "last result");
  completed.edges.push({id:"cycle",from:"last",to:"node-json"});
  const revised = changeWorkspaceInput(completed, "node-json", "changed");
  assert.deepEqual(revised.nodes.slice(0,3).map(n=>[n.input,n.output,n.status]),
    [["changed","","ready"],["","","idle"],["","","idle"]]);
  assert.equal(revised.nodes[3], completed.nodes[3]);
  assert.equal(completed.nodes[2].output, "last result");
  completed.nodes[2].input = "manual";
  const rerun = propagateWorkspaceOutput(completed, "node-json", "revised");
  assert.equal(rerun.nodes[1].input, "revised");
  assert.equal(rerun.nodes[2].input, "manual");
  assert.equal(rerun.nodes[2].output, "");
});
