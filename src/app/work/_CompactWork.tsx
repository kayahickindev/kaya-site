"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Appointment } from "./_Appointment";
import { AppCover } from "./_AppDemo";
import { sites, variants } from "./_recordsData";
import { DogModel } from "./_DogModel";
import { caseOrder, getProjectDetail } from "./_projectDetails";

const copy: Record<string, string> = {
  myfutureself:
    "I built an AI version of your future self you can call. For universities, I built a platform that introduces students to alumni.",
  appointra: "$20K MRR in under three months. $3M+ in sales pipeline generated for clients.",
  "leadboost-pro": "20+ websites for local businesses. Profitable in month one.",
  "dog-ai": "An independent project that reads a dog’s body language.",
  "viral-loop": "One product brief becomes three short videos. Try the opening lines.",
};

function Cover({ slug }: { slug: string }) {
  if (slug === "appointra") return <Appointment />;
  if (slug === "dog-ai") return <DogModel />;
  if (slug === "myfutureself") return <AppCover />;
  if (slug === "viral-loop")
    return (
      <div className="take-preview">
        {variants.map(([id]) => (
          <Image
            key={id}
            alt=""
            width={340}
            height={480}
            sizes="30vw"
            src={"/products/viral-loop/" + id + ".webp"}
          />
        ))}
      </div>
    );
  return (
    <div className="site-preview">
      {sites.map(({ id }) => (
        <Image
          key={id}
          alt=""
          width={1460}
          height={913}
          sizes="30vw"
          src={"/products/leadboost-pro/" + id + ".webp"}
        />
      ))}
    </div>
  );
}

export function CompactWork() {
  const [filter, setFilter] = useState(0);
  return (
    <article className="compact wrap">
      <h1>Selected work</h1>
      <div className="layers short-filters" role="group" aria-label="Filter projects">
        {["All", "Companies", "Independent"].map((name, index) => (
          <button key={name} aria-pressed={filter === index} onClick={() => setFilter(index)}>
            {name} <span>{[5, 3, 2][index]}</span>
          </button>
        ))}
      </div>
      <div className="mini-projects">
        {caseOrder.map((slug, i) => {
          const project = getProjectDetail(slug)!;
          const company = i < 3;
          if (filter && filter !== (company ? 1 : 2)) return null;
          return (
            <section key={slug} className="project-teaser">
              <div className={"cover preview-" + slug} inert>
                <Cover slug={slug} />
              </div>
              <span className="kicker">{company ? "Company" : "Independent project"}</span>
              <h2>
                <Link href={"/work/" + slug}>
                  {project.project.name} <ArrowRight aria-hidden />
                </Link>
              </h2>
              <p>{copy[slug]}</p>
            </section>
          );
        })}
      </div>
    </article>
  );
}
