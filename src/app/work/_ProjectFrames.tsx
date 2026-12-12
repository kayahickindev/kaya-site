"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from "react";
import { usePathname } from "next/navigation";

// Keep the same object under the shared transition when a visitor moves
// from Work into a case study or back. A fresh visit starts on the cover.
type Frames = Record<string, number>;
function useFrames() {
  return useState<Frames>({});
}
const FramesContext = createContext<ReturnType<typeof useFrames> | null>(null);

const ReturningContext = createContext<RefObject<boolean> | null>(null);

// Keep keyboard users at the project they just opened when the gallery
// remounts, including browser Back and the case study’s All work link.
export function useProjectReturn() {
  const returning = useContext(ReturningContext);
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!returning?.current) return;
    const frame = requestAnimationFrame(() => {
      returning.current = false;
      if (document.activeElement === document.body)
        link.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [returning]);
  return link;
}

export function ProjectFrames({ children }: { children: ReactNode }) {
  const frames = useFrames();
  const returning = useRef(false);
  const pathname = usePathname();
  useEffect(() => {
    if (pathname !== "/work") returning.current = pathname.startsWith("/work/");
  }, [pathname]);
  return (
    <ReturningContext.Provider value={returning}>
      <FramesContext.Provider value={frames}>{children}</FramesContext.Provider>
    </ReturningContext.Provider>
  );
}

export function useProjectFrame(slug: string, first = 0) {
  const store = useContext(FramesContext);
  if (!store) throw new Error("ProjectFrames is missing");
  const [frames, setFrames] = store;
  function select(update: SetStateAction<number>) {
    setFrames((current) => {
      const previous = current[slug] ?? first;
      const next = typeof update === "function" ? update(previous) : update;
      return next === previous ? current : { ...current, [slug]: next };
    });
  }
  return [frames[slug] ?? first, select] as const;
}
