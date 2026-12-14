"use client";

import { useEffect, useRef, useState, ViewTransition, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Pause, Play, RotateCcw } from "lucide-react";
import { useSwipe } from "@/components/useSwipe";
import { useProjectFrame } from "../_ProjectFrames";
import type { StudyProps } from "../_projectDetails";
import { variants as takes } from "../_recordsData";
import { StudyHeader, StudyTitle } from "./StudyHeader";
import { Details } from "@/components/Details";

const duration = 7000;
const phrases = [
  ["POV: you found", "the app that planned", "your week in 6 seconds."],
  ["I deleted", "4 productivity apps", "after I tried this one."],
  ["Why is no one", "talking about", "this app yet?"],
];
const examples = [
  "Maya has six seconds to plan her week. Show the calendar filling up before she finishes her coffee.",
  "Devon deletes four apps. Start on his home screen and let the disappearing icons make the point.",
  "Sofia found a study trick. Open with the question she’d send to her group chat.",
];
const steps = [
  [
    "Researcher",
    "Finds people with a reason to try the product. Here, it’s people juggling a week’s worth of plans.",
  ],
  [
    "Caster",
    "Matches the idea to a creator. Maya shows her routine, Devon reviews tech and Sofia shares study tips.",
  ],
  ["Writer", "Gives each creator a different opening line for the same product."],
  ["Producer", "Pairs the script with a shot list and makes a short video for each version."],
  ["Launcher", "Publishes the versions so the team can see which openings hold attention."],
  [
    "Analyst",
    "Compares results and sends the strongest ideas back to creators for the next round.",
  ],
];

