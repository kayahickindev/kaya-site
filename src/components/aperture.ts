// Each whole beat is a composed figure, with the cover at zero and KH at five.
export const METRICS_BEAT = 0.39;
export const GRAPH_BEAT = 2.47;
export const METRIC_DELAY = 530;
export const STAGGER = 90;
export const SWEEP_DELAY = 440;
export const SWEEP_DURATION = 1550;
export function ramp(start: number, end: number, beat: number) {
  const t = Math.min(1, Math.max(0, (beat - start) / (end - start)));
  return t * t * (3 - 2 * t);
}
