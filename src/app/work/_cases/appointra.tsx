"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Appointment } from "../_Appointment";
import { StudyHeader, StudyTitle } from "./StudyHeader";
import type { StudyProps } from "../_projectDetails";

export default function Appointra({ detail, showcase }: StudyProps) {
  return (
    <article className="wrap mini-case appts" id="project-stage">
      {!showcase && <StudyHeader detail={detail} />}
      <section className="casegrid">
        <div className="cstory">
          {showcase && <span className="kicker">Co-founder &amp; CTO · 2024 to 2025</span>}
          <StudyTitle detail={detail} showcase={showcase} />
          <p>
            {showcase
              ? "I built software that found interested buyers across thousands of inboxes and routed their replies to the right sales team."
              : "Our clients were AI startups. A buyer could reply to one of thousands of inboxes. I built the system that flagged interested buyers and sent their replies to the right sales team."}
          </p>
          <div className="twostat">
            <p>
              <b>$20K</b> MRR in under 3 months
            </p>
            <p>
              <b>$3M+</b> Pipeline generated for clients
            </p>
          </div>
          {!showcase && <p>In 2025, Giancarlo and I closed Appointra to build MyFutureSelf.</p>}
          <Link
            href={showcase ? "/work/appointra" : "/work/myfutureself"}
            className={showcase ? "btn" : "line-link"}
          >
            {showcase ? "Inside Appointra" : "What we built next"} <ArrowRight aria-hidden />
          </Link>
        </div>
        <div className="retain">
          <Appointment />
        </div>
      </section>
    </article>
  );
}
