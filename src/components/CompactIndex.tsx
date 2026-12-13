"use client";

import { type ReactNode, useCallback, useSyncExternalStore } from "react";

// Keep one active set of controls through rotations and browser zoom.
export function CompactIndex({
  compact,
  children,
  when = "(max-height: 460px) and (max-width: 910px)",
}: {
  compact: ReactNode;
  children: ReactNode;
  when?: string;
}) {
  const listen = useCallback(
    (render: () => void) => {
      const query = matchMedia(when);
      query.addEventListener("change", render);
      return () => query.removeEventListener("change", render);
    },
    [when],
  );
  const collapsed = useSyncExternalStore(
    listen,
    () => matchMedia(when).matches,
    () => false,
  );
  return collapsed ? compact : children;
}
