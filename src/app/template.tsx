"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";

// Key the capture to the full path, including nested case studies.
// Animate old and new snapshots separately at their own sizes
// so the two-screen home never scales into a single-screen interior.
const direction = {
  orbit: "scene-orbit",
  previous: "scene-previous",
  next: "scene-next",
  inspect: "scene-inspect",
  overview: "scene-overview",
  default: "scene-next",
};

export default function Template({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <ViewTransition key={path} enter={direction} exit={direction} default="none">
      <div className="route-stage">{children}</div>
    </ViewTransition>
  );
}
