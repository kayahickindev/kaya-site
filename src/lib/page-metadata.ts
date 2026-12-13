import type { Metadata } from "next";
import { previewCards } from "@/app/opengraph-image/cards";
import { siteConfig } from "@/data/content";

// A route's social card and canonical must point to the same destination.
export function pageMetadata(path: string, name: string, description: string) {
  const title =
    path === "/" ? siteConfig.seo.title : `${name} | ${siteConfig.name}`;
  const url = new URL(path, siteConfig.url).href;
  const slug = path.split("/").at(-1);
  const card = previewCards.find((preview) => preview.slug === slug);
  const images = [
    {
      url: (card ? `/opengraph-image/${card.slug}` : "/opengraph-image") + "?v=20261213",
      width: 1200,
      height: 630,
      alt: card?.alt ?? "Kaya Hickin. Co-founder & CTO at MyFutureSelf.",
    },
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      images,
      siteName: siteConfig.name,
      type: path === "/about" ? "profile" : "website",
      locale: "en_US",
    },
    twitter: {
      title,
      description,
      images,
      card: "summary_large_image",
      creator: "@KayaHickin",
    },
  } satisfies Metadata;
}

export type PageMetadata = ReturnType<typeof pageMetadata>;
