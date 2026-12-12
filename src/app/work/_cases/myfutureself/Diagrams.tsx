"use client";

import { useState } from "react";
import s from "./diagrams.module.css";

export function BuildDiagram() {
  const [platform, setPlatform] = useState(0);
  return (
    <figure
      className={s.figure}
      aria-label="Mobile apps, Firebase backend and WebRTC voice architecture"
    >
      <figcaption className={s.caption}>
        <span>Inside the build</span>
        <span>Architecture schematic</span>
      </figcaption>
      <svg
        className={s.drawing}
        viewBox="0 0 560 430"
        role="img"
        aria-label={`${platform ? "Android in React Native" : "iOS in SwiftUI"} connected to Firebase and AI voice via WebRTC`}
      >
        <g className={s.guides} fill="none">
          <path d="M35 108H525M35 302H525M280 35V392" strokeDasharray="2 8" />
          <circle cx="280" cy="221" r="136" />
          <circle cx="280" cy="221" r="154" strokeDasharray="1 11" />
        </g>
        <g className={s.wires} fill="none">
          <path d="M140 116V166Q140 190 164 190H246M420 116V166Q420 190 396 190H314M280 248V302M280 302H140V347M280 302H420V347" />
        </g>
        <g key={platform} className={s.trace} fill="none">
          <path
            pathLength="1"
            d={
              platform
                ? "M420 116V166Q420 190 396 190H280V302H420V347"
                : "M140 116V166Q140 190 164 190H280V302H420V347"
            }
          />
        </g>
        <g className={s.device} data-active={platform === 0}>
          <rect x="112" y="40" width="56" height="76" rx="12" />
          <path d="M131 49H149M134 106H146" />
          <text x="140" y="144">
            iOS
          </text>
          <text className={s.sub} x="140" y="163">
            SwiftUI
          </text>
        </g>
        <g className={s.device} data-active={platform === 1}>
          <rect x="392" y="40" width="56" height="76" rx="9" />
          <circle cx="420" cy="50" r="2" />
          <path d="M414 106H426" />
          <text x="420" y="144">
            Android
          </text>
          <text className={s.sub} x="420" y="163">
            React Native
          </text>
        </g>
        <circle className={s.hub} cx="280" cy="221" r="34" />
        <path className={s.mark} d="M266 231L270 208L279 219L286 202L295 231L280 239Z" />
        <text className={s.label} x="280" y="278">
          Firebase
        </text>
        <g className={s.endpoint}>
          <text x="140" y="370">
            Backend
          </text>
          <text className={s.sub} x="140" y="393">
            Shared app foundation
          </text>
          <text x="420" y="370">
            AI voice
          </text>
          <text className={s.sub} x="420" y="393">
            WebRTC
          </text>
        </g>
        <g key={`wave-${platform}`} className={s.wave} transform="translate(420 329)">
          {[7, 14, 23, 11, 28, 19, 9].map((h, i) => (
            <path
              key={i}
              style={{ animationDelay: `${i * 0.09}s` }}
              d={`M${(i - 3) * 7} ${-h / 2}v${h}`}
            />
          ))}
        </g>
        <circle className={s.port} cx="140" cy="338" r="5" />
      </svg>
      <svg
        className={s.compact}
        viewBox="0 0 560 200"
        role="img"
        aria-label={`${platform ? "Android" : "iOS"} to Firebase and AI voice via WebRTC`}
      >
        <g className={s.wires} fill="none">
          <path d="M110 60H200Q220 60 220 100H250M110 140H200Q220 140 220 100M310 100H430" />
        </g>
        <g key={platform} className={s.trace} fill="none">
          <path
            pathLength="1"
            d={`M110 ${platform ? 140 : 60}H200Q220 ${platform ? 140 : 60} 220 100H430`}
          />
        </g>
        <circle className={s.hub} cx="280" cy="100" r="31" />
        <path className={s.mark} d="M267 112L272 83L281 96L289 81L295 112L280 118Z" />
        <g className={s.endpoint}>
          <text x="65" y="58">
            iOS
          </text>
          <text className={s.sub} x="65" y="82">
            SwiftUI
          </text>
          <text x="65" y="140">
            Android
          </text>
          <text className={s.sub} x="65" y="164">
            React Native
          </text>
          <text x="280" y="160">
            Firebase
          </text>
          <text className={s.sub} x="280" y="185">
            Backend
          </text>
          <text x="475" y="96">
            AI voice
          </text>
          <text className={s.sub} x="475" y="121">
            WebRTC
          </text>
        </g>
      </svg>
      <div className={s.controls} role="group" aria-label="Trace a mobile platform">
        {["Trace iOS", "Trace Android"].map((label, i) => (
          <button
            type="button"
            key={label}
            aria-pressed={platform === i}
            onClick={() => setPlatform(i)}
          >
            {label}
            <span aria-hidden="true"> ↗</span>
          </button>
        ))}
      </div>
    </figure>
  );
}

