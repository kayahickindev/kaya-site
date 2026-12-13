// Run with node tests/headers.mjs http://127.0.0.1:3461 after next build + next start.
import assert from "node:assert/strict";
import test from "node:test";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3461");
assert.ok(
  base.protocol === "http:" && ["127.0.0.1", "[::1]"].includes(base.hostname),
  "Use a loopback production build",
);

function checkCsp(value) {
  assert.ok(value, "Missing enforced Content-Security-Policy");
  // Check each policy separately so tokens cannot accidentally cross directives.
  for (const policy of value.split(",")) {
    const directives = new Map();
    for (const part of policy.split(";")) {
      const [name, ...sources] = part.trim().split(/\s+/);
      if (!name) continue;
      const key = name.toLowerCase();
      assert.ok(!directives.has(key), `duplicate CSP directive: ${key}`);
      directives.set(key, sources);
    }
    for (const key of [
      "base-uri",
      "frame-ancestors",
      "frame-src",
      "object-src",
      "form-action",
      "script-src-attr",
    ]) {
      assert.deepEqual(directives.get(key), ["'none'"], key);
    }
    assert.deepEqual(directives.get("default-src"), ["'self'"]);
    assert.deepEqual(directives.get("connect-src"), ["'self'"]);
    const scripts = directives.get("script-src");
    assert.ok(scripts?.includes("'self'"), "script-src must include 'self'");
    assert.ok(
      scripts.every(
        (source) => source === "'self'" || source === "'unsafe-inline'",
      ),
    );
  }
}

const routes = [
  { path: "/", heading: /Kaya\s+Hickin/ },
  { path: "/about", heading: /About\s+me/ },
  { path: "/work", heading: /MyFutureSelf/ },
  { path: "/work/myfutureself", heading: /MyFutureSelf/ },
  { path: "/llms-full.txt", text: /^# Kaya Hickin\b/m },
  { path: "/llms.txt", text: /^# Kaya Hickin\b/m },
  { path: "/__headers-regression-not-found__", status: 404, heading: /404/ },
];

for (const route of routes) {
  await test(`Production headers on ${route.path}`, async () => {
    const response = await fetch(new URL(route.path, base), {
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    const { headers } = response;
    assert.equal(response.status, route.status ?? 200);
    const body = await response.text();
    if (route.text) {
      assert.match(headers.get("content-type"), /^text\/plain\b/i);
      assert.match(body, route.text);
    } else {
      assert.match(headers.get("content-type"), /^text\/html\b/i);
      const heading = body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "";
      assert.match(heading.replace(/<[^>]*>/g, ""), route.heading);
      if (route.path === "/about") assert.match(body, /Kaya Hickin is an entrepreneur/);
    }
    assert.equal(headers.get("x-powered-by"), null);
    assert.equal(headers.get("x-frame-options"), "DENY");
    assert.equal(headers.get("x-content-type-options"), "nosniff");
    assert.equal(
      headers.get("referrer-policy"),
      "strict-origin-when-cross-origin",
    );
    checkCsp(headers.get("content-security-policy"));
    const permissions = headers.get("permissions-policy")?.split(/,\s*/);
    for (const feature of ["camera", "microphone", "geolocation", "payment"]) {
      assert.ok(permissions?.includes(`${feature}=()`), feature);
    }
  });
}
