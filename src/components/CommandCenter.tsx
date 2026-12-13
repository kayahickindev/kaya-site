"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { storeReach } from "@/data/store-reach";
import { siteConfig } from "@/data/content";
import type { ContributionCalendar } from "@/lib/github-contributions";
import { ContributionGraph } from "./ContributionGraph";
import { createTravel, LANDING, ramp } from "./aperture";
import { MetricTiles } from "./MetricTiles";
import { ParticleMorph } from "./ParticleMorph";
import { RouteScene } from "./transitions/RouteScene";
import { TopNav } from "./TopNav";
import styles from "./CommandCenter.module.css";

function GitHubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function TwitterIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function SocialPill({
  href,
  label,
  icon: Icon,
  brandClass,
}: {
  href: string;
  label: string;
  icon: ComponentType<{ size?: number }>;
  brandClass: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={`grid size-10 place-items-center rounded-full transition motion-safe:hover:-translate-y-0.5 ${brandClass}`}
    >
      <Icon size={18} />
    </a>
  );
}

// A tiny version of the same skyline. Each bar is the busiest day in its
// part of the year, with the same gold highlight as the full-size view.
function SkylinePreview({ calendar }: { calendar: ContributionCalendar }) {
  const bars = Array<number>(14).fill(0);
  calendar.days.forEach(({ count }, index) => {
    const part = Math.floor((index * bars.length) / calendar.days.length);
    bars[part] = Math.max(bars[part], count);
  });
  const peak = Math.max(1, ...bars);
  return (
    <svg
      className={styles.preview}
      viewBox="0 0 41 22"
      fill="currentColor"
      aria-hidden
    >
      {bars.map((count, index) => {
        const height = 2 + Math.round(18 * Math.sqrt(count / peak));
        return (
          <rect
            key={index}
            x={index * 3}
            y={21 - height}
            width="2"
            height={height}
            rx=".6"
            className={count === peak ? styles.peak : undefined}
            style={{ animationDelay: `${index * 22}ms` }}
          />
        );
      })}
    </svg>
  );
}

