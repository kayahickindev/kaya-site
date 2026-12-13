import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/content";

export default function sitemap(): MetadataRoute.Sitemap {
  // List the canonical pages. Rebuilding the site is not a content edit,
  // so omit lastModified until the editorial dates are tracked per page.
  const paths = [
    "/",
    "/about",
    "/work",
    ...siteConfig.projects.map(({ slug }) => "/work/" + slug),
    "/stack",
    "/credentials",
    "/contact",
  ];
  return paths.map((path) => ({ url: new URL(path, siteConfig.url).href }));
}
