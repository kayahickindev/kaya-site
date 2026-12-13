import { storeReach } from "@/data/store-reach";
import { getMarketingMetrics } from "@/lib/marketing-metrics";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SubpageShell } from "@/components/SubpageShell";
import { pageMetadata } from "@/lib/page-metadata";
import {
  getProjectDetail,
  projectDetails,
  type ProjectDetail,
} from "../_projectDetails";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Destinations } from "../_ProjectLinks";
import colors from "../project.module.css";
import s from "../scene.module.css";

const studies = {
  myfutureself: () => import("../_cases/myfutureself"),
  "dog-ai": () => import("../_cases/dog-ai"),
  appointra: () => import("../_cases/appointra"),
  "leadboost-pro": () => import("../_cases/leadboost-pro"),
  "viral-loop": () => import("../_cases/viral-loop"),
};

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return projectDetails.map(({ slug }) => ({ slug }));
}
function projectMetadata(detail: ProjectDetail) {
  return pageMetadata(
    `/work/${detail.slug}`,
    detail.project.name,
    detail.intro,
  );
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const detail = getProjectDetail(slug);
  return detail ? projectMetadata(detail) : {};
}
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const detail = getProjectDetail(slug);
  if (!detail || !Object.hasOwn(studies, slug)) notFound();
  const selected = projectDetails.indexOf(detail);
  const next = projectDetails[(selected + 1) % projectDetails.length];
  const [{ default: CaseStudy }, snapshot] = await Promise.all([
    studies[slug as keyof typeof studies](),
    slug === "myfutureself" ? getMarketingMetrics() : null,
  ]);
  return (
    <SubpageShell page={projectMetadata(detail)}>
      <div className={s.work + " " + colors.project} data-project={slug}>
        <CaseStudy
          key={slug}
          detail={detail}
          figures={snapshot && [snapshot.metrics.arr.display, storeReach.users]}
        />
        <footer className={s.foot}>
          <Link
            transitionTypes={["overview"]}
            href={selected ? "/work#" + slug : "/work"}
          >
            <ArrowLeft size={16} /> <span>All work</span>
          </Link>
          <div className={s.destinations}>
            <Destinations detail={detail} />
          </div>
          <Link
            href={"/work/" + next.slug}
            aria-label={"Next project, " + next.project.name}
          >
            <span>{next.project.name}</span>
            <ArrowRight size={16} />
          </Link>
        </footer>
      </div>
    </SubpageShell>
  );
}
