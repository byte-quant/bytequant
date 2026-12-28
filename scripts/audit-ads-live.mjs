// Manual network check. Uses curl so local proxy settings apply to HTTP and HTTPS.
// A crawler user agent tests the public response, not Google's private account status.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const seller = readFileSync(new URL("../public/ads.txt", import.meta.url));
const publisher = /^google\.com, (pub-\d{16}), DIRECT, f08c47fec0942fa0\n?$/.exec(seller.toString())?.[1];
assert.ok(publisher, "Expected one Google direct seller record");
const root = "https://bytequant.org";
const url = root + "/ads.txt";

function check(address, agent, expectedUrl, kind) {
  const response = execFileSync("curl", [
    "-q", "--fail", "--silent", "--show-error", "--location", "--max-redirs", "5",
    "--compressed", "--header", "Cache-Control: no-cache", "--proto", "=http,https", "--proto-redir", "=https", "--max-time", "25",
    "--user-agent", agent, "--write-out", "\n%{http_code}\t%{url_effective}\t%{num_redirects}\t%{content_type}", address,
  ], { maxBuffer: 4 * 1024 * 1024 });
  const split = response.lastIndexOf(10);
  const [status, target, hops, type] = response.subarray(split + 1).toString().split("\t");
  console.log([address, agent, status, target, hops + " redirects", type].join(" · "));
  assert.equal(status, "200");
  // A single canonical hop is intentional for the alternate origins.
  assert.equal(Number(hops), address === expectedUrl ? 0 : 1, "Unexpected redirect chain at " + address);
  assert.equal(target, expectedUrl);
  assert.equal(type.split(";")[0].trim().toLowerCase(), kind);
  return response.subarray(0, split);
}

const origins = [root, "http://bytequant.org", "https://www.bytequant.org", "http://www.bytequant.org"];
const agents = ["ByteQuant-Publisher-Check", "Googlebot", "Mediapartners-Google", "AdsBot-Google"];
// A working HTTPS origin can still mask an HTTP-only denial, a challenge on
// www or a different robots response. Probe actual GET bodies for every pair.
const failures = [];
function probe(label, task) {
  try { task(); }
  catch(error) { failures.push(label + " · " + error.message); }
}
for (const agent of agents) {
  for (const origin of origins) {
    const address = origin + "/ads.txt";
    probe(agent + " " + address, () => {
      const body = check(address, agent, url, "text/plain");
      assert.ok(body.equals(seller), "Seller record changed or replaced with a challenge");
    });
  }
  const robots = root + "/robots.txt";
  probe(agent + " " + robots, () => {
    const rules = check(robots, agent, robots, "text/plain").toString().replaceAll("\r", "");
    const groups = rules.split(/(?=^User-Agent:)/im);
    const specific = groups.filter(g => g.split("\n")[0].toLowerCase() === "user-agent: " + agent.toLowerCase());
    const candidates = specific.length ? specific : groups.filter(g => /^user-agent: \*$/im.test(g));
    assert.ok(candidates.length, "Missing robots policy");
    for (const group of candidates) {
      assert.match(group, /^Allow: \/$/im);
      for (const [, path] of group.matchAll(/^Disallow:[ \t]*(.*)$/gim)) {
        assert.ok(["", "/__debug"].includes(path.trim()), "Review changed robots exclusion");
      }
    }
  });
}
assert.equal(failures.length,0,failures.join("\n"));
const home = check(root + "/", "ByteQuant-Publisher-Check", root + "/", "text/html").toString();
const meta = home.match(/<meta\b[^>]*\bname="google-adsense-account"[^>]*>/i)?.[0];
assert.ok(meta?.includes('content="ca-' + publisher + '"'), "The home publisher tag does not match ads.txt");
console.log("Public seller record, crawler routes, robots and publisher tag agree.");
console.log("AdSense dashboard status is separate. Sites > bytequant.org > Check for updates.");
