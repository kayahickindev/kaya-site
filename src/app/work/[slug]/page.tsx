import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PortfolioShell } from "@/components/PortfolioShell";
import { pageMetadata } from "@/lib/page-metadata";
import { getPortfolioFigures } from "@/lib/portfolio-figures";
import { caseOrder, getProjectDetail, type ProjectDetail } from "../_projectDetails";

const studies = {
  myfutureself: () => import("../_cases/myfutureself"),
  "dog-ai": () => import("../_cases/dog-ai"),
  appointra: () => import("../_cases/appointra"),
  "leadboost-pro": () => import("../_cases/leadboost-pro"),
  "viral-loop": () => import("../_cases/viral-loop"),
};

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return caseOrder.map((slug) => ({ slug }));
}
function projectMetadata(detail: ProjectDetail) {
  return pageMetadata(`/work/${detail.slug}`, detail.project.name, detail.intro);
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
  const selected = caseOrder.indexOf(slug);
  const next = getProjectDetail(caseOrder[(selected + 1) % caseOrder.length])!;
  const [{ default: CaseStudy }, figures] = await Promise.all([
    studies[slug as keyof typeof studies](),
    slug === "myfutureself" ? getPortfolioFigures() : null,
  ]);
  return (
    <PortfolioShell page={projectMetadata(detail)} project={slug}>
      <CaseStudy key={slug} detail={detail} figures={figures} />
      <div className="casefoot wrap">
        <Link
          className="linky"
          transitionTypes={["overview"]}
          href={selected ? "/work#" + slug : "/work"}
        >
          <ArrowLeft aria-hidden /> All work
        </Link>
        <Link
          className="linky"
          href={"/work/" + next.slug}
          aria-label={"Next project, " + next.project.name}
        >
          <span>Next project</span>
          {next.project.name}
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </PortfolioShell>
  );
}