const points = [
  [102, 101],
  [198, 66],
  [363, 72],
  [463, 140],
  [465, 276],
  [364, 352],
  [204, 365],
  [95, 299],
  [62, 201],
  [498, 211],
  [294, 40],
  [299, 390],
];
const matches = [3, 4, 5];
export function UniversityDiagram() {
  const [match, setMatch] = useState(0);
  const [x, y] = points[matches[match]];
  return (
    <figure className={s.figure} aria-label="Illustrative student and alumni introduction network">
      <figcaption className={s.caption}>
        <span>Student introductions</span>
        <span>Illustrative network</span>
      </figcaption>
      <svg
        className={s.drawing}
        viewBox="0 0 560 430"
        role="img"
        aria-label="A student is connected through a university network to an alumnus for an introduction"
      >
        <g className={s.guides} fill="none">
          <ellipse cx="280" cy="215" rx="222" ry="165" transform="rotate(-18 280 215)" />
          <ellipse
            cx="280"
            cy="215"
            rx="170"
            ry="126"
            transform="rotate(-18 280 215)"
            strokeDasharray="2 8"
          />
        </g>
        <g className={s.network} fill="none">
          {points.map(([a, b], i) => (
            <path
              key={i}
              d={`M${a} ${b} Q280 ${i % 2 ? 310 : 100} ${points[(i + 4) % points.length][0]} ${points[(i + 4) % points.length][1]}`}
            />
          ))}
        </g>
        <g className={s.nodes}>
          {points.map(([a, b], i) => (
            <g key={i}>
              <circle
                cx={a}
                cy={b}
                r={i === matches[match] ? 12 : 5}
                data-selected={i === matches[match]}
              />
              {i === matches[match] && <circle className={s.halo} cx={a} cy={b} r="23" />}
            </g>
          ))}
        </g>
        <g key={match} className={s.connection} fill="none">
          <path pathLength="1" d={`M156 222Q242 134 280 215Q355 285 ${x} ${y}`} />
          <circle className={s.resolution} cx={x} cy={y} r="31" />
        </g>
        <circle className={s.hub} cx="156" cy="222" r="23" />
        <circle className={s.port} cx="156" cy="222" r="5" />
        <circle className={s.hub} cx="280" cy="215" r="37" />
        <path className={s.mark} d="M263 215L276 228L299 201" />
        <text className={s.label} x="156" y="265">
          Student
        </text>
        <text className={s.label} x={x} y={y - 36}>
          Alumni
        </text>
        <text className={s.sub} x="280" y="280">
          Introduction
        </text>
      </svg>
      <svg
        className={s.compact}
        viewBox="0 0 560 200"
        role="img"
        aria-label="Illustrative student to alumni introduction"
      >
        <g className={s.network} fill="none">
          <ellipse cx="280" cy="90" rx="235" ry="69" />
          <path d="M65 90L220 25L450 90L330 160L65 90L340 20L475 90L170 155Z" />
        </g>
        <g className={s.nodes}>
          {[
            [220, 25],
            [340, 20],
            [330, 160],
            [170, 155],
          ].map(([a, b]) => (
            <circle key={a} cx={a} cy={b} r="5" />
          ))}
        </g>
        <g key={match} className={s.connection} fill="none">
          <path
            pathLength="1"
            d={`M90 90Q180 ${match % 2 ? 145 : 35} 280 90Q380 ${match % 2 ? 35 : 145} 470 90`}
          />
        </g>
        <circle className={s.hub} cx="90" cy="90" r="16" />
        <circle className={s.port} cx="90" cy="90" r="5" />
        <circle className={s.hub} cx="280" cy="90" r="28" />
        <path className={s.mark} d="M265 90L276 101L296 79" />
        <circle className={s.port} cx="470" cy="90" r="12" />
        <text x="90" y="137">
          Student
        </text>
        <text x="470" y="137">
          Alumni
        </text>
        <text className={s.sub} x="280" y="137">
          Introduction
        </text>
      </svg>
      <div className={s.controls}>
        <button type="button" onClick={() => setMatch((match + 1) % matches.length)}>
          Show another match <span aria-hidden="true">↗</span>
        </button>
      </div>
    </figure>
  );
}
