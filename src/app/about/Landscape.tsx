"use client";
import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { drawRiver, height, width } from "./river";
import s from "./about.module.css";

function makeScene(night: boolean) {
  const surface = document.createElement("canvas");
  surface.width = width;
  surface.height = height;
  const color = drawRiver(surface.getContext("2d")!, night);
  return { surface, color };
}

// The river and the sky are on the same pixel grid as the still artwork.
// Keep the landing animation short. Hover or switching the light replays it.
export function Landscape() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [night, setNight] = useState(false);
  const animate = useRef<(to: boolean) => void>(() => {});
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const scenes = [makeScene(false), makeScene(true)];
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      from = 0,
      goal = 0,
      mix = 0,
      last = -100,
      start = 0;
    function draw(now: number) {
      const elapsed = now - start;
      if (media.matches || elapsed - last >= 60) {
        last = elapsed;
        const t = media.matches ? 1 : Math.min(1, elapsed / 900);
        mix = from + (goal - from) * t * t * (3 - 2 * t);
        ctx!.drawImage(scenes[0].surface, 0, 0);
        if (mix > 0) {
          ctx!.globalAlpha = mix;
          ctx!.drawImage(scenes[1].surface, 0, 0);
          ctx!.globalAlpha = 1;
        }
        const phase = media.matches ? 0 : Math.min(elapsed / 4800, 1);
        const a = phase * Math.PI * 2;
        ctx!.fillStyle = scenes[0].color.ink;
        ctx!.globalAlpha = 1 - mix;
        for (let j = 0; j < 6; j++) {
          const x = Math.round(47 + j * 10 + phase * 84),
            y = Math.round(
              73 - 23 * phase + Math.abs(j - 2) * 5 + Math.sin(a + j) * 2,
            );
          const rise = Math.round(Math.sin(a * 4 + j) * 1.5);
          ctx!.fillRect(x - 1, y, 3, 1);
          for (const side of [-1, 1]) {
            ctx!.fillRect(x + side * 2, y + Math.sign(rise), 1, 1);
            ctx!.fillRect(x + side * 3, y + rise, 1, 1);
          }
        }
        for (let i = 1; i <= 29; i++) {
          const x = 16 + ((i * 271) % 390),
            y = 7 + ((i * 47) % 86);
          ctx!.fillStyle = scenes[1].color.sun;
          ctx!.globalAlpha = mix * (0.5 + 0.5 * Math.cos(a * 3 + i));
          ctx!.fillRect(x - 1, y, 3, 1);
          ctx!.fillRect(x, y - 1, 1, 3);
          ctx!.globalAlpha = 0.22 + 0.21 * Math.sin(i + a * 3);
          ctx!.fillStyle = scenes[mix > 0.5 ? 1 : 0].color.flare;
          ctx!.fillRect(
            253 + ((i * 43) % 157) + Math.round(Math.cos(a + i) * 4),
            178 + ((i * 17) % 22) + Math.round(i / 2),
            1 + (i % 5),
            1,
          );
        }
        ctx!.globalAlpha = 1;
      }
      if (!media.matches && elapsed < 4800) frame = requestAnimationFrame(draw);
    }
    function play(to: boolean) {
      cancelAnimationFrame(frame);
      start = performance.now();
      last = -100;
      from = mix;
      goal = Number(to);
      draw(start);
    }
    animate.current = play;
    const sync = () => play(!!goal);
    media.addEventListener("change", sync);
    play(false);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", sync);
    };
  }, []);
  return (
    <button
      type="button"
      className="city"
      data-digital={night}
      aria-label={
        night ? "Sunset over Cincinnati" : "Nightfall over Cincinnati"
      }
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") animate.current(night);
      }}
      onClick={() => {
        animate.current(!night);
        setNight(!night);
      }}
    >
      <canvas ref={canvas} width={width} height={height} aria-hidden="true" />
      <span className={s.artCaption + " skyswitch"}>
        {night ? <Sun size={15} aria-hidden /> : <Moon size={14} aria-hidden />}
        {night ? "Sunset" : "Nightfall"}
      </span>
    </button>
  );
}
