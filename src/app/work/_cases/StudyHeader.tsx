import { ViewTransition, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { type ProjectDetail, caseOrder } from "../_projectDetails";

export function StudyTitle({ detail }: { detail: ProjectDetail }) {
  return (
    <ViewTransition name={"title-" + detail.slug} share="case-title" default="none">
      <h1>{detail.project.name}</h1>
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
