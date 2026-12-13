"use client";

import { ArrowUpRight } from "lucide-react";
import type { ProjectDetail } from "./_projectDetails";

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
