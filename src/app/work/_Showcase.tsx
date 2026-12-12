"use client";
import {
  ViewTransition,
  useSyncExternalStore,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useSwipe } from "@/components/useSwipe";
import { projectDetails } from "./_projectDetails";
import { useProjectReturn } from "./_ProjectFrames";
import { Demo } from "./_ProjectLinks";
import { WorkIndexAperture } from "./WorkIndexAperture";
import colors from "./project.module.css";
import s from "./index.module.css";

const compactNames = ["MFS", "Dog AI", "Appointra", "LeadBoost", "Viral Loop"];

function listenToProject(restore: () => void) {
  function restoreHash() {
    // Native fragment navigation creates a state-less history entry. Let
    // Next's patched public API associate it with the mounted Work route,
    // so Back from a case study can restore the gallery.
    if (location.pathname === "/work" && history.state === null) {
      history.replaceState(null, "", location.href);
    }
    restore();
  }
  window.addEventListener("hashchange", restoreHash);
  window.addEventListener("popstate", restore);
  return () => {
    window.removeEventListener("hashchange", restoreHash);
    window.removeEventListener("popstate", restore);
  };
}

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

function ProjectScene({
  selected,
  direction,
}: {
  selected: number;
  direction: number;
}) {
  const detail = projectDetails[selected];
  const present = useIsPresent();
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={s.scene}
      inert={!present}
      aria-hidden={!present || undefined}
      custom={direction}
      variants={{
        leave: (travel: number) => ({
          x: -12 * travel,
          opacity: 0,
          scale: 0.986,
          transition: { duration: reduce ? 0 : 0.23, ease: "easeIn" },
        }),
      }}
      initial={reduce ? false : { opacity: 0, x: 15 * direction, scale: 0.99 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit="leave"
      transition={{
        duration: reduce ? 0 : 0.27,
        ease: [0.22, 0.8, 0.2, 1],
      }}
    >
      <div
        className={s.proof}
        data-art={detail.slug}
        onTouchStart={(event) => {
          // Only the carousels handle their own swipe gestures.
          if (!isIllustration(detail.slug)) event.stopPropagation();
        }}
        onTouchEnd={(event) => {
          if (!isIllustration(detail.slug)) event.stopPropagation();
        }}
      >
        <Demo slug={detail.slug} />
      </div>
    </motion.div>
  );
}

export function Showcase({ figures }: { figures: string[] | null }) {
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
  const [direction, setDirection] = useState(1);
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
  const reduce = useReducedMotion();
  const detail = projectDetails[selected];
  const openProject = useProjectReturn();
  function select(i: number) {
    const index = (i + projectDetails.length) % projectDetails.length;
    if (index === selected) return;
    setDirection(i >= selected ? 1 : -1);
    window.clearTimeout(timer.current);
    const oldURL = location.href;
    function commit() {
      if (location.href !== oldURL) return;
      const hash = index === 0 ? "" : "#" + projectDetails[index].slug;
      if (location.hash !== hash) {
        history.replaceState(
          history.state,
          "",
          location.pathname + location.search + hash,
        );
        lastWrite.current = performance.now();
        window.dispatchEvent(
          new HashChangeEvent("hashchange", { oldURL, newURL: location.href }),
        );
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
          <button
            type="button"
            key={entry.slug}
            role="tab"
            id={"tab-" + entry.slug}
            aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            aria-controls="project-stage"
            onClick={() => select(index)}
            onKeyDown={(e) => {
              const target = (
                {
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
            {selected === index && (
              <motion.span
                className={s.selectionRule}
                layoutId="work-selection"
                transition={{
                  duration: reduce ? 0 : 0.27,
                  ease: [0.22, 0.8, 0.2, 1],
                }}
              />
            )}
          </button>
        ))}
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
            {figures && detail.slug === "myfutureself" ? (
              <>
                <strong>{figures[0]}</strong> ARR <span>·</span> {figures[1]}{" "}
                users
              </>
            ) : (
              detail.outcome
            )}
          </p>
        </div>
        <Link
          ref={openProject}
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
          if (reduce || event.pointerType !== "mouse") return;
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
        <AnimatePresence initial={false} custom={direction}>
          <ProjectScene
            key={detail.slug}
            selected={selected}
            direction={direction}
          />
        </AnimatePresence>
      </div>
      <span className={s.srOnly} aria-live="polite">
        {detail.project.name}, project {selected + 1} of {projectDetails.length}
      </span>
    </div>
  );
}
