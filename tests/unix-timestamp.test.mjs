import assert from "node:assert/strict";
import test from "node:test";
import { parseUnixTimestamp } from "../app/lib/unix-timestamp.ts";

test("explicit units distinguish a small millisecond value from the same number of seconds", () => {
  assert.equal(parseUnixTimestamp("1000", "milliseconds").date.toISOString(), "1970-01-01T00:00:01.000Z");
  assert.equal(parseUnixTimestamp("1000", "seconds").date.toISOString(), "1970-01-01T00:16:40.000Z");
  assert.equal(parseUnixTimestamp("-1", "milliseconds").date.toISOString(), "1969-12-31T23:59:59.999Z");
  assert.equal(parseUnixTimestamp("-1", "seconds").date.toISOString(), "1969-12-31T23:59:59.000Z");
});

test("auto retains familiar Unix conversions and preserves fractional seconds", () => {
  for (const [input, unit] of [["1704067200", "seconds"], ["1704067200000", "milliseconds"]]) {
    const r = parseUnixTimestamp(input, "auto");
    assert.equal(r.unit, unit);
    assert.equal(r.date.toISOString(), "2024-01-01T00:00:00.000Z");
  }
  assert.equal(parseUnixTimestamp(" +0.125 ", "seconds").date.toISOString(), "1970-01-01T00:00:00.125Z");
});

test("empty, ambiguous number notation and out-of-range timestamps give no result", () => {
  for (const input of ["", "  ", "abc", "0x10", "1e3", "42,5", "9999999999999999999999"]) {
    assert.equal(parseUnixTimestamp(input, "auto"), null, input);
  }
});
