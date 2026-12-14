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
  const editorial = !!document.querySelector(".portfolio-page");
  const compact = !!document.querySelector("main .compact");
  const fixedScreen = !editorial || !!document.querySelector("[data-screen-page]");
  const header = document.querySelector("header.site-header");
  const primary = header?.querySelector('nav[aria-label="Primary"]');
  if (!primary) return ["missing shared header"];
  if (header.querySelector(".site-mark svg") ||
      Array.from(primary.querySelectorAll("a"), a => a.textContent).join() !==
        "About,Work,Stack,Credentials,Contact")
    issues.push("inconsistent primary navigation");
  if (width >= 540 && Math.abs(bounds(primary).left + bounds(primary).width / 2 - innerWidth / 2) > 1)
    issues.push("off-center primary navigation");
  if (primary.querySelector("[aria-current]")?.pathname !== "/" + path.split("/")[1])
    issues.push("incorrect current section");
  async function check() {
    await tick();
    const root = document.documentElement;
    // Mobile Chrome can expand innerWidth to fit an overflowing illustration.
    if ((fixedScreen && (root.scrollHeight > innerHeight + 1 || window.scrollY)) || root.scrollWidth > width + 1 || innerWidth > width + 1)
      issues.push("document overflow");
    const modal = document.querySelector("dialog[open]");
    if (
      modal &&
      ((!editorial && modal.scrollHeight > modal.clientHeight + 1) ||
        modal.scrollWidth > modal.clientWidth + 1 ||
        bounds(modal).top < -1 || bounds(modal).bottom > innerHeight + 1)
    )
      issues.push("dialog overflow");
    const main = modal || document.querySelector("main");
    // Case studies and short-screen fallbacks flow vertically. Test their
    // real scrollable area and ensure the footer remains reachable.
    const top = modal ? bounds(modal).top - modal.scrollTop : bounds(header).bottom;
    const end = modal ? top + modal.scrollHeight + 4 : root.scrollHeight - scrollY;
    if (!fixedScreen && !modal && root.scrollHeight > innerHeight + 1) {
      const foot = document.querySelector(".portfolio-page > footer");
      if (!foot || bounds(foot).bottom > end + 1 ||
          [root, document.body].some(el => ["clip", "hidden"].includes(getComputedStyle(el).overflowY)))
        issues.push("unreachable page footer");
    }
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
      const bottom = footer && !footer.contains(element) ? bounds(footer).top : !fixedScreen ? end : innerHeight;
      if (r.top < top - 2 || r.left < -2 || r.right > innerWidth + 2 || r.bottom > bottom + 2)
        issues.push(
          (element.innerText || element.ariaLabel || element.tagName).slice(0, 35) +
            " beyond scene",
        );
    }
  }
  await check();
  if (path === "/stack" && compact) {
    const buttons = all('.layers button');
    if (buttons.length !== 5) issues.push("missing compact stack layers");
    for (const button of buttons) {
      button.click();
      await check();
      if (button.ariaPressed !== "true" ||
          document.querySelector(".material h2")?.innerText !== button.innerText + "." ||
          !document.querySelector(".material li"))
        issues.push("wrong compact stack panel");
    }
  } else if (path === "/stack") {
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
    const text = document.querySelector("main").textContent;
    if (!text.includes("$20K MRR in under 3 months"))
      issues.push("missing Appointra revenue milestone");
    if (!text.includes("$3M+ Pipeline generated for clients"))
      issues.push("missing pipeline or mistaken for revenue");
  }
  if (path === "/work" && compact) {
    const filters = all(".short-filters button");
    if (filters.length !== 3) issues.push("missing work filters");
    for (const [index, button] of filters.entries()) {
      button.click();
      await check();
      const links = all(".mini-projects h2 a");
      if (index === 0 && (all(".preview-myfutureself [data-offset]").length !== 3 ||
          all(".site-preview img").length !== 5 || all(".take-preview img").length !== 3))
        issues.push("incomplete compact project covers");
      if (button.ariaPressed !== "true" || links.length !== [5, 3, 2][index] ||
          new Set(links.map(link => link.pathname)).size !== links.length)
        issues.push("wrong project filter results");
    }
  } else if (path === "/work") {
    const tabs = all('main [role="tab"]');
    const centers = tabs.map(tab => {
      const r = bounds(tab);
      return [r.left + r.width / 2, r.top + r.height / 2];
    });
    if (tabs.map(t => t.id.slice(4)).join() !== "myfutureself,appointra,leadboost-pro,dog-ai,viral-loop")
      issues.push("projects out of sequence");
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
      if (tab.id === "tab-myfutureself") {
        const phones = all("main [data-carousel] button[data-offset]:not([inert])");
        if (phones.length !== 3 || phones.some(b => !b.querySelector("img") || !bounds(b).height))
          issues.push("expected three phones on Work");
        if (!all(".metric-row strong").every(el => el.offsetHeight) ||
            all(".metric-row strong").length !== 3 ||
            !document.querySelector('a[href="/work/myfutureself#engineering"]') ||
            !document.querySelector('a[href="/work/myfutureself#universities"]'))
          issues.push("missing MyFutureSelf reach or chapter links");
      }
      if (tab.id === "tab-appointra") checkAppointment();
      if (tab.id === "tab-leadboost-pro" && (
            all(".wall button img").filter(img => img.offsetWidth).length !== 5 ||
            !document.querySelector('button[aria-label="View LeadBoost Pro"]') ||
            !document.querySelector('button[aria-label="View Exterior Installations"]')))
        issues.push("incomplete Work website gallery");
      if (tab.id === "tab-leadboost-pro" && document.querySelector(".wall button")) {
        document.querySelector(".wall button").click();
        await check();
        const viewer = bounds(document.querySelector(".website"));
        const panel = bounds(document.getElementById("work-panel"));
        if (viewer.top < panel.top - 1 || viewer.bottom > panel.bottom + 1)
          issues.push("website viewer outside project area");
        document.querySelector('button[aria-label="Show all five sites"]').click();
        await check();
      }
      if (tab.id === "tab-dog-ai" && (document.querySelector("main .kicker")?.textContent !== "Independent project" ||
          all("main dl dd").length !== 6))
        issues.push("missing Dog AI independent project or scores");
      if (tab.id === "tab-viral-loop" && (!document.querySelector('button[aria-label="Play scripts"]') ||
          all(".strip button img").length !== 3 || !document.querySelector('a[href="/work/viral-loop#behind-the-loop"]')))
        issues.push("missing Viral Loop scripts or campaign link");
    }
  }
  if (path === "/about") {
    if (document.querySelector("main header a, main footer a") ||
        !document.querySelector("main button[data-digital] canvas") ||
        !document.querySelector("main button[data-digital] span"))
      issues.push("unexpected About links or landscape controls");
    const tabs = all('main [aria-label="About Kaya"] a');
    const panel = document.querySelector("#portrait-story");
    if (!fixedScreen || document.querySelector("main h1")?.textContent !== "About me" ||
        tabs.map(t => t.hash).join() !== "#story,#honors" ||
        tabs.map(t => t.textContent).join() !== "My story,Education & honors" ||
        panel.querySelectorAll(".pane").length !== 2)
      issues.push("missing About title or chapters");
    if (panel.querySelector(".portrait-photo, .bio") || document.querySelector("main .identity"))
      issues.push("unexpected additional biography");
    // Chapters stay below the panel except on the short landscape layout.
    if ((bounds(tabs[0]).top < bounds(panel).top) !== (innerHeight <= 460))
      issues.push("wrong About navigation placement");
    // Walk the actual reading order. Testing textContent alone would allow
    // milestones to disappear below a clipped panel or behind a hidden tab.
    for (const tab of [...tabs.slice(1), tabs[0]]) {
      tab.click();
      await tick();
      await tick();
      if (tab.ariaCurrent !== "page" || panel.getAttribute("aria-labelledby") !== tab.id ||
          panel.querySelectorAll(".pane:not([hidden])").length !== 1)
        issues.push("inactive portrait tab");
      const art = panel.querySelector(".city");
      if (art.offsetWidth && bounds(art).bottom > bounds(art.parentElement).bottom + 1)
        issues.push("the river scene exceeds the image area");
      const box = panel.querySelector(".pane:not([hidden]) .reading");
      const pages = Number(box.dataset.pages);
      if (!(pages > 0 && pages <= 8) || (width >= 1024 && innerHeight >= 720 && pages !== 1))
        issues.push("unexpected number of pages " + pages);
      const visible = el => el.offsetWidth && !el.closest("[hidden],[inert]") &&
        el.checkVisibility({visibilityProperty: true});
      const programs = new Set();
      const headings = new Set();
      const passages = [];
      for (let i = 0; i < pages; i++) {
        if (i) box.querySelector('[aria-label="Next page"]').click();
        await check();
        const position = box.querySelector(".pager span");
        if (Boolean(visible(position)) !== (pages > 1) ||
            (pages > 1 && position.innerText !== "Page " + (i + 1) + " of " + pages))
          issues.push("reading controls out of sync");
        for (const el of all("#portrait-story .passage").filter(visible)) {
          const r = bounds(el);
          if (r.top < bounds(box).top - 1 || r.bottom > bounds(box).bottom + 1)
            issues.push("copy exceeds available reading space");
          for (const neighbor of [".chapters", ".city canvas", ".pager"]) {
            const other = panel.closest("article").querySelector(neighbor + (neighbor === ".pager" ? ":not([inert])" : ""));
            if (!other || !visible(other)) continue;
            const a = bounds(other);
            if (a.right > r.left + 1 && a.left < r.right - 1 &&
                a.bottom > r.top + 1 && a.top < r.bottom - 1)
              issues.push("About copy overlaps " + neighbor);
          }
          passages.push(el.innerText);
        }
        all("#portrait-story h2").filter(visible).forEach(el => headings.add(el.innerText.replace(/\s+/g, " ")));
        for (const program of all('[aria-label="MyFutureSelf startup programs"] li').filter(visible)) {
          programs.add(program.textContent.trim());
          const mark = program.querySelector("[data-brand]");
          if (!mark || mark.dataset.brand !== program.querySelector("b").textContent ||
              mark.getAttribute("aria-hidden") !== "true" || bounds(mark).width < 16 ||
              getComputedStyle(mark).backgroundImage === "none" ||
              bounds(program.querySelector("span:last-child")).width <= 1)
            issues.push("missing or mislabeled startup program");
        }
      }
      const text = passages.join(" ").replace(/\s+/g, " ");
      if (tab.hash === "#story") {
        if (!headings.has("Landscaping paid for my first computer.")) issues.push("wrong story heading");
        for (const milestone of ["small farm town", "middle school", "played three sports", "valedictorian", "Europe", "Luxembourg", "$20K MRR in under three months", "co-founded MyFutureSelf", "Cincinnati Business Courier named me to its 2026 Inno Under 25 list"])
          if (!text.includes(milestone)) issues.push("missing About milestone " + milestone);
      }
      if (tab.hash === "#honors") {
        if (!text.includes("Founders, Inc.") || !text.includes("Professional credentials") ||
            !["MyFutureSelf · Startup programs","Miami University","Recognition"].every(h => headings.has(h)))
          issues.push("missing education, recognition or credentials");
        if ([...programs].join("|") !== "NVIDIA Inception|Microsoft for Startups|AWS Activate|Google for Startups Cloud Program|Claude Startups|OpenAI for Startups")
          issues.push("missing MyFutureSelf program or incorrect attribution");
      } else if (programs.size) issues.push("programs belong in Education & honors");
      for (let i = 1; i < pages; i++) {
        box.querySelector('[aria-label="Previous page"]').click();
        await check();
      }
      if (box.querySelector(".passage").inert) issues.push("could not return to the first page");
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
    if (document.querySelector("main [data-product]") || !document.querySelector("main figure canvas") ||
        !document.querySelector("main dialog.scores") || document.querySelector("main .kicker")?.textContent !== "Independent project")
      issues.push("expected the independent project, model and expanded scores");
    const scores = all("main dl dd").map((value) => value.textContent);
    if (scores.join(",") !== "70,20,10,70,80,0") issues.push("unexpected sample scores");
    for (const label of all("main dl dt"))
      if (label.scrollWidth > label.clientWidth + 1) issues.push("clipped mood label " + label.textContent);
  }
  if (path === "/work/appointra") checkAppointment();
  if (path === "/work/viral-loop") {
    const steps = all('#behind-the-loop .agent-list button');
    const creators = all('.timeline button');
    if (steps.length !== 6 || creators.length !== 3 || !document.querySelector(".behind img"))
      issues.push("missing inline campaign or creators");
    for (const button of creators) {
      button.click();
      await check();
      if (button.ariaPressed !== "true" || !document.querySelector(".shot-note")?.textContent.startsWith(button.querySelector(".track-tag").lastChild.textContent))
        issues.push("creator and shot example disagree");
    }
    for (const button of steps) {
      button.click();
      await check();
      if (button.ariaPressed !== "true" || !button.textContent.endsWith(document.querySelector(".step-detail b")?.textContent))
        issues.push("wrong campaign detail");
    }
    const play = document.querySelector('button[aria-label="Play scripts"]');
    play?.click();
    await check();
    if (play?.ariaLabel !== "Pause scripts") issues.push("script did not start");
    play?.click();
    await check();
    if (play?.ariaLabel !== "Play scripts") issues.push("script did not pause");
  }
  if (path === "/work/leadboost-pro") {
    document.querySelector(".clients button").click();
    await check();
    const websites = all(".wall img");
    if (websites.length !== 5 || !["elora", "carlo", "vrg", "exterior", "leadboost"].every(
        name => websites.some(img => img.src.endsWith("/" + name + ".webp"))))
      issues.push("wrong website collage");
    document.querySelector(".wall button")?.click();
    await check();
  }
  if (path === "/work/myfutureself") {
    const tabs = all('nav[aria-label="MyFutureSelf chapters"] a');
    if (tabs.length !== 3) issues.push("missing MyFutureSelf chapters");
    for (const tab of [...tabs.slice(1), ...tabs.slice(0, 1)]) {
      tab.click();
      await check();
      const headings = all("#project-stage h1").filter(h => h.offsetWidth);
      if (tab.ariaCurrent !== "page" || headings.length !== 1)
        issues.push("incorrect MyFutureSelf chapter");
    }
    const choices = all('main [data-carousel] [aria-label="Choose a screen"] button');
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
      if (all("[data-carousel] button[data-offset]:not([inert])").filter(b => b.offsetWidth).length !== 3)
        issues.push("expected a center screen and two neighbors");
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
    const ready = `location.pathname === ${JSON.stringify(path)} && !!document.querySelector("nav[data-marker-ready], #portfolio-nav") && document.readyState === "complete"`;
    await waitFor(ready);
    const frames = [...sizes];
    if (path === "/about") frames.push([375, 667], [768, 568], [1280, 256]);
    if (path === "/work" || path === "/stack") frames.unshift([320, 256]);
    if (path === "/work") frames.unshift([1280, 256], [1920, 480]);
    if (path === "/about") frames.push([320, 256], [320, 400], [320, 460], [338, 320], [445, 320]);
    if (path === "/stack") frames.push([1440, 500]);
    if (path === "/contact") frames.push([500, 500]);
    for (const [width, height] of frames) {
      await viewport(width, height, width < 600);
      const issues = await evaluate(`(${inspectScene.toString()})(${JSON.stringify(path)}, ${width})`);
      assert.deepEqual(issues, [], path + " at " + width + "x" + height + " " + issues.join(", "));
    }
    if (path === "/about") {
      await viewport(1440, 900);
      await send("Page.navigate", { url: new URL("/about#founders", url).href });
      const story = 'document.querySelector(".chapters [aria-current]")?.hash === "#story" && document.querySelector(".story-words h2")?.offsetWidth > 0';
      await waitFor('location.hash === "#founders" && ' + story);
      await evaluate('document.querySelector(".chapters [aria-current]").focus()');
      for (const key of ["ArrowLeft", "ArrowRight"]) {
        await send("Input.dispatchKeyEvent", { type: "keyDown", key });
        await send("Input.dispatchKeyEvent", { type: "keyUp", key });
        const hash = key === "ArrowLeft" ? "#honors" : "#story";
        await waitFor(`document.activeElement === document.querySelector(".chapters [aria-current]") && document.activeElement.hash === "${hash}"`);
      }
      await waitFor('!location.hash && ' + story);
      console.log("PASS old About links open My story and the two chapter links wrap by keyboard");
      await send("Page.navigate", { url: new URL("/about#honors", url).href });
      const honors = 'document.querySelector("#portrait-story.honors .partners")?.offsetWidth > 0 && document.querySelectorAll(".partners li").length === 6';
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
