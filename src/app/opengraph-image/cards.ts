// Fixed editorial copy grounded in the corresponding pages and project details.
// Keep this independent of live metrics and page metadata: previews need no network.
export type PreviewCard = {
  slug: string;
  label: string;
  title: string;
  titleSize: number;
  context: string;
  alt: string;
};

export const previewCards = [
  {
    slug: "about",
    label: "About",
    title: "Kaya Hickin",
    titleSize: 96,
    context: "From landscaping with my dad to co-founding MyFutureSelf.",
    alt: "Kaya Hickin went from landscaping with his dad to co-founding MyFutureSelf.",
  },
  {
    slug: "work",
    label: "Work",
    title: "Selected work",
    titleSize: 96,
    context: "From small-business websites to AI apps.",
    alt: "Selected work by Kaya Hickin, from small-business websites to AI apps.",
  },
  {
    slug: "stack",
    label: "Technology stack",
    title: "How I build",
    titleSize: 96,
    context: "SwiftUI and React Native on top of Firebase.",
    alt: "Kaya Hickin builds with SwiftUI, React Native and Firebase.",
  },
  {
    slug: "credentials",
    label: "Credentials and training",
    title: "Credentials",
    titleSize: 96,
    context: "Web accessibility, cybersecurity and student privacy.",
    alt: "Kaya Hickin’s credentials and training in web accessibility, cybersecurity and student privacy.",
  },
  {
    slug: "contact",
    label: "Contact",
    title: "Get in touch",
    titleSize: 96,
    context: "MyFutureSelf, AI agents, investing or building together.",
    alt: "Contact Kaya Hickin about MyFutureSelf, AI agents, investing or building together.",
  },
  {
    slug: "myfutureself",
    label: "Work / Co-founder & CTO",
    title: "MyFutureSelf",
    titleSize: 92,
    context: "Talk with your future self about what to do today.",
    alt: "MyFutureSelf co-founder and CTO Kaya Hickin invites you to talk with your future self.",
  },
  {
    slug: "dog-ai",
    label: "Work / Independent builder",
    title: "Dog AI",
    titleSize: 108,
    context: "I trained a model to read a dog’s body language.",
    alt: "Kaya Hickin trained Dog AI to read a dog’s body language.",
  },
  {
    slug: "appointra",
    label: "Work / Co-founder & CTO",
    title: "Appointra",
    titleSize: 100,
    context: "Turning email replies into sales calls for AI startups.",
    alt: "Kaya Hickin co-founded Appointra to turn email replies into sales calls for AI startups.",
  },
  {
    slug: "leadboost-pro",
    label: "Work / Co-founder",
    title: "LeadBoost Pro",
    titleSize: 88,
    context: "Small-business websites, built from my college dorm.",
    alt: "Kaya Hickin co-founded LeadBoost Pro and built websites from his college dorm.",
  },
  {
    slug: "viral-loop",
    label: "Work / Builder",
    title: "Viral Loop",
    titleSize: 100,
    context: "AI agents turn an app brief into creator videos.",
    alt: "Kaya Hickin’s Viral Loop turns app briefs into creator videos with AI agents.",
  },
] as const satisfies readonly PreviewCard[];
