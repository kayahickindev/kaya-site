// Run against next start. Fetch raw markup so injecting metadata during hydration cannot pass.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3461");
assert.ok(base.protocol === "http:" && ["127.0.0.1", "[::1]"].includes(base.hostname));
const origin = "https://kayahickin.com";
const pages = ["/", "/about", "/work", "/credentials", "/stack", "/contact"];
const cases = ["myfutureself", "appointra", "leadboost-pro", "dog-ai", "viral-loop"]
  .map((slug) => "/work/" + slug);
const paths = [...pages, ...cases];
const canonical = (path) => origin + path;

async function get(path, mime) {
  const res = await fetch(base.origin + path, { redirect: "error" });
  assert.equal(res.status, 200, path);
  assert.match(res.headers.get("content-type"), mime, path);
  return res;
}

test("sitemap lists the canonical pages once and is linked from robots.txt", async () => {
  const xml = await (await get("/sitemap.xml", /xml/)).text();
  const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
  assert.deepEqual(urls.sort(), paths.map(canonical).sort());
  const robots = await (await get("/robots.txt", /text\/plain/)).text();
  assert.ok(robots.includes("Sitemap: " + canonical("/sitemap.xml")));
  assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/im);
});

test("the profile feed stays separate from the indexed portfolio", async () => {
  const res = await fetch(new URL("/api/profile-metrics", base));
  assert.ok([200, 503].includes(res.status));
  assert.equal(res.headers.get("x-robots-tag"), "noindex");
  if (res.status === 503) assert.equal(res.headers.get("cache-control"), "no-store");
});