function GitHubStrip({
  calendar,
  fallback,
}: {
  calendar: ContributionCalendar;
  fallback: boolean;
}) {
  return (
    <>
      <div
        data-terrain=""
        className={styles.terrain}
        role="group"
        aria-label="My GitHub activity by day"
        aria-describedby="activity-hint"
      >
        <span data-tipbox="" className={styles.tooltip} hidden />
        {fallback && (
          <div className={styles.fallback}>
            <ContributionGraph calendar={calendar} />
          </div>
        )}
      </div>
      <div className={styles.github}>
        <a
          href={siteConfig.github.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group"
        >
          <span data-caption="" className={styles.caption}>
            A year on <em>GitHub.</em>
            <ArrowUpRight size={18} aria-hidden />
          </span>
        </a>
        <div className={styles.dayCue} aria-hidden="true">
          One building per day
          <span data-peak="" />
        </div>
        <p id="activity-hint" className="sr-only">
          Explore the days by hovering or tapping. When the skyline is focused,
          use the arrow keys to change day, Home for the first day and End for
          the latest.
        </p>
      </div>
    </>
  );
}

function Actions({ cover = false }: { cover?: boolean }) {
  return (
    <div data-actions="" className={`${styles.actions} flex items-center`}>
      <Link
        data-magnet=""
        transitionTypes={["orbit"]}
        href="/work"
        className={`${styles.work} inline-flex items-center font-medium`}
      >
        See work
        <ArrowRight size={16} />
      </Link>
      {!cover && <SocialLinks />}
    </div>
  );
}

function SocialLinks() {
  return (
    <>
      <SocialPill
        href={siteConfig.social.github}
        label="GitHub"
        icon={GitHubIcon}
        brandClass="hover:bg-[#181717] hover:text-white hover:border-[#181717] dark:hover:bg-white dark:hover:text-neutral-950"
      />
      <SocialPill
        href={siteConfig.social.linkedin}
        label="LinkedIn"
        icon={LinkedInIcon}
        brandClass="hover:bg-[#0a66c2] hover:text-white hover:border-[#0a66c2]"
      />
      <SocialPill
        href={siteConfig.social.twitter}
        label="X / Twitter"
        icon={TwitterIcon}
        brandClass="hover:bg-black hover:text-white hover:border-black dark:hover:bg-white dark:hover:text-neutral-950"
      />
      <SocialPill
        href={siteConfig.social.instagram}
        label="Instagram"
        icon={InstagramIcon}
        brandClass="hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-600 hover:to-purple-700 hover:text-white hover:border-transparent"
      />
    </>
  );
}

export function CommandCenter({
  contributions,
}: {
  contributions: ContributionCalendar | null;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [travel] = useState(createTravel);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const [cover, scene] =
      element.querySelectorAll<HTMLElement>("[data-layer]");
    const buttons =
      element.querySelectorAll<HTMLAnchorElement>("[data-magnet]");
    const heading = element.querySelector<HTMLElement>("#traction-heading")!;
    const reachLink = element.querySelector<HTMLAnchorElement>(
      'a[href="#activity"]',
    )!;
    const back = element.querySelector<HTMLButtonElement>("[data-back]")!;
    let target = 0;
    let frame = 0;

    function paint(position: number) {
      travel.set(position);
      const exit = ramp(0.06, 0.4, position);
      const entry = ramp(LANDING, 0.9, position);
      cover.style.opacity = String(1 - exit);
      scene.style.opacity = String(entry);
      cover.style.visibility = exit === 1 ? "hidden" : "";
      scene.style.visibility = entry === 0 ? "hidden" : "";
      cover.style.transform = `translateY(${-2 * exit}svh)`;
      scene.style.transform = `translateY(${(1 - entry) * 2.4}svh)`;
      scene.toggleAttribute("data-play", position >= LANDING);
    }

    // Both panels occupy the same viewport. Only the destination can take focus.
    const finish = (focus: boolean) => {
      cancelAnimationFrame(frame);
      frame = 0;
      paint(target);
      if (focus) (target ? heading : reachLink).focus({ preventScroll: true });
    };
    const switchPanel = (open: boolean, animate: boolean) => {
      cancelAnimationFrame(frame);
      target = open ? 1 : 0;
      cover.inert = open;
      scene.inert = !open;
      element.toggleAttribute("data-glass", open);
      if (open) element.setAttribute("data-skip", "");
      const from = travel.get();
      if (!animate || reduced.matches || from === target) {
        finish(animate);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const t = (now - start) / 740;
        if (t >= 1) return finish(true);
        paint(from + (target - from) * ramp(0, 1, t));
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      const open = location.hash === "#activity";
      if (open !== Boolean(target)) switchPanel(open, true);
    };
    const close = () => {
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
      sync();
    };
    const keyboard = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      )
        return;
      if (event.key === "Tab" && frame) finish(true);
      if (event.key === "Escape" && target) close();
    };
    const surname = cover.querySelector<HTMLElement>("h1 em")!;
    const reset = () => {
      buttons.forEach((button) => (button.style.translate = ""));
      surname.style.removeProperty("--light-x");
      surname.style.removeProperty("--light-y");
    };
    const attract = (event: PointerEvent) => {
      if (reduced.matches || event.pointerType !== "mouse") return;
      const position = travel.get();
      if (position > 0.11 && position < 0.9) return;
      const button = buttons[position < 0.5 ? 0 : 1];
      const rect = button.getBoundingClientRect();
      if (position === 0) {
        const name = surname.getBoundingClientRect();
        const x = event.clientX - name.left;
        const y = event.clientY - name.top;
        if (
          x > -name.height &&
          x < name.width + name.height &&
          Math.abs(y - name.height / 2) < name.height * 1.5
        ) {
          surname.style.setProperty("--light-x", x + "px");
          surname.style.setProperty("--light-y", y + "px");
        } else if (surname.style.getPropertyValue("--light-x")) {
          surname.style.removeProperty("--light-x");
          surname.style.removeProperty("--light-y");
        }
      }
      const dx = event.clientX - rect.left - rect.width / 2;
      const dy = event.clientY - rect.top - rect.height / 2;
      const pull = 0.26 * (1 - ramp(22, 104, Math.hypot(dx, dy)));
      button.style.translate = pull ? `${dx * pull}px ${dy * pull}px` : "";
    };
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    // A same-page Next link can clear the fragment without a hashchange.
    // Send both entrances through the same reversible animation.
    function changePanel(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      event.preventDefault();
      if (event.currentTarget !== reachLink) return close();
      if (location.hash !== "#activity")
        history.pushState(history.state, "", "#activity");
      sync();
    }
    const mark = element.querySelector<HTMLAnchorElement>(".site-mark");
    for (const link of [reachLink, mark]) {
      link?.addEventListener("click", changePanel, {
        signal: controller.signal,
      });
    }
    back.addEventListener("click", close, options);
    window.addEventListener("keydown", keyboard, options);
    window.addEventListener("hashchange", sync, options);
    window.addEventListener("popstate", sync, options);
    switchPanel(location.hash === "#activity", false);
    element.setAttribute("data-ready", "");
    window.addEventListener("pointermove", attract, options);
    document.documentElement.addEventListener("pointerleave", reset, options);
    reduced.addEventListener(
      "change",
      () => {
        reset();
        finish(false);
      },
      options,
    );
    return () => {
      cancelAnimationFrame(frame);
      controller.abort();
    };
  }, [travel]);

  return (
    <main className={styles.page}>
      <div
        ref={stage}
        className={styles.stage}
        data-story=""
        data-fallback={fallback ? "" : undefined}
      >
        <div className={styles.navigation}>
          <TopNav />
        </div>
        <RouteScene>
          <div className="absolute inset-0">
            <div className={styles.art}>
              <ParticleMorph
                travel={travel}
                calendar={contributions}
                onFallback={setFallback}
              />
            </div>
            <div data-layer="" className={styles.cover}>
              <div className={styles.portrait}>
                <Image
                  src="/og/headshot.jpg"
                  alt=""
                  width={128}
                  height={128}
                  preload
                />
              </div>
              <h1 className={styles.title}>
                <span>Kaya</span>{" "}
                <em>
                  Hickin<span>.</span>
                </em>
              </h1>
              <div className={styles.identity}>
                <p>
                  Co-founder &amp; CTO at <strong>MyFutureSelf</strong>
                </p>
                <a
                  href="#activity"
                  aria-controls="activity"
                  title={
                    contributions
                      ? "See total downloads and explore GitHub contributions by day"
                      : storeReach.definition
                  }
                >
                  <span>{storeReach.users} downloads</span>
                  {contributions && (
                    <>
                      <SkylinePreview calendar={contributions} />
                      GitHub skyline
                    </>
                  )}
                  <ArrowRight size={16} aria-hidden />
                </a>
              </div>
              <Actions cover />
              <div className={styles.networks}>
                <SocialLinks />
              </div>
            </div>
            <section
              id="activity"
              data-layer=""
              className={styles.scene}
              aria-labelledby="traction-heading"
              inert
            >
              <div className={styles.traction}>
                <h2 id="traction-heading" tabIndex={-1} className="sr-only">
                  {contributions
                    ? "Downloads and GitHub activity"
                    : "MyFutureSelf downloads"}
                </h2>
                <MetricTiles contributions={contributions?.total} />
              </div>
              {contributions && (
                <GitHubStrip calendar={contributions} fallback={fallback} />
              )}
              <Actions />
              <button className={styles.back} data-back="">
                <ArrowLeft size={16} aria-hidden /> Back to intro
              </button>
            </section>
          </div>
        </RouteScene>
      </div>
    </main>
  );
}
