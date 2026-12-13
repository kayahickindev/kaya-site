"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { listenToSection, replaceSection } from "@/components/sectionHash";
import { siteConfig } from "@/data/content";
import { Details } from "@/components/Details";
import { useSwipe } from "@/components/useSwipe";
import { Pages } from "./Pages";
import { Landscape } from "./Landscape";
import styles from "./about.module.css";
import "./portrait.css";

const programs = [
  ["NVIDIA", "Inception"],
  ["Microsoft", "for Startups"],
  ["AWS", "Activate"],
  ["Google", "for Startups Cloud Program"],
  ["Claude", "Startups"],
  ["OpenAI", "for Startups"],
];

function StartupPrograms() {
  return (
    <section className="partners" aria-label="MyFutureSelf startup programs">
      <h2>
        <strong>MyFutureSelf</strong> · Startup programs
      </h2>
      <ul>
        {programs.map(([name, program]) => (
          <li key={name}>
            <span className={styles.mark} data-brand={name} aria-hidden />
            <span>
              <b>{name}</b> {program}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Story() {
  return (
    <Pages className="story-words">
      <h2>
        Landscaping paid for <span className="tone">my first computer.</span>
      </h2>
      <p>
        I grew up in a small farm town in Ohio. At 13, I worked with my dad in his landscaping
        business. I learned to code in middle school by running Minecraft servers and making Roblox
        games.
      </p>
      <p>
        I played three sports in high school and graduated as valedictorian. The{" "}
        <Link href="/work/leadboost-pro">websites I built</Link> from my dorm paid for college. I
        spent a semester living in Europe while studying in Luxembourg.
      </p>
      <p>
        Giancarlo Sarti and I met at Miami University. We’ve built three companies together. We grew{" "}
        <Link href="/work/appointra">Appointra</Link> to $20K MRR in under three months, then
        co-founded <Link href="/work/myfutureself">MyFutureSelf</Link> in 2025.
      </p>
      <p>The Cincinnati Business Courier named me to its 2026 Inno Under 25 list.</p>
    </Pages>
  );
}

function Recognition({ stacked }: { stacked: boolean }) {
  return (
    <Pages className="list-honors">
      <div>
        <h2>Miami University</h2>
        <p className="degree">
          B.S. in Business, Marketing major, Entrepreneurship minor.
          <br />
          Farmer School of Business · May 2026
        </p>
        <p className="degree-source">Self-funded. Graduated cum laude.</p>
      </div>
      {siteConfig.recognitions.map(({ name, organization, year, source }, i) => (
        <div key={name}>
          {i === 0 && <h2 className="rec-title">Recognition</h2>}
          <div className="award">
            <span>{year}</span>
            <div>
              <h3>{name}</h3>
              <p>{organization}</p>
            </div>
            {source && (
              <a
                href={source}
                className="source-icon"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={"Read " + name + " coverage"}
              >
                <ArrowUpRight />
              </a>
            )}
          </div>
        </div>
      ))}
      {stacked && <StartupPrograms />}
      <Link href="/credentials" className="line-link">
        Professional credentials <ArrowRight aria-hidden />
      </Link>
    </Pages>
  );
}

function Founders() {
  return (
    <Pages className="story-words">
      <div>
        <span className="kicker">With Giancarlo Sarti</span>
        <h2>
          Three companies, <span className="tone">one co-founder.</span>
        </h2>
      </div>
      <p>
        We started <Link href="/work/leadboost-pro">LeadBoost Pro</Link> in college to build
        websites for local businesses. Then we built <Link href="/work/appointra">Appointra</Link>{" "}
        to help AI startups turn replies into sales calls.
      </p>
      <p>
        Today I’m the CTO of <Link href="/work/myfutureself">MyFutureSelf</Link>. We’re building an
        AI version of your future self you can call and a way to meet people who’ve already taken
        the path you’re considering.
      </p>
      <div className="hops">
        <Link className="btn" href="/work/myfutureself">
          Explore MyFutureSelf <ArrowRight aria-hidden />
        </Link>
        <Details title="Short bio" label="Short bio" variant="bio">
          <h2>Short bio</h2>
          <p>{siteConfig.seo.bio}</p>
          <a href="https://myfutureselfapp.com/mission" className="line-link">
            Our mission and founders <ArrowUpRight aria-hidden />
          </a>
        </Details>
      </div>
    </Pages>
  );
}

const sections = [
  ["#story", "My story"],
  ["#founders", "Co-founders"],
  ["#honors", "Education & honors"],
];
const listen = listenToSection("/about");
const narrow =
  "(width < 560px), (width < 760px) and (height > 460px), (width < 920px) and (orientation: portrait)";
function watchLayout(change: () => void) {
  const query = matchMedia(narrow);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

export function Portrait() {
  const current = useSyncExternalStore(
    listen,
    () =>
      Math.max(
        0,
        sections.findIndex(([hash]) => hash === location.hash),
      ),
    () => 0,
  );
  const stacked = useSyncExternalStore(
    watchLayout,
    () => matchMedia(narrow).matches,
    () => false,
  );
  const founders = current === 1;
  const honors = current === 2;

  function select(index: number, focus = false) {
    const next = (index + sections.length) % sections.length;
    replaceSection(next ? sections[next][0] : "");
    if (focus) document.getElementById("chapter-" + next)?.focus({ preventScroll: true });
  }
  const swipe = useSwipe((step) => select(current + step));
  return (
    <article className="wrap about-page" data-stacked={stacked || undefined}>
      <div className="section-head">
        <h1>About me</h1>
        <Image
          src="/og/headshot.jpg"
          alt="Kaya Hickin smiling in a navy jacket"
          width={104}
          height={104}
          preload
        />
        <div className="identity">
          Kaya Hickin<span>Co-founder &amp; CTO at MyFutureSelf</span>
        </div>
      </div>
      <nav className="chapters" aria-label="About Kaya">
        {sections.map(([hash, label], i) => (
          <a
            key={hash}
            id={"chapter-" + i}
            aria-current={current === i ? "page" : undefined}
            href={hash}
            aria-controls="portrait-story"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              select(i);
            }}
            onKeyDown={(e) => {
              if (e.metaKey || e.ctrlKey || e.altKey) return;
              const key = (
                {
                  ArrowLeft: i - 1,
                  ArrowRight: i + 1,
                  Home: 0,
                  End: sections.length - 1,
                } as Record<string, number>
              )[e.key];
              if (key === undefined) return;
              e.preventDefault();
              if (!e.repeat) select(key, true);
            }}
          >
            {label}
          </a>
        ))}
      </nav>
      <section
        id="portrait-story"
        aria-labelledby={"chapter-" + current}
        className={honors ? "honors" : founders ? "founders" : "story-open"}
        {...swipe}
      >
        <div className="art" hidden={honors && stacked}>
          <div className="scenery" hidden={founders}>
            <Landscape />
          </div>
          <div className="portrait-photo" hidden={!founders}>
            <Image
              src="/founders.webp"
              fill
              sizes="(max-width: 760px) 90vw, 46vw"
              alt="Giancarlo Sarti and Kaya Hickin, co-founders of MyFutureSelf"
            />
          </div>
          {!stacked && (
            <div hidden={!honors}>
              <StartupPrograms />
            </div>
          )}
        </div>
        <div hidden={current !== 0} className="pane">
          <Story />
        </div>
        <div hidden={!founders} className="pane">
          <Founders />
        </div>
        <div hidden={!honors} className="pane">
          <Recognition stacked={stacked} />
        </div>
      </section>
    </article>
  );
}
