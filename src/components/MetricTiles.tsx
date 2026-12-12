"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { MotionValue } from "framer-motion";
import { formatCount } from "@/lib/github-contributions";
import { LANDING, STAGGER } from "./aperture";
import styles from "./CommandCenter.module.css";

// Use the reported total even when the feed's visible days cover a partial week.
// If the panel closes mid-flight, always resolve to the published figure.
export function ContributionTotal({
  total,
  travel,
}: {
  total: number;
  travel: MotionValue<number>;
}) {
  const number = useRef<HTMLSpanElement>(null);
  const display = formatCount(total);
  useEffect(() => {
    const element = number.current;
    if (!element) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      const time = Math.min(1, Math.max(0, (now - start) / 1400));
      const amount = 1 - (1 - time) ** 3;
      element.textContent = formatCount(total * amount);
      if (amount < 1) frame = requestAnimationFrame(tick);
    };
    const update = () => {
      if (reduced.matches || travel.get() < LANDING) {
        if (start) {
          cancelAnimationFrame(frame);
          element.textContent = display;
          start = 0;
        }
      } else if (!start) {
        start = performance.now();
        tick(start);
      }
    };
    const off = travel.on("change", update);
    reduced.addEventListener("change", update);
    update();
    return () => {
      off();
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", update);
    };
  }, [display, total, travel]);
  return (
    <strong className={styles.counter} data-display={display}>
      <span className="sr-only">{display}</span>
      <span ref={number} aria-hidden>
        {display}
      </span>
    </strong>
  );
}

// Keep punctuation and units in place. Only the digits roll, each finishing
// on the exact character in the server's public display string.
export function MetricTiles({
  metrics,
}: {
  metrics: { display: string; label: string }[];
}) {
  return (
    <div className={styles.metrics}>
      {metrics.map(({ display, label }, index) => (
        <div
          className={styles.metric}
          key={label}
          style={{ "--delay": index * STAGGER + "ms" } as CSSProperties}
        >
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
