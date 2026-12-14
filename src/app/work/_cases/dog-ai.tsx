"use client";

import { ArrowUpRight } from "lucide-react";
import { DogModel, moods } from "../_DogModel";
import { StudyHeader, StudyTitle } from "./StudyHeader";
import { Details } from "@/components/Details";
import type { StudyProps } from "../_projectDetails";

export default function DogAI({ detail, showcase }: StudyProps) {
  return (
    <article className="wrap mini-case dogai" id="project-stage">
      {!showcase && <StudyHeader detail={detail} />}
      <section className="casegrid">
        <div className="cstory">
          <span className="kicker">Independent project</span>
          <StudyTitle detail={detail} showcase={showcase} />
          {showcase ? (
            <p>
              I trained a model to read a dog’s body language in photos and videos, then shipped it
              as a paid iPhone app.
            </p>
          ) : (
            <>
              <p>
                I trained a multimodal model on a Harvard dataset to read a dog’s body language in
                photos and video. Then I shipped it as a paid iPhone app.
              </p>
              <p>
                Snowy scored 70 for both happiness and curiosity. Each of the six moods gets its own
                score out of 100.
              </p>
            </>
          )}
          <div className="hops">
            <a href={detail.project.links.appStore} className="btn">
              View on the App Store <ArrowUpRight aria-hidden />
            </a>
            <Details title="Snowy’s scores" variant="scores" label="All six scores">
              <span className="kicker">Dog AI</span>
              <h2>Snowy’s scores</h2>
              {moods.map(([name, value]) => (
                <div key={name}>
                  <span>{name}</span>
                  <div aria-hidden>
                    <i style={{ width: value + "%" }} />
                  </div>
                  <b>{value}</b>
                </div>
              ))}
              <p>
                Each score runs from 0 to 100 independently. It’s possible to score highly on
                several moods at once.
              </p>
            </Details>
          </div>
        </div>
        <div className="retain">
          <DogModel />
        </div>
      </section>
    </article>
  );
}
