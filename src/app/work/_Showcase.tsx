"use client";
import {
  ViewTransition,
  useSyncExternalStore,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { listenToSection, replaceSection } from "@/components/sectionHash";
import { ArrowRight } from "lucide-react";
import { useSwipe } from "@/components/useSwipe";
import type { PortfolioFigures } from "@/lib/portfolio-figures";
import { projectDetails } from "./_projectDetails";
import { useProjectReturn } from "./_ProjectFrames";
import { Demo } from "./_ProjectLinks";
import { WorkIndexAperture } from "./WorkIndexAperture";
import colors from "./project.module.css";
import s from "./index.module.css";

const compactNames = ["MFS", "Dog AI", "Appointra", "LeadBoost", "Viral Loop"];

const listenToProject = listenToSection("/work");

// React can start a route transition before Next writes the new URL. In
// that frame the outgoing study still tells us which project to capture.
function selectedProject() {
  const slug = location.hash.slice(1) || location.pathname.split("/")[2];
  return Math.max(
    0,
    projectDetails.findIndex((p) => p.slug === slug),
  );
}

function isIllustration(slug: string) {
  return slug === "dog-ai" || slug === "appointra";
}

// Animate the active line between the real tab positions. On narrow
// displays the labels have different widths and share all available space.
function useSelectionLine(selected: number) {
  const line = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const marker = line.current;
    const tabs = marker?.parentElement;
    const active = tabs?.querySelector<HTMLAnchorElement>('[aria-selected="true"]');
    if (!marker || !tabs || !active) return;
    const measure = () => {
      // The line spans the row before scaling. Relative values keep both
      // ends inside it even during the first frame after a rotation.
      const row = tabs.getBoundingClientRect();
      const tab = active.getBoundingClientRect();
      if (row.width === 0) return;
      const left = (tab.left - row.left) / row.width;
      marker.style.transform = `translateX(${100 * left}%) scaleX(${tab.width / row.width})`;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(tabs);
    observer.observe(active);
    return () => observer.disconnect();
  }, [selected]);
  return line;
}

