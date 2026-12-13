"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Boxes, Database, Globe, Smartphone, Workflow } from "lucide-react";
import { siteConfig } from "@/data/content";
import s from "./Stack.module.css";

const layers = siteConfig.techStack;
const markings = [Workflow, Smartphone, Boxes, Globe, Database];

function project(svg: SVGSVGElement, x: number, y: number) {
  const matrix = svg.getScreenCTM();
  if (!matrix) return;
  const point = new DOMPoint(x, y).matrixTransform(matrix.inverse());
  svg.style.setProperty("--px", `${point.x}px`);
  svg.style.setProperty("--py", `${point.y}px`);
}

// The hit surface and its engraving share one coordinate system. Selection
// changes only pigment and stroke reveal, never the silhouette or its location.
function Plate({ index, id }: { index: number; id: string }) {
  const Mark = markings[index];
  return (
    <svg aria-hidden="true" viewBox="0 0 400 198">
      <defs>
        <linearGradient
          id={`${id}-metal-${index}`}
          x1="0"
          y1="0"
          x2=".8"
          y2="1"
        >
          <stop stopColor="var(--metal-top)" />
          <stop offset=".52" stopColor="var(--metal-mid)" />
          <stop offset="1" stopColor="var(--metal-bottom)" />
        </linearGradient>
        <linearGradient
          id={`${id}-prism-${index}`}
          x1="0"
          y1="0"
          x2="1"
          y2=".18"
        >
          <stop stopColor="var(--accent)" stopOpacity=".12" />
          <stop offset=".31" stopColor="var(--accent)" stopOpacity=".68" />
          <stop offset=".48" stopColor="var(--accent)" stopOpacity=".12" />
          <stop offset=".81" stopColor="var(--accent)" stopOpacity=".74" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity=".2" />
        </linearGradient>
        <radialGradient id={`${id}-light-${index}`}>
          <stop stopColor="var(--accent)" stopOpacity=".54" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-face-${index}`}>
          <path
            clipRule="evenodd"
            d="M4 92 200 3 396 92V103L200 192 4 103Z M200 53 114 92 200 131 286 92Z"
          />
        </clipPath>
      </defs>
      <g className={s.silhouette} strokeLinejoin="round">
        <path className={s.edge} d="M4 92 200 181V192L4 103Z" />
        <path className={s.rightEdge} d="M200 181 396 92V103L200 192Z" />
        <path
          className={s.well}
          d="M114 92 200 53 286 92V103L200 64 114 103Z"
        />
        <path
          className={s.face}
          fillRule="evenodd"
          d="M4 92 200 3 396 92 200 181Z M200 53 114 92 200 131 286 92Z"
          fill={`url(#${id}-metal-${index})`}
        />
      </g>
      <g className={s.engraving} fill="none">
        <path className={s.seam} d="M5 100 200 189 395 100" />
        <path
          className={s.refraction}
          fill={`url(#${id}-prism-${index})`}
          d="M4 92 200 181 396 92V103L200 192 4 103Z"
        />
        <path
          className={s.channels}
          d="M200 10 380 92 200 174 20 92Z M200 46 302 92 200 138 98 92Z"
        />
        <g className={s.etch}>
          <g transform="translate(200 154) scale(1 .66) rotate(45)">
            <Mark x={-12} y={-12} size={24} strokeWidth={1.4} />
          </g>
          {[-1, 1].map((side) => (
            <g
              key={side}
              transform={`translate(200 155) scale(${side} 1) skewY(-24.45)`}
            >
              <path d="M25 0H54l6 6h31 M74-8H96l5 5h28 M133-3h11" />
              <circle cx="91" cy="6" r="1.6" />
              <circle cx="74" cy="-8" r="1.6" />
              <path strokeWidth="4" strokeDasharray="1.5 2" d="M107 7h29" />
            </g>
          ))}
        </g>
        <path className={s.bevel} d="M4 92 200 3 396 92M200 181V192" />
        <path className={s.trace} pathLength="1" d="M4 103 200 192 396 103" />
        <g clipPath={`url(#${id}-face-${index})`}>
          <g className={s.cursor}>
            <circle r="82" stroke="none" fill={`url(#${id}-light-${index})`} />
            <circle r="9" />
            <path d="M-14 0H-5M5 0H14M0-14V-5M0 5V14" />
            <circle r="1.5" fill="currentColor" stroke="none" />
          </g>
        </g>
        <g className={s.leader}>
          <path d="M0 156.36H121.5" />
          <circle cx="121.5" cy="156.36" r="2.6" fill="currentColor" />
        </g>
      </g>
    </svg>
  );
}

export function StackGrid({ compact = false }: { compact?: boolean }) {
  const [level, setLevel] = useState(0);
  const [down, setDown] = useState<number | null>(null);
  const scrubbing = useRef(false);
  const id = useId().replaceAll(":", "");
  const stack = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);

  // Reproject the last viewport coordinate when layout changes, including a
  // stationary pointer during resize. No RAF loop or easing of input geometry.
  useEffect(() => {
    const element = stack.current;
    if (!element) return;
    const update = () => {
      const point = pointer.current;
      if (point)
        element.querySelectorAll("button > svg").forEach((svg) => {
          project(svg as SVGSVGElement, point.x, point.y);
        });
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const current = buttons.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    if (current < 0) return;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? layers.length - 1
          : ["ArrowDown", "ArrowRight"].includes(event.key)
            ? (current + 1) % layers.length
            : ["ArrowUp", "ArrowLeft"].includes(event.key)
              ? (current + layers.length - 1) % layers.length
              : -1;
    if (next < 0) return;
    event.preventDefault();
    setLevel(next);
    buttons[next].focus();
  }

  function illuminate(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    pointer.current = { x: event.clientX, y: event.clientY };
    const button = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest("button");
    if (!button || !event.currentTarget.contains(button)) return;
    const svg = button.querySelector("svg");
    if (svg) project(svg, event.clientX, event.clientY);
  }

  function release() {
    if (stack.current) delete stack.current.dataset.tracking;
    scrubbing.current = false;
    setDown(null);
  }

  if (compact) {
    const layer = layers[level];
    return (
      <article className="wrap compact">
        <h1>How I build</h1>
        <Link className="stack-build" href="/work/myfutureself#engineering">
          MyFutureSelf engineering <ArrowRight aria-hidden />
        </Link>
        <div role="group" className="layers" aria-label="Choose a layer" onKeyDown={navigate}>
          {layers.map(({ name }, i) => (
            <button key={name} onClick={() => setLevel(i)} aria-pressed={level === i}>
              {name}
            </button>
          ))}
        </div>
        <div className="material">
          <div className={s.stage + " " + s.miniature} aria-hidden inert>
            <div className={s.stack}>
              {layers.map(({ name }, i) => (
                <button
                  tabIndex={-1}
                  key={name}
                  aria-pressed={i === level}
                  style={{ "--layer": i, zIndex: layers.length - i } as CSSProperties}
                >
                  <Plate id={id} index={i} />
                  <span className={s.label}>{name}</span>
                </button>
              ))}
            </div>
          </div>
          <section aria-live="polite">
            <h2>{layer.name}.</h2>
            <p>{layer.description}</p>
            <ul>
              {layer.tools.map((tool) => (
                <li key={tool.name}>{tool.name}</li>
              ))}
            </ul>
          </section>
        </div>
      </article>
    );
  }

  return (
    <section className={s.stage} aria-labelledby={`${id}-title`}>
      <div
        ref={stack}
        className={s.stack}
        role="group"
        aria-label="Explore my stack. Use arrow keys to change layers."
        onKeyDown={navigate}
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary) return;
          const button = (event.target as Element).closest("button");
          if (!button) return;
          const index = Number(button.dataset.layer);
          setDown(index);
          illuminate(event);
          event.currentTarget.dataset.tracking = event.pointerType;
          scrubbing.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          setLevel(index);
        }}
        onPointerMove={(event) => {
          illuminate(event);
          if (!scrubbing.current || !event.isPrimary) return;
          const button = document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest("button");
          if (!button || !event.currentTarget.contains(button)) {
            setDown(null);
            return;
          }
          const index = Number(button.dataset.layer);
          setLevel(index);
          setDown(index);
        }}
        onPointerUp={(event) => {
          if (!event.isPrimary || !scrubbing.current) return;
          // Pointer capture keeps focus on the first layer of a drag. Let
          // the next keystroke start at the layer the visitor ended on.
          event.currentTarget
            .querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
            ?.focus({ preventScroll: true });
          release();
        }}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onPointerLeave={() => {
          if (!scrubbing.current) setDown(null);
        }}
      >
        {layers.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === level}
            aria-controls={`${id}-detail-${index}`}
            data-layer={index}
            data-down={down === index || undefined}
            onClick={() => setLevel(index)}
            style={
              {
                "--layer": index,
                zIndex: layers.length - index,
              } as CSSProperties
            }
          >
            <Plate index={index} id={id} />
            <span className={s.label}>{name}</span>
          </button>
        ))}
      </div>
      <div
        className={s.copy}
        id={`${id}-detail`}
        aria-live="polite"
        aria-atomic="true"
      >
        <header className={s.heading}>
          <h1 id={`${id}-title`}>
            {layers[level].name}
            <span>.</span>
          </h1>
        </header>
        {layers.map((layer, index) => (
          <div
            key={layer.name}
            className={s.detail}
            id={`${id}-detail-${index}`}
            hidden={index !== level}
          >
            <p>{layer.description}</p>
            <ul>
              {layer.tools.map(({ name, icon, darkIcon }) => (
                <li key={name}>
                  {index === level && (
                    <span className={s.logo} data-brand={icon} aria-hidden="true">
                      <Image
                        src={`/logos/${icon}`}
                        alt=""
                        width={36}
                        height={36}
                        unoptimized
                        draggable={false}
                        loading="eager"
                        className={darkIcon ? "dark:hidden" : undefined}
                      />
                      {darkIcon && (
                        <Image
                          src={`/logos/${darkIcon}`}
                          alt=""
                          width={36}
                          height={36}
                          className="hidden dark:block"
                          draggable={false}
                          loading="eager"
                          unoptimized
                        />
                      )}
                    </span>
                  )}
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