export default function ViralLoop({ detail, showcase }: StudyProps) {
  const [take, setTake] = useProjectFrame(detail.slug);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [step, setStep] = useState(0);
  const offset = useRef(0);
  const [id, creator, hook] = takes[take];
  const finished = elapsed >= duration && take === takes.length - 1;
  const beat = Math.min(2, Math.floor((3 * elapsed) / duration));

  useEffect(() => {
    if (!playing) return;
    const start = performance.now() - offset.current;
    const pause = () => {
      if (document.hidden) setPlaying(false);
    };
    const timer = window.setInterval(() => {
      const now = Math.min(performance.now() - start, duration);
      offset.current = now;
      setElapsed(now);
      if (now >= duration) {
        clearInterval(timer);
        if (take === takes.length - 1) setPlaying(false);
        else {
          offset.current = 0;
          setElapsed(0);
          setTake(take + 1);
        }
      }
    }, 40);
    document.addEventListener("visibilitychange", pause);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [playing, take, setTake]);

  function select(index: number) {
    setPlaying(false);
    setElapsed(0);
    offset.current = 0;
    setTake(index);
  }
  function toggle() {
    if (finished) select(0);
    setPlaying(!playing);
  }
  const swipe = useSwipe((by) => select((take + by + takes.length) % takes.length));
  const action = playing ? "Pause" : finished ? "Replay" : "Play scripts";
  const dashboard = (
    <Image
      src="/products/viral-loop/dashboard.webp"
      width={1500}
      height={622}
      unoptimized
      alt="Example Viral Loop dashboard showing the six campaign roles and three creator scripts"
    />
  );

  return (
    <article className="wrap mini-case vl" id="project-stage">
      {!showcase && <StudyHeader detail={detail} />}
      <div className={showcase ? "film-header cstory" : "film-header"}>
        {showcase && <span className="kicker">Builder · 2026</span>}
        <StudyTitle detail={detail} showcase={showcase} />
        <p>
          I built a system that turns one brief into creator videos with different opening lines.
        </p>
        <Link
          href={showcase ? "/work/viral-loop#behind-the-loop" : "#behind-the-loop"}
          className={showcase ? "btn" : "line-link"}
          onClick={() => setPlaying(false)}
        >
          How it works {showcase ? <ArrowRight aria-hidden /> : <ArrowDown aria-hidden />}
        </Link>
      </div>
      <div className="film" role="group" aria-label="Example scripts">
        <div
          className="film-media"
          style={{ "--take": take, "--progress": elapsed / duration } as CSSProperties}
        >
          <div className="strip" {...swipe}>
            {takes.map(([key, name], i) => (
              <ViewTransition
                key={key}
                name={take === i ? "clip-" + key : undefined}
                share="case-clip"
                default="none"
              >
                <button
                  onClick={() => select(i)}
                  aria-label={"Select " + name + "’s opening line"}
                  aria-pressed={take === i}
                >
                  <Image
                    src={"/products/viral-loop/" + key + ".webp"}
                    alt={name + ", AI creator from the public demo"}
                    fill
                    sizes="(max-width: 759px) 80vw, 65vw"
                    loading="eager"
                    draggable={false}
                  />
                  <span className="top-caption">
                    <span>0{i + 1}</span>
                    <b>{name}</b>
                  </span>
                  <span className="vertical" aria-hidden>
                    {name}
                  </span>
                </button>
              </ViewTransition>
            ))}
          </div>
          <ViewTransition name="clip-script" share="case-script" default="none">
            <div className="dialogue">
              <span className="kicker">{creator}’s opening line</span>
              <blockquote key={id}>
                {phrases[take].map((phrase, i) => (
                  <span
                    key={phrase}
                    className={
                      "phrase" +
                      (i === (playing ? beat : 2) ? " lit" : playing && i > beat ? " dim" : "")
                    }
                  >
                    {phrase}
                    {i < 2 ? " " : ""}
                  </span>
                ))}
              </blockquote>
            </div>
          </ViewTransition>
        </div>
        <div className="transport">
          <button
            className="play"
            onClick={toggle}
            aria-label={playing ? "Pause scripts" : finished ? "Replay scripts" : "Play scripts"}
          >
            {playing ? <Pause /> : finished ? <RotateCcw /> : <Play />}
            <span>{action}</span>
          </button>
          <div
            className="timeline"
            role="group"
            aria-label="Choose a creator"
            onKeyDown={(e) => {
              if (
                (e.key !== "ArrowLeft" && e.key !== "ArrowRight") ||
                e.altKey ||
                e.metaKey ||
                e.ctrlKey
              )
                return;
              e.preventDefault();
              const buttons = Array.from(e.currentTarget.querySelectorAll("button"));
              const i = buttons.indexOf(e.target as HTMLButtonElement);
              const next =
                ((i < 0 ? take : i) + (e.key === "ArrowRight" ? 1 : -1) + takes.length) %
                takes.length;
              select(next);
              buttons[next]?.focus();
            }}
          >
            {takes.map(([key, name], i) => (
              <button key={key} aria-pressed={take === i} onClick={() => select(i)}>
                <span className="track">
                  <i
                    style={{
                      width: (i < take ? 100 : i === take ? (elapsed / duration) * 100 : 0) + "%",
                    }}
                  />
                </span>
                <span className="track-tag">
                  <small>0{i + 1}</small>
                  {name}
                </span>
              </button>
            ))}
          </div>
          <div className="time">
            <b>{String(Math.floor((take * duration + elapsed) / 1000)).padStart(2, "0")}</b> / 21s
          </div>
        </div>
      </div>
      <div className="film-end">Sample scripts · AI portraits · No audio</div>
      <span className="sr-only" aria-live="polite">
        {creator}. {hook}
      </span>
      {!showcase && (
        <section className="behind" id="behind-the-loop" aria-labelledby="how-it-works">
          <div>
            <span className="kicker">Behind the loop</span>
            <h2 id="how-it-works">One brief. Three openings.</h2>
            <p>The brief is simple. Make planning your week look easy.</p>
            <p className="shot-note" aria-live="polite">
              {examples[take]}
            </p>
            <div className="segments" role="group" aria-label="Example shot ideas">
              {takes.map(([key, name], i) => (
                <button key={key} aria-pressed={take === i} onClick={() => select(i)}>
                  {name}
                </button>
              ))}
            </div>
            <p>
              I designed the service, set the pricing and built the campaign dashboard and content
              pipeline. Six AI agents split the work.
            </p>
            <a className="line-link" href={detail.project.links.website}>
              Explore Viral Loop <ArrowUpRight aria-hidden />
            </a>
          </div>
          <div className="campaign">
            <Details
              title="Campaign dashboard"
              label={dashboard}
              buttonClass="enlarge"
              accessibleLabel="Enlarge the example campaign dashboard"
              variant="full"
            >
              {dashboard}
            </Details>
            <small>Public demo with illustrative campaign data</small>
            <div className="clients agent-list" role="group" aria-label="Campaign steps">
              {steps.map(([name], i) => (
                <button key={name} onClick={() => setStep(i)} aria-pressed={step === i}>
                  <small>0{i + 1}</small>
                  {name}
                </button>
              ))}
            </div>
            <p className="step-detail" aria-live="polite">
              <b>{steps[step][0]}</b> {steps[step][1]}
            </p>
          </div>
        </section>
      )}
    </article>
  );
}
