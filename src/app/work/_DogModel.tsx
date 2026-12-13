"use client";

import {
  useLayoutEffect,
  useId,
  useRef,
  ViewTransition,
  type CSSProperties,
} from "react";
import s from "./dogModel.module.css";
import { useIllustration } from "./_ProjectFrames";

// The sample values in Snowy's original results (Dog AI 1.9.3, listing image 2).
// Each scale stands alone. These are neither probabilities nor accuracy metrics.
export const moods = [
  ["Happy", 70],
  ["Playful", 20],
  ["Tired", 10],
  ["Curious", 70],
  ["Relaxed", 80],
  ["Anxious", 0],
] as const;

const source = "/products/dog-ai/store/1.webp";
// Silhouette traced on the 430 px crop of the sample photo. Following the
// curls around the ear keeps the background out of the projection.
const outline = `M 219 27
 C 202 23 184 24 173 29
 Q 168 30 163 34 Q 157 32 153 37
 Q 144 37 136 41 Q 129 42 124 47
 Q 115 48 108 55 Q 102 56 98 63
 Q 91 67 88 75 Q 83 77 82 84
 Q 77 88 78 96 Q 72 103 73 109
 Q 68 117 65 124 Q 60 126 60 133
 Q 55 140 49 144 L 53 144
 Q 46 151 39 154 L 44 154
 Q 39 161 32 165 L 38 163
 Q 33 172 27 177 L 33 176
 Q 28 184 27 190 L 31 187
 Q 29 199 31 209 Q 29 219 34 228
 Q 32 235 38 243 Q 38 250 44 257
 Q 44 263 50 268 Q 54 279 64 279
 Q 72 280 80 274
 Q 72 283 65 289 Q 60 293 58 300
 Q 51 305 49 313 Q 42 319 40 328
 Q 33 338 31 348 Q 25 362 23 378
 C 86 395 153 393 202 380
 C 229 377 256 361 274 340
 C 294 319 302 293 304 262
 C 308 268 312 267 318 260
 C 344 247 365 229 380 202 L 398 188
 C 392 172 381 156 367 145
 C 359 122 344 103 325 87
 C 313 70 297 56 277 44
 C 259 34 238 28 219 27 Z`;
const size = 430;

// Sample the photograph once. The browser composites the reveal, so moving
// across the portrait never needs to read pixels or run another drawing loop.
function stipple(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const sample = document.createElement("canvas");
  sample.width = sample.height = size;
  const sourceContext = sample.getContext("2d");
  const ctx = canvas.getContext("2d");
  if (!sourceContext || !ctx) return;
  sourceContext.clip(new Path2D(outline));
  sourceContext.drawImage(image, -260, -690, 900, 1948);
  const pixels = sourceContext.getImageData(0, 0, size, size).data;
  let state = 793;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }

  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, size, size);
  for (let y = 23; y < 380; y += 2.35) {
    for (let x = 32; x < 402; x += 2.35) {
      const u = x + random() * 1.7,
        v = y + random() * 1.7;
      const i = (Math.floor(v) * size + Math.floor(u)) * 4;
      if (!pixels[i + 3]) continue;
      const value =
        (0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2]) /
        255;
      const scatter = (Math.max(0, u - 283) / 118) ** 3;
      const drift = random() * scatter;
      ctx.globalAlpha = (0.22 + value * 0.76) * (1 - drift * 0.55);
      ctx.fillStyle =
        random() < 0.21 ? "#ffb454" : value > 0.63 ? "#fff0cf" : "#e9aa59";
      ctx.beginPath();
      ctx.arc(
        u + drift * 55,
        v + drift * (random() - 0.5) * 90,
        0.23 + value * 0.83,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  return canvas;
}

// Keep just the finished texture. It can be copied into a new case-study
// frame before first paint without retaining the original DOM or photo.
let texture: HTMLCanvasElement | undefined;

function Snowy() {
  const id = useId();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const paint = (source: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(source, 0, 0);
      canvas.parentElement?.setAttribute("data-ready", "");
    };
    if (texture) return paint(texture);
    const image = new Image();
    image.onload = () => {
      const dots = document.createElement("canvas");
      dots.width = dots.height = 2 * size;
      texture = stipple(dots, image);
      if (texture) paint(texture);
    };
    image.src = source;
    return () => {
      image.onload = null;
    };
  }, []);
  return (
    <ViewTransition name="dog-snowy" share="case-anchor" default="none">
      <div
        className={s.portrait}
        role="img"
        aria-label="Snowy, a golden retriever puppy, with the right side of the photograph drawn in points of light"
        onPointerMove={(event) => {
          if (
            event.pointerType !== "mouse" ||
            matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            return;
          const el = event.currentTarget,
            box = el.getBoundingClientRect();
          const fraction = (event.clientX - box.left) / box.width;
          el.style.setProperty("--cut", 82 - 74 * fraction + "%");
        }}
        onPointerLeave={(event) =>
          event.currentTarget.style.removeProperty("--cut")
        }
      >
        <svg className={s.photo} viewBox="0 0 430 430" aria-hidden="true">
          <defs>
            <filter id={id + "-edge"} colorInterpolationFilters="sRGB">
              <feGaussianBlur stdDeviation="1.05" />
            </filter>
            <mask
              id={id}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="430"
              height="430"
            >
              <path d={outline} fill="white" filter={`url(#${id}-edge)`} />
            </mask>
          </defs>
          <image
            href={source}
            x="-260"
            y="-690"
            width="900"
            height="1948"
            mask={`url(#${id})`}
          />
        </svg>
        <canvas
          ref={ref}
          className={s.dust}
          width={size * 2}
          height={size * 2}
          aria-hidden="true"
        />
      </div>
    </ViewTransition>
  );
}

// These paths connect each estimate to its label. They do not represent
// a particular neural network topology, feature map or training run.
function Signals() {
  return (
    <svg
      className={s.signals}
      aria-hidden="true"
      viewBox="0 0 300 360"
      preserveAspectRatio="none"
    >
      {moods.map(([name], i) => {
        const end = 30 + 60 * i;
        const start = 180 + (i - 2.5) * 18;
        const d = `M0 ${start} C134 ${start} 128 ${end} 299 ${end}`;
        return (
          <g key={name} style={{ "--i": i } as CSSProperties}>
            <path d={d} pathLength={1} />
            <path d={d} pathLength={1} className={s.signal} />
            <circle cx="298" cy={end} r="2" />
          </g>
        );
      })}
    </svg>
  );
}

export function DogModel() {
  const { figure } = useIllustration("dog-ai");
  return (
    <figure
      ref={figure}
      className={s.model}
      aria-label="Sample mood estimates for a photo of Snowy"
    >
      <div className={s.diagram}>
        <Signals />
        <div className={s.subject}>
          <Snowy />
        </div>
        <dl
          className={s.scores}
          aria-label="Snowy’s six mood scores out of 100"
        >
          {moods.map(([label, score], i) => (
            <div
              key={label}
              className={s.reading}
              style={{ "--score": score + "%", "--i": i } as CSSProperties}
            >
              <dt>{label}</dt>
              <dd>{score}</dd>
            </div>
          ))}
        </dl>
      </div>
    </figure>
  );
}
