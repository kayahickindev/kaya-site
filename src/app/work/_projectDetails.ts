import type { PortfolioFigures } from "@/lib/portfolio-figures";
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

export type StudyProps = { detail: ProjectDetail; figures: PortfolioFigures | null };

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
      "Kaya Hickin is the co-founder and CTO of MyFutureSelf. He built an AI version of your future self you can call and a platform that introduces students to alumni.",
    summary:
      "I built an AI version of your future self you can call.",
    outcome: "Backed by Cintrifuse Capital",
  },
  {
    slug: "dog-ai",
    project: projectByName("Dog AI"),
    role: "Independent project",
    timeframe: "2025",
    intro:
      "Kaya Hickin trained a multimodal language model to estimate six dog moods from photos and video, then shipped it in the Dog AI iPhone app.",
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
      "Kaya Hickin built Appointra’s outreach system for AI startups. Appointra generated $3M+ in sales pipeline for clients and reached $20K MRR in under three months.",
    summary:
      "I built a system that turned email replies into sales calls for AI startups.",
    outcome: "$20K MRR · $3M+ in pipeline for clients",
  },
  {
    slug: "leadboost-pro",
    project: projectByName("LeadBoost Pro"),
    role: "Co-founder",
    timeframe: "Jan 2023 to Jun 2024",
    intro:
      "Kaya Hickin co-founded LeadBoost Pro in his college dorm. His first company built over 20 websites for small businesses and was profitable from month one.",
    summary: "I designed websites for small businesses from my college dorm.",
    outcome: "20+ websites · profitable from month one",
  },
  {
    slug: "viral-loop",
    project: projectByName("Viral Loop"),
    role: "Builder",
    timeframe: "2026",
    intro:
      "Kaya Hickin built Viral Loop to turn one product brief into short creator videos. Try three opening lines and see how the campaign works.",
    summary: "I built a system that turns one product brief into short videos for creators.",
    outcome: "Launched and accepting clients",
  },
];

export function getProjectDetail(slug: string) {
  return projectDetails.find((detail) => detail.slug === slug);
}

// Keep the full-size Work index in its original order. Read the three
// companies together, followed by the two independent projects.
export const caseOrder = ["myfutureself", "appointra", "leadboost-pro", "dog-ai", "viral-loop"];