export function Showcase({ figures }: { figures: PortfolioFigures }) {
  const fromURL = useSyncExternalStore(
    listenToProject,
    selectedProject,
    () => 0,
  );
  // History writes are rate limited by browsers. Always update the visible
  // tab immediately, but coalesce rapid key presses into one URL update.
  const [pending, setPending] = useState<number | null>(null);
  const selected = pending ?? fromURL;
  const timer = useRef<number | undefined>(undefined);
  const lastWrite = useRef(-Infinity);
  const [direction, setDirection] = useState<"next" | "previous">();
  useEffect(() => {
    const unsubscribe = listenToProject(() => {
      window.clearTimeout(timer.current);
      setPending(null);
    });
    return () => {
      window.clearTimeout(timer.current);
      unsubscribe();
    };
  }, []);
  const line = useSelectionLine(selected);
  const detail = projectDetails[selected];
  const openProject = useProjectReturn();
  function select(i: number) {
    const index = (i + projectDetails.length) % projectDetails.length;
    if (index === selected) return;
    setDirection(i >= selected ? "next" : "previous");
    window.clearTimeout(timer.current);
    const oldURL = location.href;
    function commit() {
      if (location.href !== oldURL) return;
      const hash = index === 0 ? "" : "#" + projectDetails[index].slug;
      if (location.hash !== hash) {
        lastWrite.current = performance.now();
        replaceSection(hash);
      } else {
        setPending(null);
      }
    }
    const delay = 160 - (performance.now() - lastWrite.current);
    if (delay <= 0) commit();
    else {
      setPending(index);
      timer.current = window.setTimeout(commit, delay);
    }
  }
  const swipe = useSwipe((by) => select(selected + by));
  return (
    <div className={s.work + " " + colors.project} data-project={detail.slug}>
      <div role="tablist" aria-label="Selected work" className={s.index}>
        {projectDetails.map((entry, index) => (
          <a
            href={"/work/" + entry.slug}
            key={entry.slug}
            role="tab"
            id={"tab-" + entry.slug}
            aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            aria-controls="project-stage"
            onClick={(event) => {
              // A normal click previews the project. Opening a new tab or
              // following a link without JavaScript goes to the case study.
              if (event.button !== 0 || event.metaKey || event.ctrlKey ||
                  event.shiftKey || event.altKey || event.defaultPrevented) return;
              event.preventDefault();
              select(index);
            }}
            onKeyDown={(e) => {
              const target = (
                {
                  " ": index,
                  ArrowLeft: index - 1,
                  ArrowUp: index - 1,
                  ArrowRight: index + 1,
                  ArrowDown: index + 1,
                  Home: 0,
                  End: projectDetails.length - 1,
                } as Record<string, number>
              )[e.key];
              if (target === undefined || e.altKey || e.metaKey || e.ctrlKey)
                return;
              e.preventDefault();
              if (e.repeat) return;
              select(target);
              document
                .getElementById(
                  "tab-" +
                    projectDetails[
                      (target + projectDetails.length) % projectDetails.length
                    ].slug,
                )
                ?.focus();
            }}
          >
            <span className={s.fullName}>{entry.project.name}</span>
            <span className={s.compactName}>
              {compactNames[index]}
              {compactNames[index] !== entry.project.name && (
                <span className={s.srOnly}> ({entry.project.name})</span>
              )}
            </span>
          </a>
        ))}
        <span ref={line} aria-hidden="true" className={s.selectionRule} />
      </div>
      <header className={s.caption}>
        <ViewTransition
          name={"title-" + detail.slug}
          share="case-title"
          default="none"
        >
          <h1>{detail.project.name}</h1>
        </ViewTransition>
        <div key={detail.slug} className={s.copy}>
          <p className={s.summary}>{detail.summary}</p>
          <p className={s.result}>
            {detail.slug === "myfutureself" ? (
              <>
                <strong>{figures.arr}</strong> mobile ARR <span>·</span>{" "}
                {figures.downloads.display} first-time downloads
              </>
            ) : (
              detail.outcome
            )}
          </p>
        </div>
        <Link
          ref={openProject}
          aria-label={"Open project, " + detail.project.name}
          tabIndex={0}
          href={"/work/" + detail.slug}
          transitionTypes={["inspect"]}
        >
          Open project <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </header>
      <div
        className={s.stage}
        id="project-stage"
        role="tabpanel"
        aria-labelledby={"tab-" + detail.slug}
        tabIndex={0}
        onPointerMove={(event) => {
          if (
            event.pointerType !== "mouse" ||
            matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            return;
          const box = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty(
            "--look-x",
            `${((event.clientX - box.left) / box.width - 0.5) * 7}deg`,
          );
          event.currentTarget.style.setProperty(
            "--look-y",
            `${((event.clientY - box.top) / box.height - 0.5) * -7}deg`,
          );
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.setProperty("--look-x", "0deg");
          event.currentTarget.style.setProperty("--look-y", "0deg");
        }}
        {...swipe}
      >
        {!isIllustration(detail.slug) && <WorkIndexAperture />}
        <div key={detail.slug} className={s.scene} data-enter={direction}>
          <div
            className={s.proof}
            data-art={detail.slug}
            onTouchStart={(event) => {
              if (!isIllustration(detail.slug)) event.stopPropagation();
            }}
            onTouchEnd={(event) => {
              if (!isIllustration(detail.slug)) event.stopPropagation();
            }}
          >
            <Demo slug={detail.slug} />
          </div>
        </div>
      </div>
      <span className={s.srOnly} aria-live="polite">
        {detail.project.name}, project {selected + 1} of {projectDetails.length}
      </span>
    </div>
  );
}
