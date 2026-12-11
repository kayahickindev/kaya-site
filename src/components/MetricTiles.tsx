"use client";

import { motion, type Variants } from "framer-motion";
import { useCountUp } from "@/lib/hooks";

type Metric = {
  value: number;
  prefix?: string;
  suffix?: string;
  format?: boolean;
  decimals?: number;
  display?: string;
  label: string;
};

const ease = [0.21, 0.47, 0.32, 0.98] as [number, number, number, number];

const tileVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease, delay: 0.35 + i * 0.06 },
  }),
};

type TileAccent = "neutral" | "amber" | "emerald" | "cyan" | "violet";

const valueColorByAccent: Record<TileAccent, string> = {
  neutral: "text-neutral-950 dark:text-white",
  amber: "text-amber-800 dark:text-amber-200",
  emerald: "text-emerald-700 dark:text-emerald-200",
  cyan: "text-cyan-700 dark:text-cyan-200",
  violet: "text-violet-700 dark:text-violet-200",
};

function MetricTile({
  metric,
  index,
  accent,
}: {
  metric: Metric;
  index: number;
  accent: TileAccent;
}) {
  const { count, ref } = useCountUp(metric.value, 1600, metric.format ?? false, metric.decimals ?? 0);
  const display = metric.display ?? `${metric.prefix ?? ""}${count}${metric.suffix ?? ""}`;

  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="show"
      variants={tileVariants}
      className="min-w-0"
    >
      <span
        ref={ref}
        className={`block text-2xl font-semibold tabular-nums tracking-tight ${valueColorByAccent[accent]}`}
      >
        {display}
      </span>
      <div className="mt-1 whitespace-nowrap text-[10px] uppercase tracking-[0.1em] text-neutral-500 dark:text-neutral-400">
        {metric.label}
      </div>
    </motion.div>
  );
}

export function MetricTiles({
  metrics,
  accent = "neutral",
}: {
  metrics: Metric[];
  accent?: TileAccent;
}) {
  // useCountUp lands on the final figure at once for reduced motion. Branching
  // here instead would render different text on the server and the client.
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
      {metrics.map((metric, index) => (
        <MetricTile
          key={metric.label}
          metric={metric}
          index={index}
          accent={accent}
        />
      ))}
    </div>
  );
}
