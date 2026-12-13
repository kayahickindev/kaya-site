"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { listenToSection, replaceSection } from "@/components/sectionHash";
import { siteConfig } from "@/data/content";
import { Landscape } from "./Landscape";
import styles from "./about.module.css";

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
    <div className="story-words">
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
    </div>
  );
}

function Recognition() {
  return (
    <div className="list-honors">
      <h2>Miami University</h2>
      <p className="degree">
        B.S. in Business, Marketing major, Entrepreneurship minor.
        <br />
        Farmer School of Business · May 2026
      </p>
      <p className="degree-source">Self-funded. Graduated cum laude.</p>
      <h2 className="rec-title">Recognition</h2>
      <ul>
        {siteConfig.recognitions.map(({ name, organization, year, source }) => (
          <li key={name} className="award">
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
          </li>
        ))}
      </ul>
      <Link href="/credentials" className="line-link">
        Professional credentials <ArrowRight aria-hidden />
      </Link>
    </div>
  );
}

function Founders() {
  return (
    <>
      <section className="story-next">
        <div>
          <span className="kicker">With Giancarlo Sarti</span>
          <h2>
            Three companies, <span className="tone">one co-founder.</span>
          </h2>
          <p>
            We started <Link href="/work/leadboost-pro">LeadBoost Pro</Link> in college to build
            websites for local businesses. Then we built{" "}
            <Link href="/work/appointra">Appointra</Link> to help AI startups turn replies into
            sales calls.
          </p>
          <p>
            Today I’m the CTO of <Link href="/work/myfutureself">MyFutureSelf</Link>. We’re building
            an AI version of your future self you can call and a way to meet people who’ve already
            taken the path you’re considering.
          </p>
          <Link className="btn" href="/work/myfutureself">
            Explore MyFutureSelf <ArrowRight aria-hidden />
          </Link>
        </div>
        <figure>
          <Image
            src="/founders.webp"
            width={1600}
            height={2000}
            sizes="(max-width: 720px) 90vw, 490px"
            alt="Giancarlo Sarti and Kaya Hickin, co-founders of MyFutureSelf"
          />
        </figure>
      </section>
      <section className="short-bio">
        <h2 className="kicker">Short bio</h2>
        <p>{siteConfig.seo.bio}</p>
        <a href="https://myfutureselfapp.com/mission" className="line-link">
          Our mission and founders <ArrowUpRight aria-hidden />
        </a>
      </section>
    </>
  );
}

const listen = listenToSection("/about");

export function Portrait() {
  const honors = useSyncExternalStore(
    listen,
    () => location.hash === "#honors",
    () => false,
  );
  return (
    <article className="wrap about-page">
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
      <section id="portrait-story" className={honors ? "honors" : "story-open"}>
        <div className={honors ? "grad" : undefined}>
          <Landscape />
          <div hidden={!honors}>
            <StartupPrograms />
          </div>
        </div>
        <div hidden={honors}>
          <Story />
        </div>
        <div hidden={!honors}>
          <Recognition />
        </div>
      </section>
      <div className="chapters">
        <nav className="subnav" aria-label="About Kaya">
          {["My story", "Education & honors"].map((label, i) => (
            <a
              key={label}
              aria-current={honors === (i === 1) ? "page" : undefined}
              href={i ? "#honors" : "#story"}
              aria-controls="portrait-story"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                replaceSection(i ? "#honors" : "");
                requestAnimationFrame(() => {
                  const story = document.getElementById("portrait-story");
                  if (story && story.getBoundingClientRect().top < 0)
                    story.scrollIntoView({ block: "start" });
                });
              }}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
      {!honors && <Founders />}
    </article>
  );
}
