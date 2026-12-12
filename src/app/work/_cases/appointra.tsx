"use client";

import { ViewTransition } from "react";
import { Appointment } from "../_Appointment";
import type { StudyProps } from "../_projectDetails";
import s from "./illustratedCase.module.css";

export default function Appointra({ detail }: StudyProps) {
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
          {detail.role} <span>·</span> 2024–25
        </p>
      </header>
      <div className={s.story}>
        <h2 className={s.outcome}>
          $20K MRR in <em>under three months.</em>
        </h2>
        <p>
          A buyer could reply to any one of thousands of inboxes. I built the
          system that flagged interested buyers and connected them with the
          right sales team.
        </p>
        <p>
          Our clients were AI startups. We helped them generate over $2M in
          sales pipeline.
        </p>
        <p>In 2025, we wound down Appointra to build MyFutureSelf.</p>
      </div>
      <div className={s.art}>
        <Appointment />
      </div>
    </section>
  );
}
