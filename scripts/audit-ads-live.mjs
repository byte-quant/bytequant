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
    "--proto", "=http,https", "--proto-redir", "=https", "--max-time", "25",
    "--user-agent", agent, "--write-out", "\n%{http_code}\t%{url_effective}\t%{num_redirects}\t%{content_type}", address,
  ], { maxBuffer: 4 * 1024 * 1024 });
  const split = response.lastIndexOf(10);
  const [status, target, hops, type] = response.subarray(split + 1).toString().split("\t");
  console.log([address, agent, status, target, hops + " redirects", type].join(" · "));
  assert.equal(status, "200");
  assert.equal(target, expectedUrl);
  assert.equal(type.split(";")[0].trim().toLowerCase(), kind);
  return response.subarray(0, split);
}

for (const address of [url, "http://bytequant.org/ads.txt", "https://www.bytequant.org/ads.txt", "http://www.bytequant.org/ads.txt"]) {
  assert.ok(check(address, "ByteQuant-Publisher-Check", url, "text/plain").equals(seller), "Seller bytes differ at " + address);
}
for (const agent of ["Googlebot", "Mediapartners-Google", "AdsBot-Google"]) {
  assert.ok(check(url, agent, url, "text/plain").equals(seller), "Seller mismatch for " + agent);
}
const robots = root + "/robots.txt";
const rules = check(robots, "Mediapartners-Google", robots, "text/plain").toString().replaceAll("\r", "");
// Fail closed on changes to ByteQuant's simple allow-all except /__debug policy.
const groups = rules.split(/(?=^User-Agent:)/im);
for (const name of ["*", "Googlebot", "Mediapartners-Google", "AdsBot-Google"]) {
  const specific = groups.filter(g => g.split("\n")[0].toLowerCase() === "user-agent: " + name.toLowerCase());
  const candidates = specific.length ? specific : groups.filter(g => /^user-agent: \*$/im.test(g));
  assert.ok(candidates.length, "Missing robots policy for " + name);
  for (const group of candidates) {
    assert.match(group, /^Allow: \/$/im);
    for (const [, path] of group.matchAll(/^Disallow:[ \t]*(.*)$/gim)) {
      assert.ok(["", "/__debug"].includes(path.trim()), "Review changed robots exclusion for " + name);
    }
  }
}
const home = check(root + "/", "ByteQuant-Publisher-Check", root + "/", "text/html").toString();
const meta = home.match(/<meta\b[^>]*\bname="google-adsense-account"[^>]*>/i)?.[0];
assert.ok(meta?.includes('content="ca-' + publisher + '"'), "The home publisher tag does not match ads.txt");
console.log("Public seller record, crawler routes, robots and publisher tag agree.");
