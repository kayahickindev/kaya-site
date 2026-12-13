// Run by aperture.browser.mjs, using the same isolated Chrome profile.
// A clipped document can still have the right scrollHeight, so check the
// rendered controls, navigation and footer in addition to page dimensions.
import assert from "node:assert/strict";

const sizes = [
  [320, 480],
  [320, 568],
  [390, 844],
  [568, 320],
  [768, 1024],
  [1024, 526],
  [1440, 900],
];
const paths = [
  "/about",
  "/work",
  "/stack",
  "/credentials",
  "/contact",
  ...["myfutureself", "dog-ai", "appointra", "leadboost-pro", "viral-loop"].map(
    (slug) => "/work/" + slug,
  ),
];

async function inspectScene(path, width) {
  const all = (selector) => [...document.querySelectorAll(selector)];
  const tick = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const bounds = (el) => el.getBoundingClientRect();
  await document.fonts.ready;
  await tick();
  const issues = [];
  async function check() {
    await tick();
    const root = document.documentElement;
    // Mobile Chrome can expand innerWidth to fit an overflowing illustration.
    if (root.scrollHeight > innerHeight + 1 || root.scrollWidth > width + 1 || innerWidth > width + 1)
      issues.push("document overflow");
    const modal = document.querySelector("dialog[open]");
    if (
      modal &&
      (modal.scrollHeight > modal.clientHeight + 1 || modal.scrollWidth > modal.clientWidth + 1)
    )
      issues.push("dialog overflow");
    const main = modal || document.querySelector("main");
    const top = modal ? 0 : bounds(document.querySelector("header.site-header")).bottom;
    const footer = main.querySelector("[data-project] > footer");
    for (const element of main.querySelectorAll("h1,h2,p,blockquote,button,a,select,input")) {
      const r = bounds(element);
      if (
        !r.width ||
        !r.height ||
        element.closest("[aria-hidden=true], [inert]") ||
        !element.checkVisibility({ visibilityProperty: true })
      )
        continue;
      const bottom = footer && !footer.contains(element) ? bounds(footer).top : innerHeight;
      if (r.top < top - 2 || r.left < -2 || r.right > innerWidth + 2 || r.bottom > bottom + 2)
        issues.push(
          (element.innerText || element.ariaLabel || element.tagName).slice(0, 35) +
            " beyond scene",
        );
    }
  }
  await check();
  if (path === "/stack") {
    // The label and the visible front edge should agree, even after resizing.
    const layers = all("main button[data-layer]");
    const names = ["Workflow", "iOS", "Android", "Web", "Backend"];
    if (layers.map(button => button.textContent).join() !== names.join())
      issues.push("unexpected stack layers");
    if (document.querySelector("main a") || /drag or select/i.test(document.querySelector("main").innerText))
      issues.push("unexpected stack prompt");
    const tools = new Set();
    const top = bounds(document.querySelector("header.site-header")).bottom;
    for (const button of layers) {
      const plate = bounds(button.querySelector(":scope > svg"));
      const area = bounds(button.parentElement);
      if (plate.top < Math.max(area.top, top) - 1 || plate.bottom > area.bottom + 1)
        issues.push("plate overlaps the navigation or labels");

      const r = bounds(button);
      const clientX = r.x + r.width * 0.72;
      const clientY = r.y + r.height / 2;
      const hit = document.elementFromPoint(clientX, clientY);
      if (hit?.closest("button") !== button) {
        issues.push("misaligned layer " + button.innerText);
        continue;
      }
      // Bring the rendered light back into viewport pixels. Incorrectly
      // treating a resized SVG's viewBox units as pixels makes it drift.
      hit.dispatchEvent(
        new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse", clientX, clientY }),
      );
      const surface = button.querySelector("svg");
      const x = parseFloat(surface.style.getPropertyValue("--px"));
      const y = parseFloat(surface.style.getPropertyValue("--py"));
      const light = new DOMPoint(x, y).matrixTransform(surface.getScreenCTM());
      if (!(Math.hypot(light.x - clientX, light.y - clientY) < 1))
        issues.push("pointer drift on " + button.innerText);
      button.click();
      await check();
      if (button.getAttribute("aria-pressed") !== "true") issues.push("unselected layer");
      if (document.querySelector("main h1").textContent !== button.textContent + ".")
        issues.push("incorrect layer details");
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      const items = all("main li").filter(item => item.offsetWidth);
      if (!panel?.offsetWidth || items.some(item => !panel.contains(item)))
        issues.push("tools outside the selected stack layer");
      if (all("main [hidden] img").length) issues.push("inactive layers requested logos");
      if (!items.length || (button === layers[0] && items.length !== 6))
        issues.push("missing tools");
      for (const item of items) {
        const name = item.textContent.trim();
        if (tools.has(name)) issues.push("duplicate tool " + name);
        tools.add(name);
        const mark = [...item.querySelectorAll("img")].find(img => img.offsetWidth > 0);
        if (!mark || !(await mark.decode().then(() => true, () => false)))
          issues.push("missing logo for " + item.innerText);
      }
    }
    for (const name of ["Xcode", "Kotlin", "WebGL"])
      if (!tools.has(name)) issues.push("missing " + name);
  }
  function checkAppointment() {
    const art = document.querySelector('main figure[aria-label^="Appointra"]');
    const replay = art?.querySelector('button[aria-label^="Replay"]');
    const svg = art?.querySelector("svg");
    if (!svg || !replay || art.querySelector("input, [aria-pressed]"))
      return issues.push("expected one Appointra illustration with no steps");
    if (!bounds(svg).height || !bounds(svg).width) issues.push("empty Appointra scene");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (Boolean(replay.offsetWidth) === reduced)
      issues.push("replay control does not follow motion preference");
    if (reduced && svg.getAnimations({ subtree: true }).length)
      issues.push("Appointra motion enabled with reduced motion");
    if (!document.querySelector("main").textContent.includes("$20K MRR in under three months"))
      issues.push("missing Appointra revenue milestone");
  }
  if (path === "/work") {
    const tabs = all('main [role="tab"]');
    const centers = tabs.map(tab => {
      const r = bounds(tab);
      return [r.left + r.width / 2, r.top + r.height / 2];
    });
    if (tabs.length !== 5) issues.push("missing project selectors");
    for (const tab of tabs) {
      if (tab.getAttribute("href") !== "/work/" + tab.id.slice(4))
        issues.push("missing case study destination on " + tab.id);
      tab.click();
      await check();
      if (tab.ariaSelected !== "true") issues.push("inactive " + tab.id);
      if (centers.some(([x, y], i) => document.elementFromPoint(x,y)?.closest('[role="tab"]') !== tabs[i]))
        issues.push("project targets moved during selection");
      const link = document.querySelector("main header a");
      if (link?.pathname !== "/work/" + tab.id.slice(4)) issues.push("wrong project link");
      if (tab.id === "tab-appointra") checkAppointment();
    }
  }
  if (path === "/about") {
    if (document.querySelector("main header a, main footer a") ||
        !document.querySelector("main button[data-digital] canvas") ||
        !document.querySelector("main button[data-digital] span"))
      issues.push("unexpected About links or landscape controls");
    const story = document.querySelector("#portrait-story").innerText;
    for (const milestone of ["middle school", "played three sports", "valedictorian", "Europe", "Luxembourg", "$20K MRR in under three months", "co-founded MyFutureSelf", "Cincinnati Business Courier named me to its 2026 Inno Under 25 list"])
      if (!story.includes(milestone)) issues.push("missing About milestone " + milestone);
    const tabs = all('main [aria-label="Portrait sections"] button');
    if (tabs.length !== 2) issues.push("missing portrait sections");
    for (const tab of [...tabs.slice(1), ...tabs.slice(0, 1)]) {
      tab.click();
      await check();
      if (tab.getAttribute("aria-pressed") !== "true") issues.push("inactive portrait tab");
      if (tab === tabs[1] && !document.querySelector("#portrait-story").innerText.includes("Founders, Inc."))
        issues.push("missing Founders, Inc. program");
      const programs = all('[aria-label="MyFutureSelf startup programs"] li').filter(el => el.offsetWidth);
      if (tab === tabs[1]) {
        const names = programs.map(el => el.textContent.trim());
        if (names.join("|") !== "NVIDIA Inception|Microsoft for Startups|AWS Activate|Google for Startups Cloud Program|Claude Startups|OpenAI for Startups")
          issues.push("missing MyFutureSelf program or incorrect attribution");
        for (const program of programs) {
          const mark = program.querySelector("[data-brand]");
          if (!mark || mark.dataset.brand !== program.querySelector("strong").textContent ||
              mark.getAttribute("aria-hidden") !== "true" || bounds(mark).width < 16 ||
              getComputedStyle(mark).backgroundImage === "none")
            issues.push("missing or mislabeled startup program logo");
        }
        if (width === 375 && innerHeight === 667 && programs.some(el => bounds(el.querySelector("span:last-child")).width <= 1))
          issues.push("program names reduced to a list of vendors");
      } else if (programs.length) issues.push("programs belong in Education & honors");
      const headings = all("#portrait-story h2").filter(el => el.offsetWidth);
      if (headings.length !== 1 || all("#portrait-story li").some(el => el.offsetWidth) !== (tab === tabs[1]))
        issues.push("wrong portrait view");
      const text = bounds(document.querySelector("#portrait-story"));
      for (const selector of ["main header", "main footer", "main button[data-digital] canvas"]) {
        const adjacent = bounds(document.querySelector(selector));
        if (adjacent.right > text.left && adjacent.left < text.right &&
            adjacent.bottom > text.top && adjacent.top < text.bottom)
          issues.push("About copy overlaps " + selector);
      }
    }
  }
  if (path === "/credentials") {
    const records = all("main [data-credential]");
    if (records.slice(0, 4).map(el => el.dataset.credential).join() !==
        "dhs-trusted-tester,microsoft-secure-ai,microsoft-cloud-security-monitoring,qualys-vmdr")
      issues.push("wrong credential order");
    if (records.length !== 16 || document.querySelector("main select, main [role=tablist]"))
      issues.push("credentials must all be available without a selector");
    const documents = new Set();
    if (document.querySelector("dialog img") || all("[data-record-caption]").length !== records.length)
      issues.push("expected credential details without preloading full artwork");
    for (const record of records) {
      const mark = [...record.querySelectorAll("img")].find(img => img.offsetWidth > 0);
      if (!mark || !record.offsetWidth || !(await mark.decode().then(() => true, () => false)))
        issues.push("missing credential mark");
      const r = bounds(record);
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (hit?.closest("button") !== record) issues.push("unreachable credential");
      record.click();
      await check();
      const viewer = document.querySelector("dialog[open]");
      const image = viewer?.querySelector("img");
      if (!image || !image.src.includes(record.dataset.credential) ||
          !viewer.querySelector("#record-name")?.offsetWidth ||
          viewer.querySelector("#record-name").textContent !== image.alt.split(", issued to")[0] ||
          all("[data-record-caption]").filter(el => el.offsetWidth).length !== 1 ||
          !(await image.decode().then(() => true, () => false)))
        issues.push("wrong credential or missing document");
      else documents.add(image.src);
      if (record.dataset.credential === "microsoft-secure-ai") {
        const verification = viewer?.querySelector('[data-record-caption]:not([hidden]) a');
        verification?.focus();
        verification?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
        await check();
        if (!verification || verification.offsetWidth ||
            document.activeElement !== viewer?.querySelector("img")?.closest("a"))
          issues.push("losing the verification link should focus the certificate");
      }
      if (record === records.at(-1)) {
        viewer?.querySelector('[aria-label="Next record"]').click();
        await check();
        if (!viewer?.querySelector("img")?.src.includes(records[0].dataset.credential))
          issues.push("credential navigation out of sync");
      }
      viewer?.querySelector('[aria-label="Close viewer"]').click();
      await check();
      if (document.activeElement !== record)
        issues.push("credential focus not restored");
    }
    if (documents.size !== records.length) issues.push("repeated credential artwork");
  }
  if (path === "/contact") {
    const plane = document.querySelector('main button[aria-label="Launch paper airplane"]');
    const address = document.querySelector("main h1 > span");
    if (!address?.textContent || all('main a').some(link => !link.href.startsWith('https://')))
      issues.push("missing address or native-app link");
    const socials = all('main ul[aria-label="Find Kaya elsewhere"] a');
    if (socials.length !== 4 || socials.some(a => bounds(a).height < 44 ||
          bounds(a.querySelector("svg")).width < 26)) issues.push("small or missing social links");
    if (!plane?.querySelector("svg") || !plane.parentElement.querySelector("svg path[pathLength]"))
      issues.push("missing plane or flight path");
    if (plane && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      plane.click();
      await check();
      if (plane.dataset.flying !== "false") issues.push("flight ignored reduced motion");
    }
    const selection = window.getSelection();
    if (address && selection) {
      selection.selectAllChildren(address);
      if (selection.toString() !== address.textContent) issues.push("line break in selected email");
      selection.removeAllRanges();
    }
    const panel = document.querySelector("main [data-status]");
    const copy = panel?.querySelector("button");
    const status = panel?.querySelector('[role="status"]');
    if (!copy || !status) issues.push("missing contact copy controls");
    else {
      // Exercise both results without opening a mail client or writing to the OS.
      const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
      let written;
      const clipboard = { writeText: async (value) => { written = value; } };
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: clipboard });
      try {
        copy.click();
        await check();
        if (written !== address.textContent || panel.dataset.status !== "copied" ||
            !status.textContent.includes("copied")) issues.push("copy success mismatch");
        clipboard.writeText = async () => { throw new Error("denied"); };
        copy.click();
        await check();
        if (panel.dataset.status !== "manual" || selection.toString() !== address.textContent ||
            !status.textContent.includes("manually")) issues.push("manual copy unavailable");
        selection.removeAllRanges();
      } finally {
        if (original) Object.defineProperty(navigator, "clipboard", original);
        else delete navigator.clipboard;
      }
    }
  }
  if (path.startsWith("/work/")) {
    for (const button of all("main button[aria-pressed]").filter((b) => !b.closest("dialog"))) {
      if (!button.isConnected) continue;
      button.click();
      await check();
    }
  }
  if (path === "/work" || path === "/work/myfutureself") {
    if (document.querySelector("main [data-product] [aria-haspopup=dialog], main [data-product] dialog") ||
        all("main [data-product] button").some(b => /expand|enlarge|inspect|full screen/i.test(b.ariaLabel)))
      issues.push("unexpected screen expansion controls");
  }
  if (path === "/work/dog-ai") {
    if (document.querySelector("main [data-product], main dialog") || !document.querySelector("main figure canvas"))
      issues.push("expected the model illustration without a phone or modal");
    const scores = all("main dl dd").map((value) => value.textContent);
    if (scores.join(",") !== "70,20,10,70,80,0") issues.push("unexpected sample scores");
    for (const label of all("main dl dt"))
      if (label.scrollWidth > label.clientWidth + 1) issues.push("clipped mood label " + label.textContent);
  }
  if (path === "/work/appointra") checkAppointment();
  if (path === "/work/viral-loop") {
    const play = document.querySelector('button[aria-label="Play scripts"]');
    play?.click();
    await check();
    if (play?.ariaLabel !== "Pause scripts") issues.push("script did not start");
    play?.click();
    await check();
    if (play?.ariaLabel !== "Play scripts") issues.push("script did not pause");
  }
  // Return to the app tour and the workflow to test their controls.
  if (path === "/work/myfutureself" || path === "/work/viral-loop") {
    const views = all("main button[aria-pressed]");
    views[path === "/work/myfutureself" ? 0 : 1].click();
    await tick();
  }
  if (path === "/work/myfutureself") {
    const choices = all('main [data-tour] [aria-label="Choose a screen"] button');
    const screens = ["profile", "day", "chat", "reflections", "streak", "memory"];
    if (choices.length !== screens.length) issues.push("missing app screens");
    for (const [index, choice] of choices.entries()) {
      choice.click();
      await check();
      const images = all('button[data-offset="0"] img').filter((img) => img.offsetWidth);
      await Promise.all(images.map((image) => image.decode()));
      const url = images[0]?.currentSrc ? new URL(images[0].currentSrc) : null;
      const source = url?.searchParams.get("url") ?? url?.pathname;
      if (images.length !== 1 || !images[0].naturalWidth ||
          !document.documentElement.classList.contains(images[0].dataset.appearance) ||
          source !== `/products/myfutureself/screens/${screens[index]}${images[0].dataset.appearance === "light" ? "-light" : ""}.webp` ||
          choice.getAttribute("aria-current") !== "step")
        issues.push("wrong app appearance or selection");
      if (all('button[data-offset][inert] img').length)
        issues.push("hidden phones should not request screenshots");
    }
    choices[0]?.click();
    await check();
  }
  for (const button of all('main button[aria-haspopup="dialog"]:not([data-credential])')) {
    if (!button.offsetWidth) continue;
    button.click();
    await check();
    const modal = document.querySelector("dialog[open]");
    if (!modal) issues.push("dialog failed to open");
    else modal.close();
    await tick();
  }
  return [...new Set(issues)];
}

