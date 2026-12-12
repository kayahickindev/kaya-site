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

// One clock drives the counter, orbit and panels without a React render
// for every frame. Subscribers always read the same normalized position.
export function createTravel() {
  let position = 0;
  const listeners = new Set<(value: number) => void>();
  return {
    get: () => position,
    set(value: number) {
      if (position === value) return;
      position = value;
      for (const notify of listeners) notify(value);
    },
    subscribe(notify: (value: number) => void) {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
  };
}

export type Travel = ReturnType<typeof createTravel>;
