"use client";

import type { CSSProperties } from "react";
import { formatCount } from "@/lib/github-contributions";
import { storeReach } from "@/data/store-reach";
import { STAGGER } from "./aperture";
import styles from "./CommandCenter.module.css";

// Keep punctuation and units in place. Only the digits roll, each finishing
// on the exact character in the server's public display string.
export function MetricTiles({ contributions }: { contributions?: number }) {
  const metrics = [
    {
      display: storeReach.downloads,
      label: "Total downloads",
      scope: "MyFutureSelf",
    },
  ];
  if (contributions !== undefined) {
    metrics.push({
      display: formatCount(contributions),
      label: "GitHub contributions",
      scope: "Last 12 months",
    });
  }
  return (
    <div className={styles.metrics}>
      {metrics.map(({ display, label, scope }, index) => (
        <div
          className={styles.metric}
          key={label}
          style={{ "--delay": index * STAGGER + "ms" } as CSSProperties}
        >
          <span className={styles.scope}>{scope}</span>
          <span className={styles.value} data-metric={display}>
            <span className="sr-only">{display}</span>
            <span aria-hidden>
              {Array.from(display, (character, i) => {
                if (!/[0-9]/.test(character))
                  return (
                    <span className={styles.glyph} key={i}>
                      {character}
                    </span>
                  );
                return (
                  <span className={styles.slot} key={i}>
                    <span
                      className={styles.reel}
                      style={{
                        animationDelay: `calc(var(--delay) + ${i * 48}ms)`,
                      }}
                    >
                      {Array.from({ length: 7 }, (_, step) => (
                        <span key={step}>
                          {(Number(character) + step + 4) % 10}
                        </span>
                      ))}
                    </span>
                  </span>
                );
              })}
            </span>
          </span>
          <span className={styles.unit}>{label}</span>
        </div>
      ))}
    </div>
  );
}
