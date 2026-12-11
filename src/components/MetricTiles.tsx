"use client";

import { useCountUp } from "@/lib/hooks";
import styles from "./CommandCenter.module.css";

type Metric = {
  display: string;
  value: number;
  prefix?: string;
  suffix?: string;
  format?: boolean;
  decimals?: number;
  label: string;
};

function MetricTile({ metric }: { metric: Metric }) {
  const { count, ref } = useCountUp(
    metric.value,
    1050,
    metric.format ?? false,
    metric.decimals ?? 0,
  );

  return (
    <div className={styles.metric}>
      <span ref={ref} className={styles.value} data-display={metric.display}>
        <span>{`${metric.prefix ?? ""}${count}${metric.suffix ?? ""}`}</span>
      </span>
      <span className={styles.unit}>{metric.label}</span>
    </div>
  );
}

export function MetricTiles({ metrics }: { metrics: Metric[] }) {
  return (
    <div className={styles.metrics}>
      {metrics.map((metric) => (
        <MetricTile key={metric.label} metric={metric} />
      ))}
    </div>
  );
}
