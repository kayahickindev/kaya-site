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
          <span className="kicker">Sales software for AI startups</span>
          <StudyTitle detail={detail} showcase={showcase} />
          <h2 className="serif">
            Which replies <span className="tone">lead to a sale?</span>
          </h2>
          <p>
            A buyer could reply to one of thousands of inboxes. I built the system that flagged
            interested buyers and connected them with the right sales team.
          </p>
          <div className="twostat">
            <p>
              <b>$20K</b> MRR in under 3 months
            </p>
            <p>
              <b>$3M+</b> Pipeline generated for clients
            </p>
          </div>
          <p>In 2025, Giancarlo and I closed Appointra to build MyFutureSelf.</p>
          <Link href="/work/myfutureself" className="line-link">
            What we built next <ArrowRight aria-hidden />
          </Link>
        </div>
        <div className="retain">
          <Appointment />
        </div>
      </section>
    </article>
  );
}
