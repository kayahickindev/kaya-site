import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { credentialGroups } from "../src/data/credentials.ts";
import { recordedReach, formatReach } from "../src/data/store-reach.ts";

const summary = readFileSync("src/data/llms.txt", "utf8");
const profile = readFileSync("src/data/llms-full.txt", "utf8");

test("the portfolio uses the store report floor without exposing source data", () => {
  const next = formatReach({ ...recordedReach, floor: 120_000, other: "private" });
  assert.equal(formatReach(recordedReach)?.display, "110K+");
  assert.deepEqual(next, {
    asOf: recordedReach.asOf,
    appStoreThrough: recordedReach.appStoreThrough,
    googlePlayThrough: recordedReach.googlePlayThrough,
    display: "120K+",
  });
});

test("ignore invalid, older and unrounded public store reports", () => {
  for (const value of [
    undefined,
    null,
    {},
    { floor: 120001 },
    { floor: 109_000 },
    { asOf: "2026-12-15" },
    { asOf: "2027-02-30" },
    { appStoreThrough: "yesterday" },
    { appStoreThrough: "2020-01-01" },
    { googlePlayThrough: "2001-01-01" },
    { asOf: "3000-01-01" },
    { googlePlayThrough: "2026-12-17" },
  ]) {
    const input = !value || !Object.keys(value).length ? value : { ...recordedReach, ...value };
    assert.equal(formatReach(input), null);
  }
});

test("public text uses store reach and omits retired performance claims", () => {
  for (const copy of [summary, profile]) {
    assert.doesNotMatch(copy, /GitHub (activity|skyline|contributions)|#activity/i);
    assert.match(copy, /https:\/\/github\.com\/kayahickindev\b/);
    assert.equal(copy.split("{{storeReport}}").length, 2);
    assert.match(copy, /Kaya Hickin is an entrepreneur and the co-founder and CTO of MyFutureSelf/);
    assert.match(copy, /\$3M\+ in (?:client )?sales pipeline/);
    assert.doesNotMatch(copy, /AI coaching app|weekend (?:experiment|project)|\$2M\+/);
    assert.doesNotMatch(
      copy,
      /paying subscribers|\b\d+[\d,]*\+? (qualified )?meetings|hundreds of (qualified )?meetings/i,
    );
  }
});

test("both founder references link to the five case studies and primary sources", async () => {
  const { siteConfig } = await import("../src/data/content.ts");
  for (const copy of [summary, profile]) {
    const links = new Set(
      Array.from(copy.matchAll(/\[[^\]]+\]\((https:\/\/[^)]+)\)/g), (match) => match[1]),
    );
    for (const { slug } of siteConfig.projects) {
      assert.ok(links.has(siteConfig.url + "/work/" + slug), slug);
    }
    assert.ok(links.has("https://myfutureselfapp.com/mission"));
    assert.ok(links.has("https://cintrifuse.com/cintrifuse-launches-first-efr-cohort/"));
  }
  for (const { source } of siteConfig.recognitions) {
    if (source) assert.ok(profile.includes("(" + source + ")"), source);
  }
});

test("the founder profile keeps the school private and the milestones consistent", () => {
  for (const copy of [summary, profile]) {
    assert.match(copy, /\$20K MRR in under three months/);
    assert.match(copy, /Cincinnati Business Courier named me to its 2026 Inno Under 25 list/);
    assert.match(copy, /Off Season II/);
    assert.match(copy, /[Vv]aledictorian/);
    assert.doesNotMatch(copy, /\b[A-Z][a-z]+ High School\b/);
  }
});

test("crawler profiles omit extra personal data and time-sensitive financial figures", () => {
  for (const copy of [summary, profile]) {
    assert.doesNotMatch(
      copy,
      /\b(?:GPA|citizenship|ARR)\b|annual recurring revenue|countries visited|per meeting we booked/i,
    );
    assert.match(copy, /middle school/i);
    assert.match(copy, /Luxembourg/i);
  }
});

test("all credential records have real artwork and an up-to-date public entry", () => {
  const records = credentialGroups.flatMap((group) => group.items);
  assert.equal(new Set(records.map((item) => item.id)).size, records.length);
  assert.equal(records.length, 16);
  assert.equal(new Set(records.map((item) => item.shortName)).size, records.length);
  for (const item of records) {
    for (const file of new Set([item.mark, item.darkMark ?? item.mark])) {
      assert.ok(existsSync(`public/logos/credentials/${file}`), item.id);
    }
    assert.ok(!("credentialId" in item), "Keep IDs out of the gallery data");
    assert.ok(existsSync(`src/app/credentials/artwork/${item.id}.webp`), item.id);
    const entry = profile.split("\n").find((line) => line.startsWith("- " + item.name + "."));
    assert.ok(
      entry?.includes(item.issuer) && entry.includes(item.earned) && entry.includes(item.kind),
      item.name,
    );
    if (item.verificationUrl) {
      const url = new URL(item.verificationUrl);
      assert.equal(url.protocol, "https:");
      assert.ok(["www.credly.com", "learn.microsoft.com"].includes(url.hostname));
    }
  }
});

test("five layers use unique tools and local artwork", async () => {
  const { siteConfig } = await import("../src/data/content.ts");
  const layers = siteConfig.techStack;
  assert.deepEqual(
    layers.map((layer) => layer.name),
    ["Workflow", "iOS", "Android", "Web", "Backend"],
  );
  const names = layers.flatMap((layer) => layer.tools.map((tool) => tool.name));
  assert.equal(names.length, new Set(names).size);
  assert.doesNotMatch(names.join(" "), /Responses API|Claude API|Whisper|ElevenLabs|Realtime/i);
  assert.deepEqual(
    layers[0].tools.map((tool) => tool.name),
    ["Claude Code", "Codex", "Ghostty", "Herdr", "Wispr Flow", "Granola"],
  );
  for (const { name } of layers[0].tools)
    for (const copy of [summary, profile]) assert.ok(copy.includes(name), name);
  for (const { name, icon, darkIcon } of layers.flatMap((layer) => layer.tools)) {
    for (const file of new Set([icon, darkIcon ?? icon])) {
      assert.ok(existsSync(`public/logos/${file}`), name);
    }
  }
});
