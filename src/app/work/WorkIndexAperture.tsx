"use client";

import { useId } from "react";
import s from "./index.module.css";

// A single path of ticks and a radial bevel keep the rim crisp at any size
// without hydrating hundreds of individual facets on every project change.
const flutes = Array.from({ length: 180 }, (_, i) => {
  const a = (i * Math.PI) / 90;
  const point = (radius: number, angle: number) =>
    `${(400 + Math.cos(angle) * radius).toFixed(1)},${(400 + Math.sin(angle) * radius).toFixed(1)}`;
  return `M${point(324, a)}L${point(i % 9 ? 267 : 245, a + 0.045)}`;
}).join("");

export function WorkIndexAperture() {
  const id = useId().replace(/:/g, "");
  const edge = `url(#${id}-edge)`;
  return (
    <div className={s.aperture} aria-hidden="true">
      <svg viewBox="0 0 800 800" fill="none" className={s.metal}>
        <defs>
          <linearGradient id={`${id}-edge`} x2="1" y2=".6">
            <stop stopColor="var(--ink)" />
            <stop offset=".16" stopColor="var(--accent)" />
            <stop offset=".36" stopColor="var(--paper)" />
            <stop offset=".62" stopColor="var(--accent)" />
            <stop offset=".76" stopColor="var(--ink)" />
            <stop offset="1" stopColor="var(--accent)" />
          </linearGradient>
          <radialGradient
            id={`${id}-glass`}
            gradientUnits="userSpaceOnUse"
            cx="400"
            cy="400"
            r="327"
          >
            <stop offset=".74" stopColor="var(--accent)" stopOpacity=".6" />
            <stop offset=".78" stopColor="var(--paper)" stopOpacity=".4" />
            <stop offset=".86" stopColor="var(--accent)" stopOpacity=".1" />
            <stop offset=".95" stopColor="var(--accent)" stopOpacity=".38" />
            <stop offset=".99" stopColor="var(--ink)" stopOpacity=".1" />
            <stop offset="1" stopColor="var(--ink)" stopOpacity=".5" />
          </radialGradient>
        </defs>
        <circle cx="400" cy="406" r="328" stroke={edge} strokeOpacity=".55" />
        <circle
          cx="400"
          cy="400"
          r="285"
          stroke={`url(#${id}-glass)`}
          strokeWidth="84"
        />
        <circle cx="400" cy="400" r="327" stroke={edge} strokeWidth="2" />
        <circle cx="400" cy="400" r="245" stroke={edge} strokeWidth="4" />
        <g>
          <path
            d={flutes}
            stroke={edge}
            strokeOpacity=".72"
            strokeWidth="1.4"
          />
          <circle
            cx="400"
            cy="400"
            r="311"
            stroke="var(--accent)"
            strokeDasharray="100 1900"
            strokeWidth="5"
          />
          {[0, 1, 2, 3, 4].map((index) => (
            <rect
              key={index}
              transform={`rotate(${index * 72} 400 400)`}
              x="398"
              y="48"
              width="4"
              height="12"
              rx="1"
              fill="var(--accent)"
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
