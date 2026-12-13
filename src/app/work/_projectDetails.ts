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
      "Kaya Hickin co-founded MyFutureSelf and built its iOS and Android apps, AI voice conversations and university platform connecting students with alumni.",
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
      "Kaya Hickin built Appointra’s outreach system for AI startups. The company reached $20K in monthly recurring revenue in under three months.",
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
      "Kaya Hickin built Viral Loop, a service that uses six AI agents to turn an app brief into short videos for creators to share with their audiences.",
    summary: "I built six agents that turn an app brief into creator videos.",
    outcome: "Launched and accepting clients",
  },
];

export function getProjectDetail(slug: string) {
  return projectDetails.find((detail) => detail.slug === slug);
}
