"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { listenToSection, replaceSection } from "@/components/sectionHash";
import { reportDate } from "@/data/store-reach";
import type { PortfolioFigures } from "@/lib/portfolio-figures";
import { BuildDiagram, UniversityDiagram } from "./myfutureself/Diagrams";
import { StudyHeader, StudyTitle } from "./StudyHeader";
import { Details } from "@/components/Details";
import { AppDemo } from "../_AppDemo";
import { Destinations } from "../_ProjectLinks";
import { useProjectFrame } from "../_ProjectFrames";
import type { StudyProps } from "../_projectDetails";

const chapters = ["Overview", "Engineering", "Universities"];
const listen = listenToSection("/work/myfutureself");

function Metrics({ figures }: { figures: PortfolioFigures }) {
  const { downloads, paid, arr, asOf } = figures;
  return (
    <div className="metrics">
      <div className="metric-row">
        <p>
          <strong>{downloads.display}</strong>
          <span>First-time downloads</span>
        </p>
        <p>
          <strong>{paid}</strong>
          <span>Paid subscriptions</span>
        </p>
        <p>
          <strong>{arr}</strong>
          <span>Mobile ARR</span>
        </p>
      </div>
      <Details
        buttonClass="dated"
        title="Sources and dates"
        label={
          <>
            {downloads.asOf === asOf && (
              <>
                <time dateTime={asOf}>{reportDate(asOf, "short")}</time>
                <i aria-hidden />
              </>
            )}
            Sources and dates
          </>
        }
      >
        <span className="kicker">MyFutureSelf</span>
        <h2>What we count</h2>
        <dl>
          <dt>{downloads.display} first-time downloads</dt>
          <dd>
            App Store first-time downloads through {reportDate(downloads.appStoreThrough)} (UTC) and
            Google Play first installs through {reportDate(downloads.googlePlayThrough)} (Pacific).
            A person may appear in both stores. Excludes repeat downloads.
          </dd>
          <dt>{paid} paid subscriptions</dt>
          <dd>
            Unexpired paid subscriptions on iOS and Android, excluding trials. Rounded down to the
            nearest thousand. One person can hold multiple subscriptions.
          </dd>
          <dt>{arr} mobile ARR</dt>
          <dd>
            Annualized recurring subscription revenue across iOS and Android, net of refunds.
            Excludes university contracts. Rounded to the nearest $1,000.
          </dd>
        </dl>
        <p>Subscription and revenue figures reflect the {reportDate(asOf)} Superwall snapshot.</p>
      </Details>
    </div>
  );
}

export default function MyFutureSelf({ detail, figures, showcase }: StudyProps) {
  const [screen, setScreen] = useProjectFrame(detail.slug);
  const hash = useSyncExternalStore(
    listen,
    () => location.hash,
    () => "",
  );
  const view = showcase ? 0 : hash === "#engineering" ? 1 : hash === "#universities" ? 2 : 0;

  function choose(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    const fragment = e.currentTarget.hash;
    const fromBody = !e.currentTarget.closest("nav");
    replaceSection(fragment === "#overview" ? "" : fragment);
    if (fromBody) {
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>(".mfspage .subnav [aria-current]")
          ?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      });
    }
  }

  return (
    <article className="wrap mfspage" id="project-stage">
      {!showcase && (
        <StudyHeader detail={detail}>
          <nav className="subnav" aria-label="MyFutureSelf chapters">
            {chapters.map((label, i) => (
              <a
                key={label}
                href={"#" + label.toLowerCase()}
                onClick={choose}
                aria-current={view === i ? "page" : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
        </StudyHeader>
      )}
      <section className="casegrid mfs-intro" hidden={view !== 0}>
        <div className="cstory">
          <div className="eyebrow">
            Co-founder &amp; CTO <i aria-hidden /> 2025 to present
          </div>
          <StudyTitle detail={detail} showcase={showcase} />
          <h2 className="serif">
            What do I do next? <span className="tone">Who can help?</span>
          </h2>
          <p>
            I built an AI version of your future self you can call. It remembers your goals and
            helps you decide what to do today.
          </p>
          <p>
            For universities, I built a platform that introduces students to alumni doing the work
            they want to do.
          </p>
          {figures && <Metrics figures={figures} />}
          <div className="hops">
            <Link
              href={showcase ? "/work/myfutureself#engineering" : "#engineering"}
              className="btn"
              onClick={showcase ? undefined : choose}
            >
              Inside the build <ArrowRight aria-hidden />
            </Link>
            <Link
              href={showcase ? "/work/myfutureself#universities" : "#universities"}
              className="line-link"
              onClick={showcase ? undefined : choose}
            >
              For universities <ArrowRight aria-hidden />
            </Link>
          </div>
        </div>
        <div className="phone-deck">
          <AppDemo screenIndex={screen} onScreenChange={setScreen} />
        </div>
      </section>
      {!showcase && (
        <>
          <div className="case-note" hidden={view !== 0}>
            <span>
              Backed by{" "}
              <a href="https://cintrifuse.com/cintrifuse-launches-first-efr-cohort/">
                <b>Cintrifuse Capital</b>
              </a>
            </span>
            <div>
              <Destinations detail={detail} />
            </div>
          </div>
          <section className="casegrid build" hidden={view !== 1}>
            <div className="cstory">
              <div className="kicker">MyFutureSelf / Engineering</div>
              <h1>
                One voice.
                <br />
                <span className="tone">Two platforms.</span>
              </h1>
              <p>
                I built the iPhone experience in SwiftUI and the Android experience in React Native.
                Both let you talk to your Future Self in real time.
              </p>
              <dl className="buildlist">
                <dt>WebRTC</dt>
                <dd>Live audio for the conversation.</dd>
                <dt>Firebase</dt>
                <dd>A shared backend for both clients.</dd>
              </dl>
              <div className="hops">
                <Link href="/stack" className="btn">
                  Explore my stack <ArrowRight aria-hidden />
                </Link>
                <a href="#universities" className="line-link" onClick={choose}>
                  For universities <ArrowRight aria-hidden />
                </a>
              </div>
            </div>
            <BuildDiagram />
          </section>
          <section className="casegrid uni" hidden={view !== 2}>
            <div className="cstory">
              <div className="kicker">MyFutureSelf / Universities</div>
              <h1>
                Who’s already
                <br />
                <span className="tone">done it?</span>
              </h1>
              <p>
                When Giancarlo and I started our first company, two Miami alumni had already built
                something similar. We had no way to find them.
              </p>
              <p>
                I built a platform that uses a student’s goals, courses and clubs to find a graduate
                worth meeting. It drafts a first message the student can make their own.
              </p>
              <div className="hops">
                <a href="https://edu.myfutureselfapp.com/" className="btn">
                  Explore the platform <ArrowUpRight aria-hidden />
                </a>
                <Link href="/credentials" className="line-link">
                  My credentials <ArrowRight aria-hidden />
                </Link>
              </div>
            </div>
            <UniversityDiagram />
          </section>
        </>
      )}
    </article>
  );
}
