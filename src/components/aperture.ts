// The stage is 568svh tall including its sticky viewport. Each stop is 78svh.
export const LAST_BEAT = 6;
export const METRICS_BEAT = 0.47;
export const GRAPH_BEAT = 2.28;
export const GRID_BEAT = 3.64;
export const STAGGER = 170;
export const SWEEP_DELAY = 0;
export const SWEEP_DURATION = 470;

export function ramp(start: number, end: number, beat: number) {
  const t = Math.min(1, Math.max(0, (beat - start) / (end - start)));
  return t * t * (3 - 2 * t);
}
