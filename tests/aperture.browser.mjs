// Run against a local dev server: node tests/aperture.browser.mjs [http://localhost:3411]
// Uses installed Chrome and CDP, with no extra dependencies or personal profile.
import assert from "node:assert/strict";
import { verifyInteriors } from "./interiors.mjs";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const url = process.argv[2] || "http://localhost:3411";
const profile = await mkdtemp(join(tmpdir(), "kaya-aperture-"));
const port = 10000 + Math.floor(Math.random() * 5000);
const chrome = spawn(process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  "--no-first-run", "--hide-scrollbars", "about:blank",
], { stdio: "ignore" });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let socket;
let id = 0;
const pending = new Map();
const errors = [];
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const next = ++id;
  const timeout = setTimeout(() => reject(new Error(`CDP timeout: ${method}`)), 10000);
  pending.set(next, message => {
    clearTimeout(timeout);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
  });
  socket.send(JSON.stringify({ id: next, method, params }));
});
const evaluate = async expression => {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
};
const key = async (key, code = key, modifiers = 0) => {
  const windowsVirtualKeyCode = { Tab: 9, Enter: 13, Escape: 27, ArrowLeft: 37, ArrowRight: 39 }[key];
  await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode, modifiers, ...(key === "Enter" ? { text: "\r" } : {}) });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode, modifiers });
};
const viewport = (width, height, mobile = false) => send("Emulation.setDeviceMetricsOverride", { width, height, mobile, deviceScaleFactor: 1 });
const state = () => evaluate(`({y:scrollY,h:innerHeight,active:document.activeElement?.id || document.activeElement?.getAttribute('role') || document.activeElement?.getAttribute('href') || document.activeElement?.tagName,layers:[...document.querySelectorAll('[data-layer]')].map(e=>({opacity:+getComputedStyle(e).opacity,inert:e.inert})),overflow:document.documentElement.scrollWidth>innerWidth || document.documentElement.scrollHeight>innerHeight})`);
const endpoint = async end => {
  await sleep(920);
  const s = await state();
  assert.equal(s.y, 0, JSON.stringify(s));
  assert.equal(s.layers[1 - end].inert, true);
  assert.equal(s.layers[1 - end].opacity, 0);
  assert.equal(s.layers[end].opacity, 1, JSON.stringify(s));
  assert.equal(s.layers[end].inert, false, JSON.stringify(s));
  assert.equal(s.overflow, false, JSON.stringify(s));
  return s;
};
const wheel = deltaY => send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 700, y: 450, deltaX: 0, deltaY });
const clickReach = () => evaluate(`document.querySelector('a[href="#activity"]').click()`);
try {
  for (let i = 0; i < 60 && !socket; i++) {
    try {
      const tabs = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json());
      socket = new WebSocket(tabs.find(tab => tab.type === "page").webSocketDebuggerUrl);
    } catch { await sleep(100); }
  }
  if (!socket) throw new Error("Could not start Chrome");
  await new Promise(resolve => { socket.onopen = resolve; });
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
    if (message.method === "Runtime.exceptionThrown") errors.push(message.params);
    if (message.method === "Log.entryAdded") {
      const { entry } = message.params;
      if (entry.source === "security" && entry.level === "error") errors.push(entry.text);
    }
  };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  await viewport(1440, 900);
  await send("Page.navigate", { url });
  for (let i = 0; i < 100; i++) {
    if (await evaluate(`!!document.querySelector('[data-ready]') && !!document.querySelector('[role="slider"]')`)) break;
    await sleep(100);
  }
  await endpoint(0);
  assert.equal(await evaluate("document.querySelector('main h1').textContent"), "Kaya Hickin.");
  assert.match(await evaluate("document.querySelector('main [data-layer] p').textContent"), /Co-founder & CTO at MyFutureSelf/);
  await wheel(1400);
  await endpoint(0);
  await evaluate(`document.querySelector('a[href="#activity"]').focus()`);
  await key("Enter");
  await key("Tab");
  assert.equal((await state()).active, "slider");
  await endpoint(1);
  const figures = await evaluate(`[...document.querySelectorAll('#activity [data-metric]')].map(el => el.dataset.metric)`);
  assert.equal(figures.length, 3);
  assert.equal(figures[0], "108,806");
  const metricsText = await evaluate(`document.getElementById("activity").innerText`);
  assert.match(metricsText, /Total downloads/);
  assert.doesNotMatch(metricsText, /App Store downloads|Google Play installs|Latest available/i);
  const day = await evaluate(`+document.activeElement.getAttribute('aria-valuenow')`);
  await key(day === 1 ? "ArrowRight" : "ArrowLeft");
  assert.equal(await evaluate(`+document.activeElement.getAttribute('aria-valuenow')`), day === 1 ? 2 : day - 1);
  await key("Tab");
  assert.match((await state()).active, /github.com/);
  assert.equal(await evaluate(`+document.querySelector('[role="slider"]').getAttribute('aria-valuenow')`), day);
  await key("Tab");
  assert.equal((await state()).active, "/work");
  await wheel(-1400);
  await endpoint(1);
  await key("Escape");
  assert.equal((await endpoint(0)).active, "#activity");
  console.log("PASS single viewport, User count keyboard access, day picker and Escape");

  await clickReach();
  await evaluate("history.back()");
  await endpoint(0);
  await evaluate("history.forward()");
  await endpoint(1);
  console.log("PASS reversing a transition and browser history");

  await viewport(390, 844, true);
  await endpoint(1);
  await viewport(1920, 1080);
  await endpoint(1);
  await evaluate(`document.activeElement.blur()`);
  await evaluate('document.querySelector("[data-back]").click()');
  await viewport(390, 844, true);
  await endpoint(0);
  console.log("PASS both settled endpoints survive shrink and growth");

  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 180, y: 700 }] });
  for (const y of [610, 500, 390, 250, 160]) {
    await send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 180, y }] });
    await sleep(80);
  }
  await sleep(300);
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await endpoint(0);
  console.log("PASS touch scrolling leaves the intro in place");

  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await sleep(300);
  await clickReach();
  assert.equal((await state()).active, "traction-heading");
  await key("Tab");
  assert.equal((await state()).active, "slider");
  await key("Tab");
  assert.match((await state()).active, /github.com/);
  assert.deepEqual((await state()).layers.map(layer => layer.opacity), [0, 1]);
  console.log("PASS reduced motion panel focus and Tab order");
  // A GPU restart must preserve the art and calendar, then reinstate the
  // interactive day picker without reloading or moving the user's focus.
  await evaluate(`
    window.loss = document.querySelector("[data-orbit]").getContext("webgl2")
      .getExtension("WEBGL_lose_context");
    window.loss.loseContext();
  `);
  for (let i = 0; i < 60; i++) {
    if (await evaluate('document.querySelector("[data-story]").hasAttribute("data-fallback")')) break;
    await sleep(50);
  }
  assert.ok(await evaluate('document.querySelector("[data-story][data-fallback] canvas:not([hidden])") !== null'));
  for (const [width, height] of [[390, 844], [568, 320], [1440, 900]]) {
    await viewport(width, height, width < 640);
    await sleep(100);
    const clear = await evaluate(`(() => {
      const bounds = selector => document.querySelector(selector).getBoundingClientRect();
      const graph = bounds('[data-terrain] [role="img"]');
      const caption = bounds('[data-caption]');
      return graph.width > 0 && (graph.top >= caption.bottom || graph.left >= caption.right)
        && graph.bottom <= bounds('section [data-actions]').top;
    })()`);
    assert.ok(clear, "calendar clearance at " + width);
  }
  await evaluate("window.loss.restoreContext()");
  for (let i = 0; i < 60; i++) {
    if (await evaluate('!!document.querySelector("[data-terrain][role=slider]")')) break;
    await sleep(50);
  }
  assert.ok(await evaluate('!!document.querySelector("[data-terrain][role=slider]")'));
  assert.match((await state()).active, /github.com/);
  console.log("PASS WebGL loss, calendar fallback and restoration");
  await verifyInteriors({ url, send, evaluate, viewport, sleep });

  // A translated document can enlarge the mobile layout viewport for one
  // frame, cancelling the native transition even though the final page fits.
  await send("Emulation.setEmulatedMedia", { features: [] });
  await viewport(390, 844, true);
  await send("Page.navigate", { url: new URL("/stack", url).href });
  const link = 'nav[data-marker-ready] a[href="/credentials"]';
  for (let i = 0; i < 100; i++) {
    if (await evaluate(`location.pathname === "/stack" && !!document.querySelector('${link}')`)) break;
    await sleep(80);
  }
  const entry = await evaluate(`(async () => {
    const widths = new Set();
    const start = performance.now();
    document.querySelector('${link}').click();
    let arrived;
    do {
      await new Promise(requestAnimationFrame);
      widths.add(innerWidth);
      if (!arrived && document.querySelector('[aria-label="Credential archive"]')) {
        arrived = performance.now();
      }
    } while (performance.now() - start < 6000 && (!arrived || performance.now() - arrived < 700));
    return { arrived: !!arrived, widths: [...widths] };
  })()`);
  assert.deepEqual(entry, { arrived: true, widths: [390] });
  console.log("PASS Credentials entry keeps the phone viewport stable");

  // Moving between Work and the app should carry just the chosen screen.
  // Exercises a non-default screen so accidentally resetting the selection
  // or naming every mounted phone the same will fail this check.
  await viewport(1440, 900);
  await send("Page.navigate", { url: new URL("/work", url).href });
  const advance = 'main [data-product="myfutureself"] button[data-offset="0"]';
  for (let i = 0; i < 100; i++) {
    if (await evaluate(`location.pathname === "/work" && !!document.querySelector('nav[data-marker-ready]') && !!document.querySelector('${advance}')`)) break;
    await sleep(80);
  }
  await evaluate(`document.querySelector('${advance}').click()`);
  await sleep(500);
  for (const path of ["/work/myfutureself", "/work"]) {
    const handoff = await evaluate(`(async () => {
      const phones = new Set();
      const start = performance.now();
      document.querySelector('main a[href="${path}"]').click();
      let arrived;
      do {
        await new Promise(requestAnimationFrame);
        for (const animation of document.getAnimations()) {
          const pseudo = animation.effect?.pseudoElement;
          if (pseudo?.startsWith("::view-transition-group(phone-")) phones.add(pseudo);
        }
        if (!arrived && location.pathname === "${path}") arrived = performance.now();
      } while (performance.now() - start < 6000 && (!arrived || performance.now() - arrived < 800));
      return {
        path: location.pathname,
        selected: !!document.querySelector('main [data-product="myfutureself"][data-screen="day"] button[data-offset="0"]'),
        phones: [...phones],
      };
    })()`);
    assert.deepEqual(handoff, {
      path,
      selected: true,
      phones: ["::view-transition-group(phone-myfutureself-day)"],
    });
  }
  console.log("PASS just the selected phone travels into MyFutureSelf and back");
  // A fast keyboard selection during entry must leave focus on the new
  // front device. Enter on a chapter should keep the visible selection.
  await evaluate(`document.querySelector('main a[href="/work/myfutureself"]').click()`);
  for (let i = 0; i < 100; i++) {
    if (await evaluate("!!document.querySelector('main [data-tour]')")) break;
    await sleep(20);
  }
  await evaluate(`document.querySelector('${advance}').focus()`);
  await key("ArrowRight");
  await sleep(120);
  assert.equal(await evaluate(`document.activeElement === document.querySelector('${advance}')`), true);
  const chapter = 'main [aria-label="Choose a screen"] button[aria-current]';
  await evaluate(`document.querySelector('${chapter}').focus()`);
  await key("ArrowLeft");
  await sleep(120);
  assert.equal(await evaluate(`document.activeElement === document.querySelector('${chapter}')`), true);
  await key("Enter");
  await sleep(120);
  assert.equal(await evaluate("document.querySelector('[data-tour]').dataset.screen"), "day");
  console.log("PASS gallery keyboard focus follows the screen and its chapter");
  await send("Page.navigate", { url: new URL("/contact", url).href });
  const launch = 'button[aria-label="Launch paper airplane"]';
  for (let i = 0; i < 100; i++) {
    if (await evaluate(`location.pathname === "/contact" && !!document.querySelector('nav[data-marker-ready]') && !!document.querySelector('${launch}')`)) break;
    await sleep(80);
  }
  await evaluate(`document.querySelector('${launch}').focus()`);
  await key("Enter");
  await sleep(300);
  assert.equal(await evaluate(`document.activeElement.dataset.flying`), "true");
  for (let i = 0; i < 60; i++) {
    if (await evaluate('document.activeElement.dataset.flying === "false"')) break;
    await sleep(90);
  }
  assert.deepEqual(
    await evaluate(`[location.pathname, document.activeElement.dataset.flying, document.querySelector("main [data-status]")?.dataset.status, scrollY]`),
    ["/contact", "false", "idle", 0],
  );
  console.log("PASS Contact flight returns to the keyboard without a copy or navigation");
  assert.deepEqual(errors, []);
  console.log("PASS no uncaught browser errors or blocked security policy requests");
} finally {
  socket?.close();
  chrome.kill("SIGKILL");
  await new Promise(resolve => chrome.once("exit", resolve));
  await rm(profile, { recursive: true, force: true });
}
