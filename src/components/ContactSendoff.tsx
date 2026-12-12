"use client";

import { useLayoutEffect, useRef } from "react";
import { ContactPlane } from "./ContactPlane";
import s from "./Contact.module.css";

type Point = { x: number; y: number; time: number };

/** A viewport-sized flight keeps the paper truly offscreen without adding scroll. */
export function ContactSendoff({ origin, onComplete }: { origin: DOMRect; onComplete: () => void }) {
  const paper = useRef<HTMLDivElement>(null);
  const trail = useRef<SVGGElement>(null);

  // The visitor can leave mid-flight. Cancel the frame in the same commit
  // that detaches the paper and trail, before the browser paints again.
  useLayoutEffect(() => {
    const plane = paper.current;
    const trace = trail.current;
    if (!plane || !trace) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, start = 0, finished = false;
    let points: Point[] = [];
    const { left, top, width, height } = origin;
    const duration = 3200;
    // Draw back, climb beyond the viewport, then glide home from the other side.
    // The invisible jump is deliberately excluded from the trail.
    const keys = [
      [0, 0, 0, 0, 1],
      [.12, -18, 10, 5, 1.025],
      [.43, innerWidth - left + width, -top - height, -22, .65],
      [.48, -left - width, innerHeight * .62 - top, 16, .65],
      [.72, -width * .32, height * .18, 7, .92],
      [1, 0, 0, 0, 1],
    ];
    function finish() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      onComplete();
    }
    const draw = (now: number) => {
      if (!start) start = now;
      const progress = Math.min((now - start) / duration, 1);
      if (progress >= 1) { finish(); return; }
      const end = keys.findIndex((key) => key[0] > progress);
      const a = keys[end - 1], b = keys[end];
      const raw = (progress - a[0]) / (b[0] - a[0]);
      const t = end === 2 ? raw * raw : 1 - (1 - raw) ** 3;
      const mix = (i: number) => a[i] + (b[i] - a[i]) * t;
      const x = mix(1), roll = mix(3), scale = mix(4);
      const arc = end === 2 ? height * .28 : end === 4 ? height * .2 : 0;
      const y = mix(2) - Math.sin(raw * Math.PI) * arc;
      const hidden = end === 3;
      plane.style.transform = `translate(${x}px, ${y}px) rotate(${roll}deg) scale(${scale})`;
      plane.style.opacity = hidden ? "0" : "1";
      // Follow the actual fold behind the nose, including the paper's rotation.
      const angle = roll * Math.PI / 180;
      const tx = (0.348 - .5) * width * scale, ty = (.54 - .5) * height * scale;
      if (hidden) points = [];
      else points.push({
        x: left + width / 2 + x + tx * Math.cos(angle) - ty * Math.sin(angle),
        y: top + height / 2 + y + tx * Math.sin(angle) + ty * Math.cos(angle),
        time: now,
      });
      points = points.filter((point) => now - point.time < 480);
      const d = points.map((point, i) => `${i ? "L" : "M"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
      for (const path of trace.children) path.setAttribute("d", d);
      trace.style.opacity = `${Math.min(progress * 14, 1, (1 - progress) * 8)}`;
      frame = requestAnimationFrame(draw);
    };
    function interrupt() {
      if (reduce.matches || document.hidden) finish();
    }
    // Resizing can move the landing point. Restore the real button immediately.
    window.addEventListener("resize", finish);
    document.addEventListener("visibilitychange", interrupt);
    reduce.addEventListener("change", interrupt);
    if (reduce.matches) finish();
    else frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", finish);
      document.removeEventListener("visibilitychange", interrupt);
      reduce.removeEventListener("change", interrupt);
    };
  }, [origin, onComplete]);

  return <div className={s.sendoff} aria-hidden="true">
    <svg className={s.flightTrail} width="100%" height="100%" fill="none">
      <g ref={trail} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path className={s.trailGlow} />
        <path className={s.trailInk} />
        <path className={s.trailDust} />
      </g>
    </svg>
    <div ref={paper} className={s.flyingPaper} style={{ left: origin.left, top: origin.top, width: origin.width, height: origin.height }}>
      <ContactPlane />
    </div>
  </div>;
}
