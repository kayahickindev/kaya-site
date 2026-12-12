import { useRef, type TouchEvent } from "react";

// Leave vertical gestures, pinch zoom and browser edge navigation alone.
export function useSwipe(step: (direction: 1 | -1) => void) {
  const origin = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart(event: TouchEvent) {
      const { clientX: x, clientY: y } = event.touches[0];
      origin.current =
        event.touches.length === 1 && x > 24 && x < innerWidth - 24 ? { x, y } : null;
    },
    onTouchCancel() {
      origin.current = null;
    },
    onTouchEnd(event: TouchEvent) {
      const from = origin.current;
      origin.current = null;
      if (!from) return;
      const { clientX, clientY } = event.changedTouches[0];
      const dx = clientX - from.x;
      if (Math.abs(dx) > Math.max(44, Math.abs(clientY - from.y) * 1.6)) step(dx < 0 ? 1 : -1);
    },
  };
}
