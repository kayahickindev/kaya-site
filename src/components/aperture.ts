// Progress is normalized over the transition through the aperture.
export const LANDING = 0.55;
export const STAGGER = 85;

export function ramp(start: number, end: number, position: number) {
  const t = Math.min(1, Math.max(0, (position - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function metricsUpdatedLabel(generatedAt: string): string {
  const date = new Date(generatedAt);
  if (!Number.isFinite(date.getTime())) return "";
  return `updated ${new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date)}`;
}
