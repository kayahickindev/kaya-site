"use client";

import { useProjectFrame } from "./_ProjectFrames";
import { ArrowUpRight } from "lucide-react";
import type { ProjectDetail } from "./_projectDetails";
import { DogModel } from "./_DogModel";
import { AppDemo } from "./_AppDemo";
import { Appointment } from "./_Appointment";
import { Portfolio } from "./_Records";

export function Demo({ slug }: { slug: string }) {
  const [screen, setScreen] = useProjectFrame(slug);
  if (slug === "dog-ai") return <DogModel />;
  if (slug === "appointra") return <Appointment />;
  if (slug === "leadboost-pro" || slug === "viral-loop")
    return <Portfolio viral={slug === "viral-loop"} />;
  return <AppDemo screenIndex={screen} onScreenChange={setScreen} />;
}

export function Destinations({ detail }: { detail: ProjectDetail }) {
  const links: { website?: string; appStore?: string; playStore?: string } =
    detail.project.links;
  const destinations = [
    [links.appStore, "App Store"],
    [links.playStore, "Google Play"],
    [
      !links.appStore && links.website,
      detail.slug === "appointra" ? "Original site" : "Visit site",
    ],
  ];
  return (
    <>
      {destinations.map(
        ([url, label]) =>
          typeof url === "string" && (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              {label} <ArrowUpRight size={15} />
            </a>
          ),
      )}
    </>
  );
}
