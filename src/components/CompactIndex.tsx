"use client";

import { type ReactNode, useSyncExternalStore } from "react";

const short = "(max-height: 460px) and (max-width: 910px)";

function listen(render: () => void) {
  const query = matchMedia(short);
  query.addEventListener("change", render);
  return () => query.removeEventListener("change", render);
}

// Keep one active set of controls through rotations and browser zoom.
export function CompactIndex({ compact, children }: { compact: ReactNode; children: ReactNode }) {
  const collapsed = useSyncExternalStore(
    listen,
    () => matchMedia(short).matches,
    () => false,
  );
  return collapsed ? compact : children;
}
