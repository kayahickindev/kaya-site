"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/data/content";
import { Landscape } from "./Landscape";
import styles from "./about.module.css";

const chapters = [
  {
    label: "Story",
    title: (
      <>
        Landscaping paid for <em>my first computer.</em>
      </>
    ),
    body: (
      <div className={styles.beats}>
        <p>
          I was 13 and working with my dad. I learned to code in middle school
          by running Minecraft servers and making Roblox games.
        </p>
        <p>
          I played three sports in high school and graduated as valedictorian.
          The <Link href="/work/leadboost-pro">websites I built</Link> from my
          dorm paid for college. I spent a semester living in Europe while
          studying in Luxembourg.
        </p>
        <p>
          Giancarlo Sarti and I met at Miami University. We’ve built three
          companies together. We grew{" "}
          <Link href="/work/appointra">Appointra</Link> to $20K MRR in under
          three months, then co-founded{" "}
          <Link href="/work/myfutureself">MyFutureSelf</Link> in 2025.
        </p>
        <p>
          The Cincinnati Business Courier named me to its 2026 Inno Under 25
          list.
        </p>
      </div>
    ),
  },
  {
    label: "Education & honors",
    title: (
      <>
        Miami <em className={styles.inline}>University.</em>
      </>
    ),
    body: (
      <div className={styles.record}>
        <div className={styles.education}>
          <p>{siteConfig.education}</p>
          <p>Self-funded. Graduated cum laude.</p>
        </div>
        <ul>
          {siteConfig.recognitions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <Link href="/credentials">Professional credentials ↗</Link>
      </div>
    ),
  },
];

export function Portrait() {
  const [chapter, setChapter] = useState(0);
  return (
    <article className={styles.profile}>
      <header className={styles.identity}>
        <figure className={styles.portrait}>
          <Image
            src="/headshot.jpg"
            alt="Kaya Hickin smiling outdoors in a navy jacket"
            fill
            preload
            sizes="120px"
          />
        </figure>

        <div>
          <h1>
            Kaya Hickin<span>.</span>
          </h1>
          <p className={styles.byline}>Co-founder & CTO at MyFutureSelf</p>
        </div>
        <span className={styles.place}>Cincinnati, Ohio</span>
      </header>
      <Landscape />
      <section
        id="portrait-story"
        className={styles.reader}
        aria-live="polite"
        aria-atomic="true"
      >
        <h2>{chapters[chapter].title}</h2>
        <div className={styles.copy}>{chapters[chapter].body}</div>
      </section>
      <footer className={styles.footer}>
        <div
          className={styles.index}
          role="group"
          aria-label="Portrait sections"
        >
          {chapters.map((item, i) => (
            <button
              key={item.label}
              aria-pressed={chapter === i}
              aria-controls="portrait-story"
              onClick={() => setChapter(i)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </footer>
    </article>
  );
}
