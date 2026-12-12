import assert from "node:assert/strict";
import test from "node:test";
import { metricsUpdatedLabel } from "../src/components/aperture.ts";
import { storeReach } from "../src/data/store-reach.ts";

test("the caption uses the published UTC date rather than the visitor's date", () => {
  assert.equal(metricsUpdatedLabel("2026-12-11T00:16:00Z"), "updated Dec 11");
  assert.equal(metricsUpdatedLabel("2026-12-10T22:16:00-05:00"), "updated Dec 11");
});

test("fallback and unknown freshness never claim to be live or updated today", () => {
  for (const timestamp of ["fallback", "", "not-a-date"]) {
    assert.equal(metricsUpdatedLabel(timestamp), "");
  }
});

test("the activity total and the rounded Home figure describe the same downloads", () => {
  const installs = 85_860 + 22_946;
  assert.equal(storeReach.downloads, installs.toLocaleString("en-US"));
  assert.equal(storeReach.users, `${Math.floor(installs / 1000)}K+`);
});
