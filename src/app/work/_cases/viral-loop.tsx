"use client";

import {
  useEffect,
  useRef,
  useState,
  ViewTransition,
  type CSSProperties,
} from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play, RotateCcw, ArrowUpRight, X } from "lucide-react";
import { useProjectFrame } from "../_ProjectFrames";
import type { StudyProps } from "../_projectDetails";
import { variants as takes } from "../_recordsData";
import { useSwipe } from "@/components/useSwipe";
import s from "./viral-loop.module.css";

const duration = 7000;
const dashboardViews = ["0 0 1500 622", "0 65 340 557", "340 65 870 557"];
const dashboardLabels = ["Overview", "Agents", "Campaigns"];
const dashboardActions = [
  "Inspect agents ↗",
  "Inspect campaigns ↗",
  "Full dashboard ↙",
];
const agents = [
  ["Researcher", "Find the audience and the angles."],
  ["Caster", "Pair creators with the app’s pitch."],
  ["Writer", "Turn the brief into different opening lines."],
  ["Producer", "Bring the creator and script together."],
  ["Launcher", "Get the videos in front of an audience."],
  ["Analyst", "The strongest hooks go to human creators."],
];
const contributions = [
  "Service design & pricing",
  "Campaign dashboard",
  "Content generation pipeline",
];
// Exact public-demo copy, split only at editorial phrase boundaries.
const phrases = [
  ["POV: you found", "the app that planned", "your week in 6 seconds."],
  ["I deleted", "4 productivity apps", "after I tried this one."],
  ["Why is no one", "talking about", "this app yet."],
];

