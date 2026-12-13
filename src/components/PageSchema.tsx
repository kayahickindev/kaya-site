import { projectDetails } from "@/app/work/_projectDetails";
import { siteConfig } from "@/data/content";
import { credentialGroups } from "@/data/credentials";
import type { PageMetadata } from "@/lib/page-metadata";

const home = siteConfig.url + "/";
const person = { "@id": home + "#kaya" };
const website = { "@id": home + "#website" };
const company = { "@id": siteConfig.social.myfutureself + "#organization" };
const { github, linkedin, twitter, instagram, myfutureself } =
  siteConfig.social;

function breadcrumbs(path: string, title: string) {
  const crumbs = [{ name: siteConfig.name, item: home }];
  if (path.startsWith("/work/")) {
    crumbs.push({ name: "Work", item: home + "work" });
  }
  crumbs.push({ name: title, item: siteConfig.url + path });
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...crumb,
    })),
  };
}

function subject(path: string) {
  switch (path) {
    case "/":
    case "/about":
      return { mainEntity: person };
    case "/contact":
      return { about: person };
    case "/work":
      return {
        mainEntity: {
          "@type": "ItemList",
          itemListElement: projectDetails.map(({ project, slug }, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: project.name,
            url: home + "work/" + slug,
          })),
        },
      };
    case "/credentials":
      return {
        mainEntity: {
          "@type": "ItemList",
          itemListElement: credentialGroups
            .flatMap((group) => group.items)
            .map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              item: {
                "@type": "EducationalOccupationalCredential",
                name: item.name,
                credentialCategory: item.kind,
                creator: { "@type": "Organization", name: item.issuer },
              },
            })),
        },
      };
    case "/work/myfutureself":
      return { about: company };
    default:
      return {};
  }
}

const pageTypes: Record<string, string> = {
  "/about": "ProfilePage",
  "/work": "CollectionPage",
  "/credentials": "CollectionPage",
  "/contact": "ContactPage",
};

// Keep the graph in the first HTML response. A crawler should not have
// to execute a Next.js script or switch tabs to identify the author.
export function PageSchema({ page }: { page: PageMetadata }) {
  const url = page.alternates.canonical;
  const path = new URL(url).pathname;
  const profile = path === "/" || path === "/about";
  const employer = profile || path === "/work/myfutureself";
  const graph = [
    {
      "@type": pageTypes[path] ?? "WebPage",
      "@id": url + "#page",
      url,
      name: page.title,
      description: page.description,
      inLanguage: "en-US",
      isPartOf: website,
      author: person,
      ...subject(path),
      ...(path !== "/" && {
        breadcrumb: breadcrumbs(path, page.title.split(" | ")[0]),
      }),
    },
    {
      "@type": "WebSite",
      ...website,
      url: home,
      name: siteConfig.name,
      publisher: person,
    },
    {
      "@type": "Person",
      ...person,
      name: siteConfig.name,
      url: home + "about",
      ...(profile && {
        image: home + "headshot.jpg",
        jobTitle: "Co-founder and CTO",
        description: siteConfig.seo.bio,
        worksFor: company,
        sameAs: [github, linkedin, twitter, instagram],
      }),
      ...(path === "/about" && {
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: "Miami University",
          url: "https://miamioh.edu/",
        },
        award: siteConfig.recognitions
          .filter((honor) => !honor.program)
          .map(({ name, organization, year }) => [name, organization, year].join(", ")),
      }),
    },
  ];
  const data = {
    "@context": "https://schema.org",
    "@graph": employer
      ? [
          ...graph,
          {
            "@type": "Organization",
            ...company,
            name: "MyFutureSelf",
            url: myfutureself,
            sameAs: ["https://www.linkedin.com/company/my-future-self/"],
            subjectOf: { "@type": "WebPage", url: myfutureself + "mission" },
            founder: [person, { "@type": "Person", name: "Giancarlo Sarti" }],
          },
        ]
      : graph,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
