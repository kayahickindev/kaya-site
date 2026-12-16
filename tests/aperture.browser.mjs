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
const waitFor = async (condition, label = condition) => {
  for (let i = 0; i < 100; i++) {
    if (await evaluate(condition)) return;
    await sleep(80);
  }
  assert.fail("Timed out waiting for " + label);
};
const ready = () => waitFor(`!!document.querySelector('[data-story][data-ready]')`);
// Check actual bounds as well as document dimensions: overflow:hidden can
// conceal a second screen or clip otherwise present intro controls.
function inspectIntro(width) {
  const visible = el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    !el.closest('[inert], [aria-hidden="true"]');
  const all = selector => [...document.querySelectorAll(selector)];
  const layers = all('main [data-layer]');
  const intro = layers[0];
  const issues = [];
  if (layers.length !== 1 || !intro || !visible(intro) || getComputedStyle(intro).opacity !== '1')
    issues.push('expected one usable intro layer');
  if (scrollY !== 0 || scrollX !== 0 || innerWidth > width + 1 ||
      document.documentElement.scrollWidth > width + 1 ||
      document.documentElement.scrollHeight > innerHeight + 1)
    issues.push('homepage must fit one screen');
  if (document.querySelector('#activity, #traction-heading, [data-terrain], [data-metric], [data-back], [data-tipbox], [data-peak], [role="slider"], a[href*="#activity"]'))
    issues.push('removed activity UI remains');
  const main = document.querySelector('main');
  if (/skyline|contributions|one building per day|back to intro|total downloads/i.test(main.innerText))
    issues.push('removed skyline copy remains');
  const count = /\b\d+K\+\s+users\b/;
  if ((main.innerText.match(new RegExp(count, 'g')) || []).length !== 1 ||
      /first-time downloads/i.test(main.innerText))
    issues.push('expected one visible user count');
  const userCount = all('main *').filter(el =>
    count.test(el.textContent) &&
    ![...el.children].some(child => count.test(child.textContent)));
  if (userCount.length !== 1 || !visible(userCount[0]) ||
      userCount[0].closest('a, button, [role="button"], [tabindex]') ||
      userCount[0].querySelector('a, button, svg, canvas'))
    issues.push('user count must be plain text');
  const links = intro ? [...intro.querySelectorAll('a')] : [];
  const profiles = ['GitHub', 'LinkedIn', 'X / Twitter', 'Instagram'];
  for (const name of profiles) {
    const matches = links.filter(a => a.ariaLabel === name);
    if (matches.length !== 1 || !visible(matches[0]) ||
        !matches[0].querySelector('svg path') || !matches[0].href.startsWith('https://'))
      issues.push('missing regular profile icon: ' + name);
  }
  const work = links.filter(a => a.getAttribute('href') === '/work');
  if (work.length !== 1 || !visible(work[0]) || !/work/i.test(work[0].textContent))
    issues.push('missing Work link');
  if (links.length !== 5 || intro?.querySelector('button, input, select, [role="button"], [role="slider"]'))
    issues.push('unexpected intro controls');
  for (const el of all('main h1, main p, main a, main button').concat(userCount)) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.left < -1 || r.top < -1 || r.right > width + 1 || r.bottom > innerHeight + 1)
      issues.push('clipped intro content: ' + (el.ariaLabel || el.textContent).trim());
  }
  return issues;
}
const intro = async () => {
  await sleep(920);
  await evaluate('document.fonts.ready.then(() => true)');
  const width = await evaluate('innerWidth');
  assert.deepEqual(await evaluate(`(${inspectIntro.toString()})(${width})`), []);
};
const wheel = deltaY => send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 200, y: 200, deltaX: 0, deltaY });
const fallbackReady = `(() => {
  const orbit = document.querySelector('[data-orbit]');
  const backup = [...document.querySelectorAll('[data-story] canvas:not([data-orbit])')]
    .find(canvas => canvas.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
      canvas.width > 0 && canvas.height > 0 && canvas.getContext('2d'));
  return !!orbit?.hidden && !!backup;
})()`;
const orbitReady = `(() => {
  const orbit = document.querySelector('[data-orbit]');
  return !!orbit && !orbit.hidden && orbit.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    !!orbit.getContext('webgl2') && !orbit.getContext('webgl2').isContextLost() &&
    ![...document.querySelectorAll('[data-story] canvas:not([data-orbit])')].some(canvas =>
      canvas.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
})()`;
const keyboardIntro = async () => {
  await evaluate(`document.querySelector('[data-layer] a[href="/work"]').focus()`);
  for (const label of ['GitHub', 'LinkedIn', 'X / Twitter', 'Instagram']) {
    await key('Tab');
    assert.equal(await evaluate('document.activeElement.ariaLabel'), label);
  }
  await key('Tab', 'Tab', 8);
  assert.equal(await evaluate('document.activeElement.ariaLabel'), 'X / Twitter');
  await key('Escape');
  assert.equal(await evaluate('document.activeElement.ariaLabel'), 'X / Twitter');
  await intro();
};
const tap = async selector => {
  const point = await evaluate(`(() => {
    const box = document.querySelector('${selector}').getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  })()`);
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
};
const tapDuring = async (trigger, animation, destination) => {
  // Hold the animation itself so the check does not depend on CPU speed.
  // A synthetic link.click() would miss a snapshot intercepting the real tap.
  const found = await evaluate(`(async () => {
    document.querySelector('${trigger}').click();
    const start = performance.now();
    while (performance.now() - start < 4500) {
      await new Promise(requestAnimationFrame);
      const active = document.getAnimations().find(a => a.animationName === "${animation}" &&
        a.effect?.pseudoElement?.startsWith("::view-transition-"));
      if (active) {
        active.pause();
        return true;
      }
    }
    return false;
  })()`);
  assert.ok(found, "missing animation " + animation);
  await tap(`header a[href="${destination}"]`);
  await evaluate('document.getAnimations().filter(a => a.playState === "paused" && a.effect?.pseudoElement).forEach(a => a.play())');
  for (let i = 0; i < 80; i++) {
    if (await evaluate(`location.pathname === "${destination}" && !document.getAnimations().some(a =>
      a.playState === "running" && a.effect?.pseudoElement?.startsWith("::view-transition-"))`)) return;
    await sleep(50);
  }
  assert.fail("lost tap on " + destination + " during " + animation);
};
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
  await ready();
  await intro();
  assert.equal(await evaluate("document.querySelector('main h1').textContent"), "Kaya Hickin.");
  assert.match(await evaluate("document.querySelector('meta[name=description]').content"), /^Three-time founder Kaya Hickin is the co-founder and CTO of MyFutureSelf/);
  assert.match(await evaluate("document.querySelector('main [data-layer] p').textContent"), /Co-founder & CTO at MyFutureSelf/);
  await wheel(1400);
  await intro();
  await wheel(-1400);
  await intro();
  await keyboardIntro();
  console.log("PASS single-screen intro, plain user count, profile icons and keyboard access without skyline UI");

  await evaluate(`document.querySelector('[data-layer] a[href="/work"]').focus()`);
  await key('Enter');
  await waitFor('location.pathname === "/work" && !!document.querySelector("#portfolio-nav")');

  await send("Page.navigate", { url: new URL("/linkedin", url).href });
  await ready();
  await intro();
  assert.equal(await evaluate("location.pathname"), "/linkedin");
  await send("Page.navigate", { url: new URL("/linkedin/work", url).href });
  await waitFor(`location.pathname === "/linkedin/work" && document.readyState === "complete" &&
    document.querySelector('#portfolio-nav [aria-current="page"]')?.pathname === "/work"`);
  await evaluate('document.querySelector("#tab-appointra").click()');
  await waitFor('location.hash === "#appointra" && document.querySelector("#tab-appointra")?.ariaSelected === "true"');
  await evaluate('document.querySelector(\'nav a[href="/work"]\').click()');
  await waitFor('!location.hash && document.querySelector("#tab-myfutureself")?.ariaSelected === "true"');
  assert.equal(await evaluate("location.pathname"), "/linkedin/work");
  console.log("PASS LinkedIn links retain distinct paths, Work navigation and gallery selection");

  // Both a bookmarked legacy URL and same-document history must stay on intro.
  await send("Page.navigate", { url: new URL('/#activity', url).href });
  await ready();
  await intro();
  await evaluate('document.querySelector("a.site-mark").click()');
  await waitFor('location.hash === ""');
  await intro();
  await evaluate('location.hash = "activity"');
  await waitFor('location.hash === "#activity"');
  await intro();
  await evaluate('history.back()');
  await waitFor('location.hash === ""');
  await intro();
  await evaluate('history.forward()');
  await waitFor('location.hash === "#activity"');
  await intro();
  console.log("PASS old #activity URLs and browser history keep the intro usable");

  for (const [width, height] of [[320, 480], [390, 844], [568, 320], [768, 1024], [1440, 900], [1920, 1080]]) {
    await viewport(width, height, width < 640);
    await intro();
    assert.deepEqual(await evaluate(`(${inspectIntro.toString()})(${width})`), [], width + 'x' + height);
  }
  await viewport(390, 844, true);
  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 180, y: 700 }] });
  for (const y of [610, 500, 390, 250, 160]) {
    await send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 180, y }] });
    await sleep(80);
  }
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await intro();
  await send("Emulation.setTouchEmulationEnabled", { enabled: false });
  console.log("PASS intro survives resizing and touch scrolling");

  for (const motion of ['no-preference', 'reduce']) {
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: motion }] });
    await viewport(1440, 900);
    await keyboardIntro();
    for (let i = 0; i < 2; i++) {
      const dark = await evaluate('document.documentElement.classList.contains("dark")');
      await evaluate(`document.querySelector('[aria-label="Toggle color theme"]').focus()`);
      await key('Enter');
      await waitFor(`document.documentElement.classList.contains("dark") === ${!dark}`);
      await intro();
      await waitFor(orbitReady, 'visible particle hero in ' + motion);
      assert.equal(await evaluate('document.activeElement.ariaLabel'), 'Toggle color theme');
    }
    // Count actual particle draws after settling, so reduced motion cannot
    // silently leave the GPU animation loop running behind a static intro.
    const draws = await evaluate(`(async () => {
      const gl = document.querySelector('[data-orbit]').getContext('webgl2');
      const original = gl.drawArrays;
      let count = 0;
      gl.drawArrays = function(...args) { count++; return original.apply(this, args); };
      try {
        await new Promise(resolve => setTimeout(resolve, 350));
        return count;
      } finally { gl.drawArrays = original; }
    })()`);
    if (motion === 'reduce') assert.equal(draws, 0, 'reduced motion must stop continuous particle draws');
    else assert.ok(draws > 0, 'particle hero should animate with full motion');
  }
  console.log("PASS particle hero, keyboard focus and both themes with full and reduced motion");

  // GPU loss should expose the 2D art without changing intro content or focus.
  // No stage data-fallback attribute is part of the retained hero contract.
  await evaluate(`document.querySelector('[data-layer] a[aria-label="GitHub"]').focus()`);
  await evaluate(`
    window.loss = document.querySelector('[data-orbit]').getContext('webgl2').getExtension('WEBGL_lose_context');
    if (!window.loss) throw new Error('WEBGL_lose_context unavailable');
    window.loss.loseContext();
  `);
  await waitFor(fallbackReady, 'visible 2D fallback after GPU loss');
  for (const [width, height] of [[390, 844], [568, 320], [1440, 900]]) {
    await viewport(width, height, width < 640);
    await intro();
    assert.deepEqual(await evaluate(`(${inspectIntro.toString()})(${width})`), []);
    assert.ok(await evaluate(fallbackReady));
    assert.equal(await evaluate('document.activeElement.ariaLabel'), 'GitHub');
  }
  await key('Tab');
  assert.equal(await evaluate('document.activeElement.ariaLabel'), 'LinkedIn');
  await evaluate('window.loss.restoreContext()');
  await waitFor(orbitReady, 'particle hero restored after GPU recovery');
  assert.equal(await evaluate('document.activeElement.ariaLabel'), 'LinkedIn');
  await intro();
  console.log("PASS GPU loss and recovery retain art, usable intro and keyboard focus");

  // Disable WebGL before application code executes, then remove the injection
  // before visiting interiors so their independent graphics checks stay intact.
  const disabledWebGL = await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      if (['webgl', 'webgl2', 'experimental-webgl'].includes(type)) return null;
      return getContext.call(this, type, ...args);
    };
  ` });
  try {
    // Force a new document even if the previous test left the same fragment.
    await send('Page.navigate', { url: 'about:blank' });
    await waitFor('location.href === "about:blank"');
    await send('Page.navigate', { url: new URL('/#activity', url).href });
    await ready();
    await waitFor(fallbackReady, '2D hero with WebGL disabled at startup');
    await keyboardIntro();
    await intro();
  } finally {
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: disabledWebGL.identifier });
  }
  console.log("PASS disabled WebGL still opens legacy URLs on a usable intro");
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
  await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await tapDuring('nav a[href="/about"]', "move-in", "/contact");
  await tapDuring('[aria-label="Toggle color theme"]', "daylight", "/work");
  await send("Emulation.setTouchEmulationEnabled", { enabled: false });
  console.log("PASS the header accepts taps during route and theme transitions");

  // Moving between Work and the app should carry just the chosen screen.
  // Exercises a non-default screen so accidentally resetting the selection
  // or naming every mounted phone the same will fail this check.
  await viewport(1440, 900);
  await send("Page.navigate", { url: new URL("/work", url).href });
  const advance = 'main [data-product="myfutureself"] button[data-offset="0"]';
  for (let i = 0; i < 100; i++) {
    if (await evaluate(`location.pathname === "/work" && !!document.querySelector('#portfolio-nav') && !!document.querySelector('${advance}')`)) break;
    await sleep(80);
  }
  await evaluate(`document.querySelector('${advance}').click()`);
  await sleep(500);
  for (const path of ["/work/myfutureself", "/work"]) {
    const handoff = await evaluate(`(async () => {
      const phones = new Set();
      const start = performance.now();
      document.querySelector('main a[href="${path}"]:not([role="tab"])').click();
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
  await evaluate(`document.querySelector('main header a[href="/work/myfutureself"]').click()`);
  for (let i = 0; i < 100; i++) {
    if (await evaluate("location.pathname === '/work/myfutureself' && !!document.querySelector('main [data-carousel]')")) break;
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
  assert.equal(await evaluate("document.querySelector('[data-carousel]').dataset.screen"), "day");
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
  await evaluate(`document.querySelector('${launch}').click()`);
  await sleep(110);
  assert.equal(await evaluate(`document.querySelector('${launch}').dataset.flying`), "true");
  await evaluate('document.querySelector(\'nav a[href="/stack"]\').click()');
  await sleep(800);
  assert.equal(await evaluate("location.pathname"), "/stack");
  console.log("PASS leaving Contact during flight cancels the animation safely");
  assert.deepEqual(errors, []);
  console.log("PASS no uncaught browser errors or blocked security policy requests");
} finally {
  socket?.close();
  chrome.kill("SIGKILL");
  await new Promise(resolve => chrome.once("exit", resolve));
  await rm(profile, { recursive: true, force: true });
}
