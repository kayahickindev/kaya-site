import { ViewTransition, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useProjectReturn } from "../_ProjectFrames";
import { type ProjectDetail, caseOrder } from "../_projectDetails";

function StudyLink({ detail }: { detail: ProjectDetail }) {
  const ref = useProjectReturn();
  return (
    <header>
      <h1>
        <Link
          ref={ref}
          href={"/work/" + detail.slug}
          aria-label={"Open project, " + detail.project.name}
          transitionTypes={["inspect"]}
        >
          {detail.project.name} <ArrowUpRight aria-hidden />
        </Link>
      </h1>
    </header>
  );
}

export function StudyTitle({ detail, showcase }: { detail: ProjectDetail; showcase?: boolean }) {
  return (
    <ViewTransition name={"title-" + detail.slug} share="case-title" default="none">
      {showcase ? <StudyLink detail={detail} /> : <h1>{detail.project.name}</h1>}
    </ViewTransition>
  );
}

export function StudyHeader({ detail, children }: { detail: ProjectDetail; children?: ReactNode }) {
  const index = caseOrder.indexOf(detail.slug);
  return (
    <div className="case-start">
      <div className="case-index">
        <Link href={index ? "/work#" + detail.slug : "/work"} transitionTypes={["overview"]}>
          <ArrowLeft aria-hidden />
          All work
        </Link>
        <span>
          {String(index + 1).padStart(2, "0")} / {String(caseOrder.length).padStart(2, "0")}
        </span>
      </div>
      {children ?? (
        <span className="case-tags">
          {detail.slug !== "dog-ai" && (
            <>
              {detail.role}
              <i aria-hidden />
            </>
          )}
          {detail.timeframe}
        </span>
      )}
    </div>
  );
}
