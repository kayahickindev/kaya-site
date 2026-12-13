"use client";

import { useState, ViewTransition } from "react";
import { myFutureSelfScreens } from "@/data/assets";
import { BuildDiagram, UniversityDiagram } from "./myfutureself/Diagrams";
import { AppDemo } from "../_AppDemo";
import { useProjectFrame } from "../_ProjectFrames";
import type { StudyProps } from "../_projectDetails";
import s from "./myfutureself.module.css";

export default function MyFutureSelf({ detail, figures }: StudyProps) {
  const [screen, setScreen] = useProjectFrame(detail.slug);
  const [view, setView] = useState(0);
  function selectScreen(index: number) {
    setScreen(index);
    setView(0);
  }
  return (
    <section id="project-stage" className={s.stage} data-view={view}>
      <header className={s.heading}>
        <ViewTransition
          name={"title-" + detail.slug}
          share="case-title"
          default="none"
        >
          <h1 className={s.brand}>{detail.project.name}</h1>
        </ViewTransition>
        <p className={s.byline}>
          {detail.role}
          <span>{detail.timeframe}</span>
        </p>
        <div className={s.tabs} role="group" aria-label="Project perspective">
          {["The app", "My build", "University"].map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={view === i}
              onClick={() => setView(i)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <div className={s.editorial}>
        <div className={s.narrative} aria-live="polite" aria-atomic="true">
          {myFutureSelfScreens.map((chapter, index) => (
            <div key={chapter.file} hidden={view !== 0 || screen !== index}>
              <p className={s.index}>
                {`0${index + 1} / 0${myFutureSelfScreens.length} · ${chapter.title}`}
              </p>
              <h2>{chapter.headline}</h2>
              <p className={s.body}>{chapter.copy}</p>
            </div>
          ))}
          <div hidden={view !== 1}>
            <p className={s.index}>Inside the build</p>
            <h2>Two apps, one voice.</h2>
            <p className={s.body}>
              I built the iOS app in SwiftUI and Android in React Native. Both use
              Firebase and WebRTC for live voice conversations.
            </p>
            <p className={s.stack}>Expo · StoreKit · OpenAI · Claude</p>
          </div>
          <div hidden={view !== 2}>
            <p className={s.index}>MyFutureSelf for universities</p>
            <h2>Who can help you get there?</h2>
            <p className={s.body}>
              I built a platform that introduces students to alumni who work in
              fields they want to explore.
            </p>
          </div>
        </div>
        <div className={s.traction}>
          {figures?.[0] && (
            <p>
              <strong>{figures[0]}</strong> ARR
            </p>
          )}
          {figures?.[1] && (
            <p>
              <strong>{figures[1]}</strong> users
            </p>
          )}
          <p>
            Backed by <strong>Cintrifuse Capital</strong>
          </p>
        </div>
      </div>

      <div
        className={s.media}
        data-perspective={["app", "build", "university"][view]}
      >
        {view === 1 && <BuildDiagram />}
        {view === 2 && <UniversityDiagram />}
        <div className={s.phonePanel} hidden={view !== 0}>
          <AppDemo
            tour
            screenIndex={screen}
            onScreenChange={selectScreen}
          />
        </div>
      </div>
    </section>
  );
}
