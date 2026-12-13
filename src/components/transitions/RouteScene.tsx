"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";

// Only capture the page content. A live header can accept another click
// while the outgoing scene is still on screen.
const direction = {
  orbit: "scene-orbit",
  previous: "scene-previous",
  next: "scene-next",
  inspect: "scene-inspect",
  overview: "scene-overview",
  default: "scene-next",
};

export function RouteScene({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <ViewTransition key={path} name="route" share={direction} default="none">
      {children}
    </ViewTransition>
  );
}