export default function ViralLoop({ detail }: StudyProps) {
  const [take, setTake] = useProjectFrame(detail.slug);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [panel, setPanel] = useState<"agents" | "credits">("agents");
  const [agent, setAgent] = useState(0);
  const [zoom, setZoom] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  const [id, creator, hook] = takes[take];
  const finished = elapsed >= duration && take === takes.length - 1;
  const beat = Math.min(2, Math.floor(elapsed / (duration / 3)));

  useEffect(() => {
    if (!playing) return;
    if (document.hidden) {
      setPlaying(false);
      return;
    }
    const started = performance.now() - elapsed;
    const timer = window.setInterval(() => {
      const next = performance.now() - started;
      setElapsed(Math.min(next, duration));
      if (next >= duration) setPlaying(false);
    }, 40);
    const pause = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pause);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", pause);
    };
    // elapsed is the starting offset; adding it would recreate the clock on every tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, take]);

  // Advance only after a completed take. A user pause never advances the reel.
  useEffect(() => {
    if (elapsed < duration || take === takes.length - 1) return;
    setTake(take + 1);
    setElapsed(0);
    setPlaying(true);
    // useProjectFrame's setter is intentionally not referentially stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, take]);

  function select(index: number) {
    setPlaying(false);
    setElapsed(0);
    setTake(index);
  }
  function toggle() {
    if (finished) {
      setTake(0);
      setElapsed(0);
    }
    setPlaying(!playing);
  }
  function inspect(next: "agents" | "credits") {
    setPlaying(false);
    setPanel(next);
    setZoom(0);
    dialog.current?.showModal();
  }
  const swipe = useSwipe((by) =>
    select((take + by + takes.length) % takes.length),
  );

  return (
    <section
      id="project-stage"
      className={s.stage}
      aria-label="Viral Loop project study"
    >
      <header className={s.heading}>
        <ViewTransition
          name={"title-" + detail.slug}
          share="case-title"
          default="none"
        >
          <h1 className={s.title}>{detail.project.name}</h1>
        </ViewTransition>
        <p className={s.tagline}>
          Six agents turn app briefs into{" "}
          <br />
          <em>creator videos.</em>
        </p>
        <button className={s.about} aria-haspopup="dialog" onClick={() => inspect("credits")}>
          What I built <ArrowUpRight size={15} />
        </button>
      </header>
      <div className={s.surface} data-playing={playing}>
        <div
          className={s.reel}
          style={
            {
              "--take": take,
              "--progress": elapsed / duration,
            } as CSSProperties
          }
          {...swipe}
        >
          {takes.map(([key, name], i) => (
            <ViewTransition key={key} name={take === i ? `clip-${key}` : undefined} share="case-clip" default="none">
              <button
                className={s.frame}
                data-active={take === i}
                onClick={() => select(i)}
                aria-label={`0${i + 1} ${name}, select sample hook`}
                aria-pressed={take === i}
              >
                <span className={s.crop}>
                  <Image
                    src={"/products/viral-loop/" + key + ".webp"}
                    alt={name + ", AI creator from the public demo"}
                    fill
                    sizes="(max-width: 759px) 80vw, 65vw"
                    loading="eager"
                    className={s.portrait}
                  />
                </span>
                <span className={s.frameTop}>
                  <span>0{i + 1}</span>{" "}
                  <span>{name}</span>
                </span>
                <span className={s.vertical} aria-hidden="true">
                  {name}
                </span>
              </button>
            </ViewTransition>
          ))}
          <ViewTransition name="clip-script" share="case-script" default="none">
            <div className={s.caption} key={id} data-playing={playing}>
              <p className={s.kicker}>{creator}’s opening line</p>
              <blockquote aria-label={hook}>
                {phrases[take].map((phrase, i) => (
                  <span
                    key={phrase}
                    aria-hidden="true"
                    data-lit={!playing || i <= beat}
                    data-current={playing ? i === beat : i === 2}
                  >
                    {phrase}
                    {i < 2 ? " " : ""}
                  </span>
                ))}
              </blockquote>
            </div>
          </ViewTransition>
          <span className={s.edition} aria-hidden="true">
            VL / {detail.timeframe}
          </span>
        </div>
        <div className={s.transport}>
          <button
            className={s.play}
            onClick={toggle}
            aria-label={
              playing
                ? "Pause scripts"
                : finished
                  ? "Replay scripts"
                  : "Play scripts"
            }
          >
            {playing ? (
              <Pause size={17} fill="currentColor" />
            ) : finished ? (
              <RotateCcw size={17} />
            ) : (
              <Play size={17} fill="currentColor" />
            )}
            <span>
              {playing ? "Pause" : finished ? "Replay" : "Play scripts"}
            </span>
          </button>
          <div
            className={s.timeline}
            aria-label="Choose a sample creator"
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              const buttons = Array.from(
                e.currentTarget.querySelectorAll("button"),
              );
              const focused = buttons.indexOf(e.target as HTMLButtonElement);
              const next =
                ((focused < 0 ? take : focused) +
                  (e.key === "ArrowRight" ? 1 : -1) +
                  takes.length) %
                takes.length;
              select(next);
              buttons[next]?.focus();
            }}
          >
            {takes.map(([key, name], i) => (
              <button
                key={key}
                onClick={() => select(i)}
                aria-pressed={take === i}
              >
                <span className={s.track}>
                  <span
                    style={{
                      width: `${i < take ? 100 : i === take ? (elapsed / duration) * 100 : 0}%`,
                    }}
                  />
                </span>
                <span className={s.trackLabel}>
                  <small>0{i + 1}</small>{" "}
                  {name}
                </span>
              </button>
            ))}
          </div>
          <span className={s.time}>
            {String(Math.floor((take * duration + elapsed) / 1000)).padStart(
              2,
              "0",
            )}
            <span> / 21s</span>
          </span>
        </div>
      </div>
      <footer className={s.notes}>
        <p>
          Script rehearsal <span>· AI portraits · No audio</span>
        </p>
        <button aria-haspopup="dialog" onClick={() => inspect("agents")}>
          Behind the loop <span>6 agents</span>
          <ArrowUpRight size={14} />
        </button>
      </footer>
      <p className="sr-only" aria-live="polite">
        Take {take + 1}, {creator}. {hook}
      </p>
      <dialog
        ref={dialog}
        className={s.modal}
        aria-label="Behind Viral Loop"
        onClose={() => setZoom(0)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className={s.modalInner}>
          <header className={s.modalHeader}>
            <div className={s.tabs}>
              <button
                aria-pressed={panel === "agents"}
                onClick={() => {
                  setPanel("agents");
                  setZoom(0);
                }}
              >
                The six agents
              </button>
              <button
                aria-pressed={panel === "credits"}
                onClick={() => {
                  setPanel("credits");
                  setZoom(0);
                }}
              >
                My build
              </button>
            </div>
            <button
              className={s.close}
              autoFocus
              onClick={() => dialog.current?.close()}
              aria-label="Close details"
            >
              <X size={21} />
            </button>
          </header>
          {panel === "agents" ? (
            <div className={s.workflow}>
              <div className={s.agentCopy}>
                <p className={s.eyebrow}>From brief to audience</p>
                <h2>
                  Behind
                  <br />
                  <em>the loop.</em>
                </h2>
                <div
                  className={s.agentButtons}
                  aria-label="Explore the six agents"
                >
                  {agents.map(([name], i) => (
                    <button
                      key={name}
                      onClick={() => setAgent(i)}
                      aria-pressed={agent === i}
                    >
                      <small>0{i + 1}</small>{" "}
                      {name}
                    </button>
                  ))}
                </div>
                <p className={s.agentDetail} aria-live="polite">
                  {agents[agent][1]}
                </p>
              </div>
              <figure className={s.dashboard}>
                <button
                  onClick={() => setZoom((zoom + 1) % dashboardViews.length)}
                  aria-label={dashboardActions[zoom]}
                >
                  <motion.svg
                    initial={false}
                    animate={{ viewBox: dashboardViews[zoom] }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.6,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    role="img"
                    aria-label={
                      dashboardLabels[zoom] + " of the public demo dashboard"
                    }
                  >
                    <image
                      href="/products/viral-loop/dashboard.webp"
                      width="1500"
                      height="622"
                    />
                  </motion.svg>
                  <span>{dashboardActions[zoom]}</span>
                </button>
                <figcaption>
                  Public demo · Illustrative campaign data
                </figcaption>
              </figure>
            </div>
          ) : (
            <div className={s.build}>
              <div>
                <p className={s.eyebrow}>
                  Kaya Hickin / {detail.role} / {detail.timeframe}
                </p>
                <h2>
                  I built
                  <br />
                  <em>the whole loop.</em>
                </h2>
                <p className={s.buildIntro}>
                  An app’s pitch becomes short videos, distributed through
                  creators.
                </p>
              </div>
              <div className={s.buildDetails}>
                {contributions.map((item, i) => (
                  <p key={item}>
                    <small>0{i + 1}</small>{" "}
                    {item}
                  </p>
                ))}
                <span>AI video / Creator campaigns</span>
                <strong>{detail.outcome}</strong>
                <p className={s.disclosure}>
                  The rehearsal uses public-demo scripts and AI creator stills.
                  These are sample hooks, not customer testimonials or video
                  clips.
                </p>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </section>
  );
}