for (const [entry, path] of [["/linkedin", "/"], ["/linkedin/work", "/work"]]) {
  test(entry + " serves the original page and its link preview without redirecting", async () => {
    const page = await (await get(path, /text\/html/)).text();
    const html = await (await get(entry, /text\/html/)).text();
    for (const selector of [/<title>[^<]+<\/title>/, /<meta property="og:image"[^>]+>/, /<h1\b[^>]*>.*?<\/h1>/s]) {
      assert.match(html, selector);
      assert.equal(html.match(selector)[0], page.match(selector)[0]);
    }
    const featured = entry === "/linkedin/work";
    const url = canonical(featured ? entry : path);
    assert.equal(new URL(html.match(/<link rel="canonical" href="([^"]+)"/)[1]).href, url);
    assert.equal(new URL(html.match(/property="og:url" content="([^"]+)"/)[1]).href, url);
    if (featured) assert.match(html, /<meta name="robots" content="noindex, follow"/);
  });
}

const titles = new Set();
const descriptions = new Set();
const previews = new Set();
for (const path of paths) {
  test(path + " has a single canonical, server-rendered graph and distinct preview", async () => {
    const html = await (await get(path, /text\/html/)).text();
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    const links = [...markup.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
    assert.deepEqual(links.map((match) => new URL(match[1]).href), [canonical(path)]);
    assert.match(markup, /<meta name="robots" content="index, follow"/);
    const scripts = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    assert.equal(scripts.length, 1);
    const data = JSON.parse(scripts[0][1]);
    assert.equal(data["@context"], "https://schema.org");
    const graph = data["@graph"];
    const person = graph.find((node) => node["@type"] === "Person");
    const page = graph.find((node) => node.url === canonical(path) && node["@id"].endsWith("#page"));
    assert.equal(person.name, "Kaya Hickin");
    assert.equal(page.author["@id"], canonical("/#kaya"));
    assert.equal(person["@id"], page.author["@id"]);
    assert.equal(person.url, canonical("/about"));
    assert.ok(page.name.includes(person.name) && !titles.has(page.name));
    assert.ok(page.description.includes(person.name) && !descriptions.has(page.description));
    titles.add(page.name);
    descriptions.add(page.description);
    const ogURL = markup.match(/property="og:url" content="([^"]+)"/);
    assert.equal(new URL(ogURL[1]).href, page.url);
    assert.doesNotMatch(html, /#activity|github-contributions|api\.github\.com\/users/);
    if (path !== "/") {
      const trail = cases.includes(path) ? ["/", "/work", path] : ["/", path];
      assert.deepEqual(page.breadcrumb.itemListElement.map((c) => [c.position, c.item]),
        trail.map((p, i) => [i + 1, canonical(p)]));
    }
    if (path === "/about" || path === "/") {
      assert.equal(page.mainEntity["@id"], person["@id"]);
      const company = graph.find((node) => node["@id"] === person.worksFor["@id"]);
      assert.equal(company.name, "MyFutureSelf");
      assert.equal(person.sameAs.length, 4);
      assert.ok(!person.sameAs.includes(company.url));
    }
    if (path === "/about") {
      assert.equal(page["@type"], "ProfilePage");
      assert.match(markup, /valedictorian/);
      assert.deepEqual(
        [...markup.matchAll(/href="(#\w+)"/g)].map((match) => match[1]),
        ["#story", "#honors"],
      );
      assert.doesNotMatch(markup, /founders\.webp|Three companies, one co-founder|Short bio/);
      assert.equal(person.award.length, 4);
      for (const honor of person.award) {
        for (const part of honor.split(", ")) assert.ok(markup.includes(part), part);
      }
      assert.ok(person.award.includes("Inno Under 25, Cincinnati Business Courier, 2026"));
    }
    if (path === "/work") {
      const items = page.mainEntity.itemListElement;
      assert.deepEqual(items.map((item) => [item.position, item.url]),
        cases.map((p, i) => [i + 1, canonical(p)]));
      for (const p of cases) assert.ok(markup.includes('<a href="' + p + '"'), p);
    }
    if (path === "/credentials") {
      const items = page.mainEntity.itemListElement;
      assert.equal(items.length, 16);
      for (const { item } of items) assert.ok(markup.includes(item.name), item.name);
    }
    if (path === "/stack") {
      for (const tool of ["Wispr Flow", "Swift", "React Native", "Next.js", "PostHog"]) {
        assert.ok(markup.includes(tool), tool);
      }
    }
    if (path === "/work/myfutureself") {
      assert.match(markup, /WebRTC/);
      assert.match(markup, /introduces students to alumni/);
    }
    const card = "/opengraph-image" + (path === "/" ? "" : "/" + path.split("/").pop());
    for (const tag of ["og:image", "twitter:image"]) {
      assert.ok(markup.includes('"' + tag + '" content="' + canonical(card + "?v=20261213") + '"'));
    }
    const png = Buffer.from(await (await get(card, /image\/png/)).arrayBuffer());
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
    const hash = createHash("sha256").update(png).digest("hex");
    assert.ok(!previews.has(hash), "duplicate preview");
    previews.add(hash);
  });
}

test("unknown cards return a real 404", async () => {
  const res = await fetch(new URL("/opengraph-image/unknown", base));
  assert.equal(res.status, 404);
});


test("Home, Work and both text profiles show the same user estimate as the case study", async () => {
  const study = await (await get("/work/myfutureself", /text\/html/)).text();
  const display = study.match(/<strong>(\d+K\+)<\/strong><span>Users<\/span>/);
  assert.ok(display);
  const count = display[1] + " users";
  const definition = "People using both stores may count twice. Repeat downloads are excluded.";
  for (const path of ["/", "/linkedin", "/work", "/linkedin/work", "/work/myfutureself"]) {
    const html = path === "/work/myfutureself" ? study : await (await get(path, /text\/html/)).text();
    assert.doesNotMatch(html, /first-time downloads/i, path);
    if (path.endsWith("/work") || path === "/work/myfutureself") {
      assert.ok(html.includes(display[0]), path);
      assert.ok(html.replaceAll("<!-- -->", "").includes("<dt>" + count + "</dt>"), path);
      assert.ok(html.includes(definition), path);
    } else {
      assert.ok(html.includes("<span>" + display[1] + "</span> users"), path);
    }
  }
  for (const path of ["/llms.txt", "/llms-full.txt"]) {
    const text = await (await get(path, /text\/plain/)).text();
    assert.ok(text.includes(count), path);
    assert.ok(text.includes(definition), path);
    assert.doesNotMatch(text, /\{\{storeReport\}\}|first-time downloads/i, path);
  }
});
