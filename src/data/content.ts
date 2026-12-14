// Keep the address parts available for the responsive contact heading.
const EMAIL_USER = "kaya";
const EMAIL_DOMAIN = "myfutureselfapp.com";

type StackLayer = {
  name: string;
  description: string;
  tools: { name: string; icon: string; darkIcon?: string }[];
};

const techStack: StackLayer[] = [
  {
    name: "Workflow",
    description: "I dictate a spec, run coding agents in parallel, then test the build on my phone.",
    tools: [
      { name: "Claude Code", icon: "claude-code.webp" },
      { name: "Codex", icon: "codex.webp" },
      { name: "Ghostty", icon: "ghostty.webp" },
      { name: "Herdr", icon: "herdr.webp" },
      { name: "Wispr Flow", icon: "wispr-flow.webp" },
      { name: "Granola", icon: "granola.webp" },
    ],
  },
  {
    name: "iOS",
    description: "I build the iPhone app in SwiftUI, from daily check-ins to subscriptions.",
    tools: [
      { name: "Xcode", icon: "stack/xcode.png" },
      { name: "Swift", icon: "stack/swift.svg" },
      { name: "TestFlight", icon: "stack/testflight.png" },
      { name: "RevenueCat", icon: "stack/revenuecat.svg" },
      { name: "Superwall", icon: "stack/superwall.svg" },
    ],
  },
  {
    name: "Android",
    description: "I use React Native and Expo to bring MyFutureSelf to Android.",
    tools: [
      { name: "React Native", icon: "stack/react.svg" },
      { name: "Expo", icon: "stack/expo.svg", darkIcon: "stack/expo-dark.png" },
      { name: "Kotlin", icon: "stack/kotlin.svg" },
      { name: "Google Play", icon: "stack/google-play.svg" },
    ],
  },
  {
    name: "Web",
    description: "I built this site in TypeScript. WebGL draws the orbit on the homepage.",
    tools: [
      { name: "TypeScript", icon: "stack/typescript.svg" },
      { name: "Next.js", icon: "stack/nextjs-light.svg", darkIcon: "stack/nextjs-dark.svg" },
      { name: "Tailwind CSS", icon: "stack/tailwind.svg" },
      { name: "Motion", icon: "stack/motion.png" },
      { name: "WebGL", icon: "stack/webgl-bug-48.png" },
      { name: "Vercel", icon: "stack/vercel-light.svg", darkIcon: "stack/vercel-dark.svg" },
    ],
  },
  {
    name: "Backend",
    description: "I use Firebase for data, Stripe for payments and PostHog for analytics.",
    tools: [
      { name: "Node.js", icon: "stack/node.svg" },
      { name: "Firebase", icon: "stack/firebase.svg" },
      { name: "Cloud Functions", icon: "stack/cloud-functions.svg" },
      { name: "Supabase", icon: "stack/supabase.svg" },
      { name: "Stripe", icon: "stack/stripe.svg" },
      { name: "PostHog", icon: "stack/posthog-light.svg", darkIcon: "stack/posthog-dark.svg" },
    ],
  },
];

