"use client";

import styles from "./CommandCenter.module.css";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  formatCount,
  type ContributionCalendar,
  type ContributionDay,
} from "@/lib/github-contributions";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const DAY_MS = 86_400_000;

function formatDay(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

// Shade by quartile of the active days, the way GitHub's calendar used to.
// Fixed cut-offs would paint nearly every day at full strength at this volume,
// and GitHub's current levels are set by a handful of outlier days.
function quartileThresholds(days: ContributionDay[]) {
  const active = days
    .map((day) => day.count)
    .filter((count) => count > 0)
    .sort((a, b) => a - b);
  if (active.length === 0) return [0, 0, 0];
  const at = (q: number) =>
    active[Math.min(active.length - 1, Math.floor(q * active.length))];
  return [at(0.25), at(0.5), at(0.75)];
}

function levelFromCount(count: number, thresholds: number[]) {
  if (count === 0) return 0;
  if (count <= thresholds[0]) return 1;
  if (count <= thresholds[1]) return 2;
  if (count <= thresholds[2]) return 3;
  return 4;
}

type Cell = {
  x: number;
  y: number;
  level: number;
  count: number;
  date: string;
};

// Lays the calendar out the way GitHub does: one column per week, Sunday on
// the top row, the most recent day in the last column. Only real days are
// drawn; a slot with no day behind it stays empty.
export function layoutCells(days: ContributionDay[], weeks: number): Cell[] {
  if (days.length === 0) return [];
  const utc = (date: string) => Date.parse(`${date}T00:00:00Z`);
  const thresholds = quartileThresholds(days);
  const last = utc(days[days.length - 1].date);
  const lastWeekday = new Date(last).getUTCDay();
  const cells: Cell[] = [];

  for (const day of days) {
    const offset = Math.round((last - utc(day.date)) / DAY_MS);
    const slot = 6 - lastWeekday + offset;
    const weeksBack = Math.floor(slot / 7);
    if (weeksBack >= weeks) continue;
    cells.push({
      x: weeks - 1 - weeksBack,
      y: 6 - (slot % 7),
      level: levelFromCount(day.count, thresholds),
      count: day.count,
      date: day.date,
    });
  }
  return cells;
}

export function cellTitle(cell: Cell) {
  return cell.count === 0
    ? `No contributions on ${formatDay(cell.date)}`
    : `${formatCount(cell.count)} contribution${cell.count === 1 ? "" : "s"} on ${formatDay(cell.date)}`;
}

const cellFills = [0, 1, 2, 3, 4].map((level) => `var(--gh-${level})`);

const CELL = 10;
const PITCH = 14;

export function dayForKey(key: string, current: number, last: number) {
  switch (key) {
    case "ArrowRight":
      return Math.min(last, current + 1);
    case "ArrowLeft":
      return Math.max(0, current - 1);
    case "ArrowUp":
      return Math.min(last, current + 7);
    case "ArrowDown":
      return Math.max(0, current - 7);
    case "Home":
      return 0;
    case "End":
      return last;
  }
}

// Only mount these cells when the WebGL chart is unavailable. The fallback
// keeps the same keys, real dates and day-by-day readings as the skyline.
export function ContributionGraph({
  calendar,
}: {
  calendar: ContributionCalendar;
}) {
  const graph = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const active = useRef<SVGRectElement | null>(null);
  const cells = useMemo(() => layoutCells(calendar.days, 53), [calendar.days]);

  // Both renderers use the same day order. Pass the reading back only if
  // the visitor stayed on the chart while the GPU was unavailable.
  useLayoutEffect(() => {
    const surface = graph.current;
    const terrain = surface?.closest<HTMLElement>("[data-terrain]");
    if (!surface || !terrain) return;
    const day = Number(terrain.dataset.focusDay);
    delete terrain.dataset.focusDay;
    if (
      cells[day - 1] &&
      (document.activeElement === document.body ||
        document.activeElement === terrain)
    ) {
      surface.setAttribute("aria-valuenow", String(day));
      surface.setAttribute("aria-valuetext", cellTitle(cells[day - 1]));
      surface.focus({ preventScroll: true });
    }
    return () => {
      if (
        document.activeElement !== surface ||
        terrain.getAttribute("role") !== "slider"
      )
        return;
      terrain.setAttribute(
        "aria-valuenow",
        surface.getAttribute("aria-valuenow")!,
      );
      terrain.setAttribute(
        "aria-valuetext",
        surface.getAttribute("aria-valuetext")!,
      );
      terrain.focus({ preventScroll: true });
    };
  }, [cells]);

  if (!cells.length) return null;
  const last = cells.length - 1;

  function highlight(cell: SVGRectElement | null) {
    const tooltip = tip.current;
    const surface = graph.current;
    if (!tooltip || !surface) return;
    active.current?.removeAttribute("data-reading");
    active.current = cell;
    tooltip.hidden = !cell;
    if (!cell) return;
    cell.setAttribute("data-reading", "");
    const index = Number(cell.dataset.day);
    const text = cellTitle(cells[index]);
    const rect = cell.getBoundingClientRect();
    const bounds = surface.getBoundingClientRect();
    surface.setAttribute("aria-valuenow", String(index + 1));
    surface.setAttribute("aria-valuetext", text);
    tooltip.textContent = text;
    tooltip.style.setProperty(
      "--x",
      rect.left + rect.width / 2 - bounds.left + "px",
    );
    tooltip.style.top = rect.top - bounds.top + "px";
  }

  function show(index: number) {
    highlight(
      graph.current?.querySelector<SVGRectElement>(`[data-day="${index}"]`) ??
        null,
    );
  }

  return (
    <span
      ref={graph}
      className={styles.calendar}
      role="slider"
      tabIndex={0}
      aria-label="My GitHub activity by day"
      aria-describedby="activity-hint"
      aria-valuemin={1}
      aria-valuemax={cells.length}
      aria-valuenow={cells.length}
      aria-valuetext={cellTitle(cells[last])}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible"))
          show(Number(e.currentTarget.ariaValueNow) - 1);
      }}
      onBlur={() => highlight(null)}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") highlight(null);
      }}
      onPointerOver={(e) => {
        if (e.target instanceof SVGRectElement) highlight(e.target);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") return highlight(null);
        if (e.metaKey || e.altKey || e.ctrlKey) return;
        const next = dayForKey(
          e.key,
          Number(e.currentTarget.ariaValueNow) - 1,
          last,
        );
        if (next === undefined) return;
        e.preventDefault();
        show(next);
      }}
    >
      {[
        [0, 26],
        [26, 53],
      ].map(([start, end]) => (
        <svg
          key={start}
          data-weeks={end - start}
          aria-hidden="true"
          viewBox={`0 0 ${(end - start) * PITCH - 4} ${7 * PITCH - 4}`}
          className="block h-auto w-full"
        >
          {cells.map(
            (cell, index) =>
              cell.x >= start &&
              cell.x < end && (
                <rect
                  key={cell.date}
                  data-day={index}
                  x={(cell.x - start) * PITCH}
                  y={cell.y * PITCH}
                  width={CELL}
                  height={CELL}
                  rx={5}
                  fill={cellFills[cell.level]}
                />
              ),
          )}
        </svg>
      ))}
      <span ref={tip} hidden className={styles.tooltip} aria-hidden="true" />
    </span>
  );
}
