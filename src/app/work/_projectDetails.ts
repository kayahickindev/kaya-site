import { siteConfig } from "@/data/content";

type Project = (typeof siteConfig.projects)[number];

export type ProjectDetail = {
  slug: string;
  project: Project;
  role: string;
  timeframe: string;
  intro: string;
  summary: string;
  outcome: string;
};

export type StudyProps = { detail: ProjectDetail; figures: string[] | null };

function projectByName(name: Project["name"]) {
  const project = siteConfig.projects.find((item) => item.name === name);
  if (!project) throw new Error(`Missing project config for ${name}`);
  return project;
}

export const projectDetails: ProjectDetail[] = [
  {
    slug: "myfutureself",
    project: projectByName("MyFutureSelf"),
    role: "Co-founder & CTO",
    timeframe: "Feb 2025 to present",
    intro:
      "I built the iOS and Android apps, AI and university platform for MyFutureSelf. Your future self tells you what to do today and who can help you get there.",
    summary:
      "I built the iOS and Android apps that let you call your future self.",
    outcome: "Backed by Cintrifuse Capital",
  },
  {
    slug: "dog-ai",
    project: projectByName("Dog AI"),
    role: "Independent builder",
    timeframe: "2025",
    intro:
      "I trained a multimodal language model to estimate six dog moods from photos and video, then shipped it in an iPhone app.",
    summary:
      "I trained my own model to read a dog’s body language in photos and video.",
    outcome: "Independent project · Shipped on iOS",
  },
  {
    slug: "appointra",
    project: projectByName("Appointra"),
    role: "Co-founder & CTO",
    timeframe: "Jun 2024 to Feb 2025",
    intro:
      "I built Appointra’s outreach system for AI startups. We grew it to $20K in monthly recurring revenue in under three months.",
    summary:
      "I built a system that turned email replies into sales calls for AI startups.",
    outcome: "$20K MRR in under three months",
  },
  {
    slug: "leadboost-pro",
    project: projectByName("LeadBoost Pro"),
    role: "Co-founder",
    timeframe: "Jan 2023 to Jun 2024",
    intro:
      "I built 20+ custom websites freshman year. LeadBoost Pro was my first company, profitable from month one.",
    summary: "I designed websites for small businesses from my college dorm.",
    outcome: "20+ websites · profitable from month one",
  },
  {
    slug: "viral-loop",
    project: projectByName("Viral Loop"),
    role: "Builder",
    timeframe: "2026",
    intro:
      "I built a service that turns a consumer app’s pitch into short videos and gets them in front of an audience through creators.",
    summary: "I built six agents that turn an app brief into creator videos.",
    outcome: "Launched and accepting clients",
  },
];

export function getProjectDetail(slug: string) {
  return projectDetails.find((detail) => detail.slug === slug);
}
