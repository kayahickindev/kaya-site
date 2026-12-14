"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, ViewTransition } from "react";
import { ArrowRight, ArrowLeft, ArrowUpRight, LayoutGrid, Plus, X } from "lucide-react";
import { useSwipe } from "@/components/useSwipe";
import { StudyHeader, StudyTitle } from "./StudyHeader";
import type { StudyProps } from "../_projectDetails";
import { sites } from "../_recordsData";

const wallOrder = [3, 0, 1, 2, 4];

function Website({ index, thumbnail = false }: { index: number; thumbnail?: boolean }) {
  const { id, name } = sites[index];
  return (
    <Image
      src={"/products/leadboost-pro/" + id + ".webp"}
      width={1460}
      height={913}
      loading="eager"
      unoptimized
      draggable={false}
      alt={thumbnail ? "" : name + " homepage"}
    />
  );
}

export default function LeadBoostPro({ detail, showcase }: StudyProps) {
  const [selected, setSelected] = useState(-1);
  const site = sites[selected];
  const dialog = useRef<HTMLDialogElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const swipe = useSwipe((by) => {
    if (site) setSelected((selected + by + sites.length) % sites.length);
  });

  function select(index: number, fromArt = false) {
    setSelected(index);
    if (fromArt || matchMedia("(max-width: 720px)").matches) {
      requestAnimationFrame(() => {
        const target = art.current;
        target?.querySelector("button")?.focus({ preventScroll: true });
        if (!showcase) target?.scrollIntoView({ block: "nearest" });
      });
    }
  }

  return (
    <article id="project-stage" className="wrap mini-case leads">
      {!showcase && <StudyHeader detail={detail} />}
      <section className="casegrid lb">
        <div className="cstory">
          {showcase && <span className="kicker">Co-founder · 2023 to 2024</span>}
          <StudyTitle detail={detail} showcase={showcase} />
          <p>
            {showcase
              ? "I paid for college by building websites for local businesses from my dorm room."
              : "I co-founded LeadBoost Pro as a freshman at Miami University. We were profitable in our first month. The 20+ websites I built for local businesses paid for college."}
          </p>
          {showcase ? (
            <>
              <div className="twostat">
                <p>
                  <b>20+</b> Websites built
                </p>
                <p>
                  <b>Month 1</b> Profitable
                </p>
              </div>
              <Link href="/work/leadboost-pro" className="btn">
                Explore the sites <ArrowRight aria-hidden />
              </Link>
            </>
          ) : (
            <div className="clients" role="group" aria-label="Choose a website">
              <button aria-pressed={!site} onClick={() => select(-1)}>
                <small className="gridico">
                  <LayoutGrid aria-hidden />
                </small>
                All five sites {!site && <ArrowRight aria-hidden />}
              </button>
              {sites.map(({ name }, i) => (
                <button aria-pressed={selected === i} key={name} onClick={() => select(i)}>
                  <small>0{i + 1}</small>
                  {name}
                  {selected === i && <ArrowRight aria-hidden />}
                </button>
              ))}
            </div>
          )}
        </div>
        <div
          ref={art}
          id="lb-art"
          className="lb-art"
          {...swipe}
          onKeyDown={(e) => {
            if (!site || dialog.current?.open || e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.key === "Escape") select(-1, true);
            else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              setSelected(
                (selected + (e.key === "ArrowLeft" ? -1 : 1) + sites.length) % sites.length,
              );
            }
          }}
        >
          <span className="sr-only" aria-live="polite">
            {site?.name ?? "All five sites"}
          </span>
          {site ? (
            <figure className="website">
              <div className="client-bar">
                <button onClick={() => select(-1, true)} aria-label="Show all five sites">
                  <ArrowLeft />
                </button>
                <a href={"https://" + site.domain} target="_blank" rel="noopener noreferrer">
                  {site.domain}
                </a>
                <button
                  aria-label={"Enlarge " + site.name + " website"}
                  aria-haspopup="dialog"
                  onClick={() => dialog.current?.showModal()}
                >
                  <Plus />
                </button>
              </div>
              <button
                className="large-site"
                aria-haspopup="dialog"
                aria-label={"View " + site.name + " full size"}
                onClick={() => dialog.current?.showModal()}
              >
                <Website index={selected} />
              </button>
              <dialog
                ref={dialog}
                className="modal full"
                aria-label={site.name + " full size"}
                onClick={(e) => {
                  if (e.target === e.currentTarget) dialog.current?.close();
                }}
              >
                <button aria-label="Close website" onClick={() => dialog.current?.close()}>
                  <X />
                </button>
                <Website index={selected} />
              </dialog>
            </figure>
          ) : (
            <div className="wall" role="group" aria-label="Five website previews">
              {wallOrder.map((i) => {
                const item = sites[i];
                return (
                  <button
                    key={item.id}
                    aria-label={"View " + item.name}
                    onClick={() => select(i, true)}
                  >
                    <span className="window">
                      <i />
                      <span className="domain">{item.domain}</span>
                      <span className="shortsite">{item.short}</span>
                      <ArrowUpRight aria-hidden />
                    </span>
                    <ViewTransition name={"client-" + item.id} share="case-anchor" default="none">
                      <Website index={i} thumbnail />
                    </ViewTransition>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </article>
  );
}