export const siteConfig = {
  name: "Kaya Hickin",
  url: "https://kayahickin.com",

  seo: {
    title: "Kaya Hickin | Co-founder & CTO of MyFutureSelf",
    description: "Three-time founder Kaya Hickin is the co-founder and CTO of MyFutureSelf, an AI company backed by Cintrifuse Capital.",
    bio: "Kaya Hickin is an entrepreneur and the co-founder and CTO of MyFutureSelf, an AI company backed by Cintrifuse Capital. He and Giancarlo Sarti have built three companies together since meeting at Miami University.",
  },

  availability: "Cincinnati, OH",

  recognitions: [
    {
      name: "Inno Under 25",
      organization: "Cincinnati Business Courier",
      year: "2026",
      source: "https://www.bizjournals.com/cincinnati/news/2026/11/20/inno-under-25-honorees-startup-founders-watch.html",
    },
    {
      name: "Startup Catalyst Award",
      organization: "Miami University",
      year: "2026",
      source: "https://www.linkedin.com/posts/miami-university-institute-for-entrepreneurship_the-future-of-entrepreneurship-is-in-good-activity-7455620311288541184-qsdO",
    },
    { name: "Values and Ventures, honorable mention", organization: "Texas Christian University", year: "2026" },
    { name: "RedHawk Venture Pitch Prize", organization: "Miami University", year: "2025" },
    { name: "Off Season II", organization: "Founders, Inc. · San Francisco", year: "SF", program: true },
  ],

  education:
    "B.S. in Business, Marketing major, Entrepreneurship minor. Farmer School of Business, May 2026.",

  techStack,

  projects: [
    {
      slug: "myfutureself",
      name: "MyFutureSelf",
      tagline:
        "Call your future self. Meet people who’ve already done what you want to do.",
      description:
        "MyFutureSelf is building an AI future self for everyone. For universities, we connect students with alumni whose experience fits their goals.",
      links: {
        website: "https://myfutureselfapp.com/",
        appStore: "https://apps.apple.com/us/app/id6745573360",
        playStore: "https://play.google.com/store/apps/details?id=app.successai.myfutureself",
      },
      featured: true,
      tags: ["AI", "Consumer", "iOS", "Android", "Voice"],
      status: "Current focus",
    },
    {
      slug: "viral-loop",
      name: "Viral Loop",
      tagline: "Done-for-you AI UGC influencer service.",
      description:
        "Six agents turn an app brief into short videos. Human creators take the strongest hooks to their audiences.",
      links: {
        website: "https://viralloopmvp.lovable.app",
      },
      featured: false,
      tags: ["AI", "UGC", "Service"],
      status: "Live · MVP",
    },
    {
      slug: "dog-ai",
      name: "Dog AI",
      tagline: "I trained a model to estimate a dog’s mood from photos and video.",
      description:
        "I trained a multimodal language model to estimate six dog moods from photos and video. I shipped it as a paid iPhone app.",
      links: {
        appStore: "https://apps.apple.com/us/app/dog-ai-dog-mood-detector/id6746574124",
      },
      featured: false,
      tags: ["AI", "Vision", "iOS"],
      status: "Past · Live",
    },
    {
      slug: "appointra",
      name: "Appointra",
      tagline: "B2B outbound, on autopilot.",
      description:
        "We grew Appointra to $20K MRR in under three months and generated $3M+ in sales pipeline for AI startups.",
      links: {
        website: "https://appointra.net/",
      },
      featured: false,
      tags: ["B2B", "Outbound", "Agency"],
      status: "Past · Wound down",
    },
    {
      slug: "leadboost-pro",
      name: "LeadBoost Pro",
      tagline: "Marketing for businesses that don't have a marketing team.",
      description:
        "Web development, marketing, and consulting for small and underrepresented businesses in the local community. The first company I ran. Profitable from month one.",
      links: {
        website: "https://leadboost-pro.com/",
      },
      featured: false,
      tags: ["Marketing", "Web Dev", "Consulting"],
      status: "Past · Live",
    },
  ],

  timeline: [
    {
      company: "MyFutureSelf",
      slug: "myfutureself",
      role: "Co-Founder · CTO",
      period: "Feb 2025 to Present",
      start: "2025-02",
      end: null,
      description:
        "I built the iOS and Android apps, the university platform and the AI behind them. Today I lead engineering across all three.",
      metrics: [],
      active: true,
    },
    {
      company: "Appointra",
      slug: "appointra",
      role: "Co-Founder · CTO",
      period: "Jun 2024 to Feb 2025",
      start: "2024-06",
      end: "2025-02",
      description:
        "I built the outbound system. We reached $20K in monthly recurring revenue in under three months and generated $3M+ in pipeline for clients.",
      metrics: [],
      active: false,
    },
    {
      company: "LeadBoost Pro",
      slug: "leadboost-pro",
      role: "Co-Founder",
      period: "Mar 2023 to Jun 2024",
      start: "2023-03",
      end: "2024-06",
      description:
        "My first company started in a dorm room. I built more than 20 websites for small businesses during freshman year. We were profitable in our first month.",
      metrics: [],
      active: false,
    },
  ],

  emailParts: {
    user: EMAIL_USER,
    domain: EMAIL_DOMAIN,
  },

  social: {
    github: "https://github.com/kayahickindev",
    twitter: "https://x.com/KayaHickin",
    linkedin: "https://www.linkedin.com/in/kayahickin/",
    instagram: "https://www.instagram.com/kayahickin/",
    myfutureself: "https://myfutureselfapp.com/",
  },
};
