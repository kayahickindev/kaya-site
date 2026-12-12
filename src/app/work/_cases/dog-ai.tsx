"use client";

import { ViewTransition } from "react";
import { DogModel } from "../_DogModel";
import type { StudyProps } from "../_projectDetails";
import s from "./illustratedCase.module.css";

export default function DogAI({ detail }: StudyProps) {
  return (
    <section id="project-stage" className={s.stage}>
      <header className={s.heading}>
        <ViewTransition
          name={"title-" + detail.slug}
          share="case-title"
          default="none"
        >
          <h1>{detail.project.name}</h1>
        </ViewTransition>
        <p>
          Independent project <span>·</span> {detail.timeframe}
        </p>
      </header>
      <div className={s.story}>
        <h2>
          Can a dog look happy <em>and curious?</em>
        </h2>
        <p>
          I used a Harvard dataset on dog behavior to train my own multimodal
          language model. It reads a dog’s body language in photos and video.
        </p>
        <p>
          The model scores six moods independently. In this photo, Snowy scored
          70 out of 100 for both happy and curious.
        </p>
        <p>I turned that weekend experiment into a paid iPhone app.</p>
      </div>
      <div className={s.art}>
        <DogModel />
      </div>
    </section>
  );
}
