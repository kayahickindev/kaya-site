"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";
import { METRICS_BEAT, METRIC_DELAY, STAGGER } from "./aperture";
import styles from "./CommandCenter.module.css";

type Metric = {
  display: string;
  value: number;
  prefix?: string;
  suffix?: string;
  format?: boolean;
  decimals?: number;
};

export function Counter({
  metric,
  travel,
  beat,
  delay,
  duration,
}: {
  metric: Metric;
  travel: MotionValue<number>;
  beat: number;
  delay: number;
  duration: number;
}) {
  const number = useRef<HTMLSpanElement>(null);
  const {
    display,
    value,
    format,
    decimals = 0,
    prefix = "",
    suffix = "",
  } = metric;
  useEffect(() => {
    const element = number.current;
    if (!element) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const formatter = new Intl.NumberFormat("en-US", {
      useGrouping: !!format,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    let frame = 0;
    let played = false;
    const update = () => {
      if (reduced.matches || travel.get() < beat) {
        if (played) cancelAnimationFrame(frame);
        if (played) element.textContent = display;
        played = false;
        return;
      }
      if (played) return;
      played = true;
      const start = performance.now() + delay;
      const tick = (now: number) => {
        const t = Math.max(0, (now - start) / duration);
        if (t >= 1) {
          element.textContent = display;
          return;
        }
        // A brisk pickup and a long, monotone landing on the published value.
        const fraction = 1 - (1 - t) ** 4 * (1 + 3 * t);
        element.textContent =
          prefix + formatter.format(value * fraction) + suffix;
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const unsubscribe = travel.on("change", update);
    reduced.addEventListener("change", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      reduced.removeEventListener("change", update);
    };
  }, [
    travel,
    beat,
    delay,
    duration,
    display,
    value,
    format,
    decimals,
    prefix,
    suffix,
  ]);

  return (
    <span className={styles.counter} data-display={display}>
      <span className="sr-only">{display}</span>
      <span ref={number} aria-hidden>
        {display}
      </span>
    </span>
  );
}

export function MetricTiles({
  metrics,
  travel,
}: {
  metrics: (Metric & { label: string })[];
  travel: MotionValue<number>;
}) {
  return (
    <div className={styles.metrics}>
      {metrics.map((metric, index) => (
        <div className={styles.metric} key={metric.label}>
          <span
            className={styles.value}
            data-metric=""
            style={{ animationDelay: METRIC_DELAY + index * STAGGER + "ms" }}
          >
            <Counter
              metric={metric}
              travel={travel}
              beat={METRICS_BEAT}
              delay={METRIC_DELAY + index * STAGGER}
              duration={1100}
            />
          </span>
          <span className={styles.unit}>{metric.label}</span>
        </div>
      ))}
    </div>
  );
}
