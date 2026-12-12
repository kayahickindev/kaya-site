"use client";

import { useLayoutEffect, type RefObject } from "react";

type Marker = { x: number; y: number; width: number; viewport: number };

// A route remount should pick up the moving underline without retaining its DOM.
let lastMarker: Marker | null = null;

function measure(element: HTMLElement, nav: HTMLElement): Marker {
  const box = element.getBoundingClientRect();
  const parent = nav.getBoundingClientRect();
  return {
    x: box.left - parent.left,
    y: box.top - parent.top,
    width: box.width,
    viewport: window.innerWidth,
  };
}

function transform({ x, y, width }: Marker, base: number) {
  return `translate(${x}px, ${y}px) scaleX(${width / base})`;
}

export function useNavigationChoreography(
  navRef: RefObject<HTMLElement | null>,
  markerRef: RefObject<HTMLSpanElement | null>,
  pathname: string,
) {
  useLayoutEffect(() => {
    const nav = navRef.current;
    const marker = markerRef.current;
    if (!nav || !marker) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    const { signal } = controller;
    const current = nav.querySelector<HTMLAnchorElement>("a[aria-current]");
    let hovered: HTMLAnchorElement | null = null;
    let focused: HTMLAnchorElement | null = null;
    let animation: Animation | undefined;
    let target: Marker | null = null;

    function position(animate: boolean) {
      if (signal.aborted || !nav || !marker) return;
      const link = hovered ?? focused ?? current;
      if (!link) {
        animation?.cancel();
        if (target && animate && !preference.matches) {
          animation = marker.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 });
        }
        marker.style.opacity = "0";
        lastMarker = target = null;
        return;
      }
      const box = link.getBoundingClientRect();
      const next = measure(link, nav);
      next.y += box.height - 4;
      if (
        !next.width ||
        (target &&
          next.x === target.x &&
          next.y === target.y &&
          next.width === target.width &&
          next.viewport === target.viewport)
      )
        return;
      // A fast pass across two or three links can interrupt a move. The rendered
      // position gives us the true starting point, including the current stretch.
      const previous = target ? measure(marker, nav) : lastMarker;
      target = next;
      animation?.cancel();
      marker.style.width = `${next.width}px`;
      marker.style.transform = transform(next, next.width);
      marker.style.opacity = "1";
      nav.dataset.markerReady = "true";
      if (!animate || preference.matches) return;
      if (!previous || previous.viewport !== next.viewport || !previous.width) {
        animation = marker.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 175 });
        return;
      }
      const stretch = Math.min(22, Math.abs(next.x - previous.x) * 0.19);
      const midway = {
        x: (previous.x + next.x - stretch) / 2,
        y: (previous.y + next.y) / 2,
        width: (previous.width + next.width) / 2 + stretch,
        viewport: next.viewport,
      };
      animation = marker.animate(
        [
          { transform: transform(previous, next.width) },
          { transform: transform(midway, next.width), offset: 0.5 },
          { transform: transform(next, next.width) },
        ],
        { duration: 310, easing: "cubic-bezier(.22,.82,.27,1)" },
      );
    }

    position(true);
    const resize = new ResizeObserver(() => position(false));
    resize.observe(nav);
    nav.querySelectorAll("a").forEach((link) => {
      resize.observe(link);
      link.addEventListener(
        "pointerenter",
        (event) => {
          if (event.pointerType === "touch") return;
          hovered = link;
          position(true);
        },
        { signal },
      );
      link.addEventListener(
        "focus",
        () => {
          focused = link.matches(":focus-visible") ? link : null;
          if (focused) hovered = null;
          position(true);
        },
        { signal },
      );
      link.addEventListener(
        "blur",
        () => {
          focused = null;
          position(true);
        },
        { signal },
      );
    });
    nav.addEventListener(
      "pointerleave",
      () => {
        hovered = null;
        position(true);
      },
      { signal },
    );
    preference.addEventListener("change", () => animation?.cancel(), { signal });
    void document.fonts.ready.then(() => position(false));
    return () => {
      if (target && marker.isConnected) lastMarker = measure(marker, nav);
      controller.abort();
      resize.disconnect();
      animation?.cancel();
    };
  }, [navRef, markerRef, pathname]);
}
