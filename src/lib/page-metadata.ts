import type { Metadata } from "next";
import { siteConfig } from "@/data/content";

// A route's social card and canonical must point to the same destination.
export function pageMetadata(path: string, name: string, description: string): Metadata {
  const title = `${name} | ${siteConfig.name}`;
  const url = new URL(path, siteConfig.url).href;
  const images = [{ url: "/opengraph-image", width: 1200, height: 630, alt: siteConfig.seo.title }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images, siteName: siteConfig.name, type: "website" },
    twitter: { title, description, images, card: "summary_large_image", creator: "@KayaHickin" },
  };
}
