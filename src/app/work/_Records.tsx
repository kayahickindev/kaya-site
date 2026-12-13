"use client";

import { ViewTransition, type CSSProperties } from "react";
import { useProjectFrame } from "./_ProjectFrames";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useSwipe } from "@/components/useSwipe";
import s from "./records.module.css";

import { sites, variants } from "./_recordsData";

export function Portfolio({ viral }: { viral: boolean }) {
  const [active, set] = useProjectFrame(viral ? "viral-loop" : "leadboost-pro");
  const list = viral ? variants : sites;
  function step(by: number) {
    set((i) => (i + by + list.length) % list.length);
  }
  const swipe = useSwipe(step);
  const label = viral ? variants[active][1] : sites[active].name;
  return (
    <figure
      className={s.portfolio}
      aria-label={viral ? "Viral Loop sample creator hooks" : "LeadBoost client websites"}
      {...swipe}
      onKeyDown={(event) => {
        if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
          event.preventDefault();
          step(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      {viral ? (
        <div className={s.reel}>
          {variants.map(([key, creator, hook], i) => {
            const side = ((i - active + 4) % 3) - 1;
            return (
              <button
                key={key}
                className={s.frame}
                data-side={side}
                onClick={() => step(side || 1)}
                aria-label={side === 0 ? hook + " · Next sample hook" : "Preview " + creator}
              >
                <ViewTransition name={side === 0 ? `clip-${key}` : undefined} share="case-clip" default="none">
                  <Image
                    src={"/products/viral-loop/" + key + ".webp"}
                    fill
                    sizes="(max-width: 700px) 45vw, 320px"
                    alt=""
                    draggable={false}
                    loading="eager"
                  />
                </ViewTransition>
                {side === 0 && (
                  <ViewTransition name="clip-script" share="case-script" default="none">
                    <span className={s.subtitle}>
                      {hook.split(" ").map((word, j) => (
                        <span key={j} style={{ animationDelay: j * 40 + 220 + "ms" }}>
                          {word}{" "}
                        </span>
                      ))}
                    </span>
                  </ViewTransition>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className={s.showroom}>
          {sites.map(({ id, name, domain, color }, i) => {
            const depth = (i - active + sites.length) % sites.length;
            if (depth > 2) return null;
            return (
              <div
                className={s.browser}
                key={id}
                data-depth={depth}
                style={{ "--tint": color } as CSSProperties}
              >
                <div className={s.chrome}>
                  <span aria-hidden>● ● ●</span>
                  {domain}
                  <ArrowUpRight size={15} aria-hidden />
                </div>
                <ViewTransition name={depth === 0 ? `client-${id}` : undefined} share="case-anchor" default="none">
                  <Image
                    src={"/products/leadboost-pro/" + id + ".webp"}
                    width={1460}
                    height={913}
                    sizes="(max-width: 700px) 90vw, 650px"
                    alt=""
                    unoptimized
                    loading="eager"
                    draggable={false}
                  />
                </ViewTransition>
                {depth === 0 ? (
                  <a
                    aria-label={"Visit " + name}
                    href={"https://" + domain}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                ) : (
                  <button aria-label={"Preview " + name} onClick={() => step(depth)} />
                )}
              </div>
            );
          })}
        </div>
      )}
      <figcaption className={s.switcher}>
        <button onClick={() => step(-1)} aria-label={viral ? "Previous creator" : "Previous site"}>
          <ArrowLeft size={18} />
        </button>
        <span aria-live="polite">{viral ? "Sample hook · " + label : label}</span>
        <button onClick={() => step(1)} aria-label={viral ? "Next creator" : "Next site"}>
          <ArrowRight size={18} />
        </button>
      </figcaption>
    </figure>
  );
}
