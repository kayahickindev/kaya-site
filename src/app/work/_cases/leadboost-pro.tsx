"use client";

import { useState, useRef, ViewTransition, type CSSProperties } from "react";
import Image from "next/image";
import { ArrowUpRight, Plus, Minus } from "lucide-react";
import { useSwipe } from "@/components/useSwipe";
import { useProjectFrame } from "../_ProjectFrames";
import type { StudyProps } from "../_projectDetails";
import { sites } from "../_recordsData";
import s from "./leadboost-pro.module.css";

export default function LeadBoostPro({ detail }: StudyProps) {
  const [index, setIndex] = useProjectFrame(detail.slug);
  const [view, setView] = useState<"full" | "detail">("full");
  const notes = useRef<HTMLDialogElement>(null);
  const [direction, setDirection] = useState(1);
  const site = sites[index];
  const closeup = view === "detail";
  function select(next: number) {
    setDirection(next > index ? 1 : -1);
    setIndex((next + sites.length) % sites.length);
  }
  const swipe = useSwipe((by) => select(index + by));

  return (
    <section
      id="project-stage"
      className={s.stage}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !notes.current?.open) setView("full");
      }}
      style={
        {
          "--site-color": site.color,
          "--direction": direction,
        } as CSSProperties
      }
    >
      <header className={s.heading}>
        <p className={s.eyebrow}>Profitable from month one</p>
        <ViewTransition
          name={"title-" + detail.slug}
          share="case-title"
          default="none"
        >
          <h1 className={s.title}>{detail.project.name}</h1>
        </ViewTransition>
        <button
          className={s.about}
          aria-haspopup="dialog"
          aria-label="20+ sites / The story of LeadBoost Pro"
          aria-controls="leadboost-notes"
          onClick={(event) => {
            event.currentTarget.focus();
            notes.current?.showModal();
          }}
        >
          <span>
            20+ sites <span className={s.aboutLabel}>/ The story</span>
          </span>
          <Plus size={18} aria-hidden="true" />
        </button>
      </header>

      <aside className={s.story}>
        <div className={s.folio} aria-hidden="true">
          <span>0{index + 1}</span>
          <span>/ 03</span>
        </div>
        <div className={s.client} key={site.id} aria-live="polite">
          <p className={s.eyebrow}>Selected client</p>
          <h2>{site.name}</h2>
          <p className={s.brief}>{site.brief}</p>
        </div>
      </aside>

      <figure
        className={s.gallery}
        {...swipe}
        tabIndex={0}
        aria-label="Client website gallery. Use left and right arrow keys to browse."
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            select(index + (event.key === "ArrowRight" ? 1 : -1));
          }
        }}
      >
        <div className={s.deck}>
          <nav className={s.siteList} aria-label="Client gallery">
            {sites.map((item, i) => {
              const depth = (i - index + sites.length - 1) % sites.length;
              return (
                <button
                  key={item.id}
                  aria-describedby={`client-${item.id}`}
                  title={item.name}
                  aria-pressed={index === i}
                  onClick={(event) => {
                    event.currentTarget.focus();
                    select(i);
                  }}
                  style={
                    {
                      "--tab-color": item.color,
                      "--depth": depth,
                    } as CSSProperties
                  }
                >
                  <span className={s.tabNumber}>0{i + 1}</span>
                  <span id={`client-${item.id}`} className={s.fullName}>{item.name}</span>
                  <span className={s.shortName}>{item.short}</span>
                  <span className={s.tabPreview} aria-hidden="true">
                    <Image
                      src={"/products/leadboost-pro/" + item.id + ".webp"}
                      alt=""
                      fill
                      sizes="80px"
                      unoptimized
                      draggable={false}
                    />
                  </span>
                  <span className={s.tabMark} aria-hidden="true">
                    {index === i ? "●" : "+"}
                  </span>
                </button>
              );
            })}
          </nav>
          <div className={s.mount}>
            <ViewTransition name={`client-${site.id}`} share="case-anchor" default="none">
              <div className={s.imageArea} data-view={view}>
                <div className={s.capture} key={site.id}>
                  <Image
                    src={"/products/leadboost-pro/" + site.id + ".webp"}
                    alt={
                      site.name +
                      " current homepage capture" +
                      (closeup ? ", detail: " + site.focus : "")
                    }
                    fill
                    sizes="(max-width: 759px) 90vw, 70vw"
                    loading="eager"
                    unoptimized
                    draggable={false}
                    style={
                      {
                        "--focus": site.position,
                        transformOrigin: site.position,
                      } as CSSProperties
                    }
                  />
                </div>
                {closeup && <span className={s.detailLabel}>{site.focus}</span>}
              </div>
            </ViewTransition>
            <div className={s.caption}>
              <a
                href={"https://" + site.domain}
                target="_blank"
                rel="noopener noreferrer"
              >
                {site.domain}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <button
                onClick={(event) => {
                  event.currentTarget.focus();
                  setView(closeup ? "full" : "detail");
                }}
                aria-pressed={closeup}
              >
                {closeup ? "Full capture" : "Explore detail"}
                {closeup ? <Minus size={16} /> : <Plus size={16} />}
              </button>
            </div>
          </div>
        </div>
        <figcaption className={s.credit}>
          Current screenshots. Sites may differ from my original builds.
        </figcaption>
      </figure>

      <dialog
        ref={notes}
        id="leadboost-notes"
        className={s.notes}
        aria-label="The LeadBoost story"
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const { left, top, right, bottom } =
            event.currentTarget.getBoundingClientRect();
          const { clientX: x, clientY: y } = event;
          if (x < left || x > right || y < top || y > bottom)
            event.currentTarget.close();
        }}
      >
        <div className={s.notesTop}>
          <span>From a dorm room.</span>
          <button
            onClick={() => notes.current?.close()}
            aria-label="Close story"
          >
            <Minus size={20} />
          </button>
        </div>
        <p>
          I co-founded LeadBoost Pro my freshman year at Miami University. We
          turned a profit in our first month.
        </p>
        <p>
          I built 20+ websites and helped the owners market their services, from
          lawn care to commercial roofing.
        </p>
        <p className={s.disciplines}>
          Web development · Marketing · Consulting
        </p>
        <div className={s.clientNote}>
          <h3>{site.brief}</h3>
          <p>{site.note}</p>
        </div>
      </dialog>
    </section>
  );
}