export async function verifyInteriors({ url, send, evaluate, viewport, sleep }) {
  async function waitFor(condition) {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(condition)) return;
      await sleep(80);
    }
    assert.fail("Timed out waiting for " + condition);
  }
  for (const path of paths) {
    await send("Page.navigate", { url: new URL(path, url).href });
    const ready = `location.pathname === ${JSON.stringify(path)} && !!document.querySelector("nav[data-marker-ready]")`;
    await waitFor(ready);
    const frames = [...sizes];
    if (path === "/about") frames.push([375, 667], [768, 568]);
    if (path === "/about") frames.push([320, 400], [320, 460], [338, 320], [445, 320]);
    if (path === "/stack") frames.push([1440, 500]);
    if (path === "/contact") frames.push([500, 500]);
    for (const [width, height] of frames) {
      await viewport(width, height, width < 600);
      const issues = await evaluate(`(${inspectScene.toString()})(${JSON.stringify(path)}, ${width})`);
      assert.deepEqual(issues, [], path + " at " + width + "x" + height + " " + issues.join(", "));
    }
    if (path === "/about") {
      await send("Page.navigate", { url: new URL("/about#honors", url).href });
      const honors = 'document.querySelectorAll(\'[aria-label="MyFutureSelf startup programs"]:not([hidden]) li\').length === 6';
      await waitFor(honors);
      await evaluate('document.querySelector(\'#portrait-story a[href="/credentials"]\').click()');
      await waitFor('location.pathname === "/credentials" && !!document.querySelector("[data-credential]")');
      await evaluate("history.back()");
      await waitFor('location.hash === "#honors" && ' + honors);
      await evaluate('document.querySelector(\'nav a[href="/about"]\').click()');
      await waitFor('!location.hash && !(' + honors + ')');
      console.log("PASS the honors link survives visiting Credentials and going back");
    }
    if (path === "/work") {
      await evaluate('document.querySelector("#tab-appointra").click()');
      await waitFor('location.hash === "#appointra"');
      await evaluate(`window.tabResize = new Promise(resolve => {
        addEventListener("resize", () => {
          const widths = [document.documentElement.scrollWidth];
          requestAnimationFrame(() => {
            widths.push(document.documentElement.scrollWidth);
            resolve(widths);
          });
        }, { once: true });
      }); void 0`);
      await viewport(390, 844, true);
      assert.deepEqual(await evaluate("window.tabResize"), [390, 390]);
      await viewport(1440, 900);
      console.log("PASS resizing Work keeps the selected tab underline inside the viewport");
      // Pasting a fragment into the current gallery creates a native entry.
      // The browser must bring the selected gallery back after opening a case.
      await evaluate('location.hash = "dog-ai"');
      const selected = 'document.querySelector("#tab-dog-ai")?.ariaSelected === "true"';
      await waitFor(selected);
      await evaluate(`document.querySelector('main header a[href="/work/dog-ai"]').click()`);
      await waitFor('location.pathname === "/work/dog-ai" && !!document.querySelector("#project-stage dl")');
      await evaluate("history.back()");
      await waitFor('location.hash === "#dog-ai" && ' + selected);
      await waitFor('document.activeElement === document.querySelector(\'main header a[href="/work/dog-ai"]\')');
      await evaluate('document.querySelector(\'nav a[href="/work"]\').click()');
      await waitFor('!location.hash && document.querySelector("#tab-myfutureself")?.ariaSelected === "true"');
      console.log("PASS Back restores a same-page Work fragment");
    }
    console.log("PASS", path, "fits all", frames.length, "viewports");
  }
}
