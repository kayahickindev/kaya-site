// Progress is normalized over the transition through the aperture.
export const LANDING = 0.55;
export const STAGGER = 85;

export function ramp(start: number, end: number, position: number) {
  const t = Math.min(1, Math.max(0, (position - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// One clock drives the orbit and panels without a React render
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
