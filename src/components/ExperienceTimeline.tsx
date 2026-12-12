import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/data/content";
import styles from "@/app/about/about.module.css";

export function ExperienceTimeline() {
  return (
    <section className={styles.experience} aria-labelledby="experience-heading">
      <div className={styles.sectionIntro}>
        <p className="eyebrow">The work</p>
        <h2 id="experience-heading">The companies along the way.</h2>
      </div>
      <ol className={styles.timeline}>
        {siteConfig.timeline.map((entry) => (
          <li key={entry.slug} className={styles.timelineEntry}>
            <div className={styles.entryDates}>
              <p>{entry.period}</p>
              {entry.active ? <span className={styles.current}>Building now</span> : null}
            </div>
            <div className={styles.entryBody}>
              <h3>
                <Link href={`/work/${entry.slug}`} className={styles.companyLink}>
                  {entry.company}
                  <ArrowUpRight size={22} aria-hidden="true" />
                </Link>
              </h3>
              <p className={styles.role}>{entry.role}</p>
              <p className={styles.entryDescription}>{entry.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
