"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  useLayoutEffect,
  useRef,
  ViewTransition,
  type PointerEvent,
} from "react";
import { myFutureSelfScreens as screens } from "@/data/assets";
import styles from "./appDemo.module.css";

function Device({ index, front }: { index: number; front: boolean }) {
  const screen = screens[index];
  return (
    <ViewTransition
      name={front ? "phone-myfutureself-" + screen.file : undefined}
      share="case-anchor"
      default="none"
    >
      <span className={styles.device}>
        <span className={styles.glass}>
          {(["dark", "light"] as const).map((mode) => (
            <Image
              key={mode}
              src={`/products/myfutureself/screens/${screen.file}${mode === "light" ? "-light" : ""}.webp`}
              alt={screen.description}
              width={1206}
              height={2622}
              data-appearance={mode}
              loading={front ? "eager" : "lazy"}
              onLoad={(event) => {
                event.currentTarget.dataset.decoded = "";
              }}
              sizes="(max-width: 959px) min(53vw, 30vh), min(360px, 33vh, 27vw)"
              fetchPriority={front ? "high" : "auto"}
              className={styles.rawImage}
              draggable={false}
            />
          ))}
        </span>
      </span>
    </ViewTransition>
  );
}

const total = screens.length;
const wrap = (index: number) => (index + total) % total;
type DemoProps = {
  screenIndex: number;
  onScreenChange: (index: number) => void;
};

export function AppDemo({ screenIndex: index, onScreenChange }: DemoProps) {
  const front = useRef<HTMLButtonElement>(null);
  const chapters = useRef<HTMLDivElement>(null);
  const follow = useRef<{ screen: number; group: "phone" | "chapter" } | null>(
    null,
  );
  const slide = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);

  function select(next: number) {
    // Check before React marks the outgoing phone inert, which can move
    // focus to the page body when skipping several screens at once.
    const active = document.activeElement;
    const group = front.current?.parentElement?.contains(active)
      ? "phone"
      : chapters.current?.contains(active)
        ? "chapter"
        : null;
    const screen = wrap(next);
    if (screen === index) return;
    follow.current = group ? { screen, group } : null;
    onScreenChange(screen);
  }

  useLayoutEffect(() => {
    // A route transition interrupted by a key can reconnect the old
    // layout first. Only move focus when the selected screen has mounted.
    const request = follow.current;
    if (request?.screen !== index) return;
    const target =
      request.group === "phone"
        ? front.current
        : chapters.current?.querySelector<HTMLButtonElement>("[aria-current]");
    target?.focus({ preventScroll: true });
    follow.current = null;
  }, [index]);

  function swipe(event: PointerEvent<HTMLButtonElement>) {
    const start = slide.current;
    slide.current = null;
    if (!start) return;
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y;
    if (Math.abs(dx) > Math.max(30, 1.2 * Math.abs(dy))) {
      dragged.current = true;
      select(index + (dx < 0 ? 1 : -1));
    }
  }

  return (
    <div
      className={styles.demo}
      role="region"
      aria-label="MyFutureSelf sample screens"
      data-product="myfutureself"
      data-carousel
      data-screen={screens[index].file}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        switch (event.key) {
          case "ArrowLeft":
            select(index - 1);
            break;
          case "ArrowRight":
            select(index + 1);
            break;
          case "Home":
            select(0);
            break;
          case "End":
            select(total - 1);
            break;
          default:
            return;
        }
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <div className={styles.stage}>
        {screens.map((item, i) => {
          const half = Math.floor(total / 2);
          const offset = wrap(i - index + half) - half;
          const current = offset === 0;
          const hidden = Math.abs(offset) > 1;
          const target = current ? wrap(index + 1) : i;
          return (
            <button
              key={item.file}
              type="button"
              ref={current ? front : undefined}
              className={styles.phone}
              data-offset={offset}
              aria-label={
                current
                  ? item.title + ". Show " + screens[target].title
                  : "Show " + item.title
              }
              inert={hidden || undefined}
              tabIndex={current ? 0 : -1}
              onClick={(event) => {
                if (event.detail === 0 || !dragged.current) select(target);
              }}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                dragged.current = false;
                slide.current = { x: event.clientX, y: event.clientY };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                const start = slide.current;
                if (
                  start &&
                  Math.hypot(event.clientX - start.x, event.clientY - start.y) >
                    8
                )
                  dragged.current = true;
              }}
              onPointerUp={swipe}
              onPointerCancel={() => {
                slide.current = null;
                dragged.current = true;
              }}
            >
              {!hidden && <Device index={i} front={current} />}
            </button>
          );
        })}
      </div>
      <div className={styles.transport}>
        <button
          type="button"
          className={styles.control}
          aria-label="Previous screen"
          onClick={() => select(index - 1)}
        >
          <ArrowLeft size={18} aria-hidden />
        </button>
        <div
          ref={chapters}
          className={styles.chapters}
          role="group"
          aria-label="Choose a screen"
        >
          {screens.map((item, i) => (
            <button
              type="button"
              key={item.file}
              aria-label={`${i + 1}. ${item.title}`}
              aria-current={index === i ? "step" : undefined}
              tabIndex={index === i ? 0 : -1}
              onClick={() => select(i)}
              title={item.title}
            >
              <span />
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.control}
          aria-label="Next screen"
          onClick={() => select(index + 1)}
        >
          <ArrowRight size={18} aria-hidden />
        </button>
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {screens[index].title}, screen {index + 1} of {total}.{" "}
        {screens[index].description}
      </span>
    </div>
  );
}

// The whole compact card is a link. Use the same devices without nesting
// carousel controls inside that link.
export function AppCover() {
  return (
    <div className={styles.demo}>
      <div className={styles.stage}>
        {[-1, 0, 1].map((offset) => (
          <span className={styles.phone} data-offset={offset} key={offset}>
            <Device index={wrap(offset)} front={offset === 0} />
          </span>
        ))}
      </div>
    </div>
  );
}
