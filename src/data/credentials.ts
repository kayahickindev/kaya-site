export type Credential = {
  id: string;
  name: string;
  shortName: string;
  issuer: string;
  kind: string;
  earned: string;
  description: string;
  mark: string;
  darkMark?: string;
  shortIssuer?: string;
  verificationUrl?: string;
};

export const credentialGroups: {
  id: string;
  title: string;
  items: Credential[];
}[] = [
  {
    id: "certifications",
    title: "Cybersecurity and accessibility",
    items: [
      {
        id: "dhs-trusted-tester",
        shortName: "Trusted Tester",
        mark: "dhs-program-icon.webp",
        shortIssuer: "DHS",
        name: "DHS Trusted Tester Certification",
        issuer: "U.S. Department of Homeland Security",
        kind: "Certification",
        earned: "August 21, 2026",
        description:
          "Testing websites for Section 508 accessibility on Windows.",
      },
      {
        id: "microsoft-secure-ai",
        shortName: "Secure AI",
        mark: "microsoft-applied-skills.svg",
        name: "Microsoft Applied Skills: Secure AI solutions in the cloud",
        issuer: "Microsoft",
        kind: "Assessed credential",
        earned: "August 24, 2026",
        description:
          "Securing cloud AI services, configuring model safeguards and managing access.",
        verificationUrl:
          "https://learn.microsoft.com/en-us/users/kayahickin-2412/credentials/398719af7d2bbdad",
      },
      {
        id: "microsoft-cloud-security-monitoring",
        shortName: "Cloud security",
        mark: "microsoft-applied-skills.svg",
        name: "Microsoft Applied Skills: Get started with cloud security and monitoring tasks",
        issuer: "Microsoft",
        kind: "Assessed credential",
        earned: "December 11, 2026",
        description:
          "Protecting Azure workloads, managing encryption keys and monitoring cloud activity.",
        verificationUrl:
          "https://learn.microsoft.com/en-us/users/kayahickin-2412/credentials/ba79939fa08852fe",
      },
      {
        id: "qualys-vmdr",
        shortName: "VMDR",
        mark: "qualys-shield.webp",
        name: "Qualys Certified Specialist: Vulnerability Management, Detection and Response",
        issuer: "Qualys",
        kind: "Certification",
        earned: "December 11, 2026",
        description:
          "Finding and prioritizing security risks across an organization’s assets. Expires December 10, 2028.",
      },
      {
        id: "fortinet-nse-1",
        shortName: "NSE 1",
        mark: "fortinet-nse-1.webp",
        name: "Fortinet NSE 1 Certified in Cybersecurity",
        issuer: "Fortinet",
        kind: "Certification",
        earned: "August 25, 2026",
        description:
          "Cybersecurity and cloud fundamentals. Expires December 11, 2028.",
        verificationUrl:
          "https://www.credly.com/badges/b4e299f4-5b37-4c09-a586-aa5b20291049",
      },
      {
        id: "fortinet-nse-2",
        shortName: "NSE 2",
        mark: "fortinet-nse-2.webp",
        name: "Fortinet NSE 2 Certified in Cybersecurity",
        issuer: "Fortinet",
        kind: "Certification",
        earned: "December 11, 2026",
        description:
          "Next-generation firewall fundamentals. Expires December 11, 2028.",
        verificationUrl:
          "https://www.credly.com/badges/75ae061d-5954-4938-ac1e-a9d18f01951b",
      },
      {
        id: "fortinet-nse-3",
        shortName: "NSE 3",
        mark: "fortinet-nse-3.webp",
        name: "Fortinet NSE 3 Certified in Cybersecurity",
        issuer: "Fortinet",
        kind: "Certification",
        earned: "December 11, 2026",
        description:
          "FortiGate 7.6 operations and network security. Expires December 11, 2028.",
        verificationUrl:
          "https://www.credly.com/badges/227a874f-81a5-4a50-9c73-e49d685d7c8b",
      },
      {
        id: "cisco-ethical-hacker",
        shortName: "Ethical Hacker",
        mark: "cisco-ethical-hacker.webp",
        shortIssuer: "Cisco",
        name: "Cisco Ethical Hacker",
        issuer: "Cisco Networking Academy",
        kind: "Course completion",
        earned: "December 12, 2026",
        description:
          "Assessing security in an authorized environment and reporting findings.",
        verificationUrl:
          "https://www.credly.com/badges/fbfca0b8-6de0-4916-8506-ec074cff97e9",
      },
    ],
  },
  {
    id: "student-privacy",
    title: "Student privacy",
    items: [
      {
        id: "ferpa-colleges",
        shortName: "FERPA colleges",
        mark: "ptac-icon.webp",
        shortIssuer: "Dept. of Education",
        name: "FERPA 101: Colleges and Universities",
        issuer: "U.S. Department of Education",
        kind: "Course completion",
        earned: "August 24, 2026",
        description:
          "Protecting student education records at colleges and universities.",
      },
      {
        id: "ferpa-data-sharing",
        shortName: "Data sharing",
        mark: "ptac-icon.webp",
        shortIssuer: "Dept. of Education",
        name: "FERPA 201: Data Sharing Under FERPA",
        issuer: "U.S. Department of Education",
        kind: "Course completion",
        earned: "August 24, 2026",
        description:
          "When and how education records can be shared under federal privacy rules.",
      },
      {
        id: "ferpa-local-agencies",
        shortName: "FERPA K–12",
        mark: "ptac-icon.webp",
        shortIssuer: "Dept. of Education",
        name: "FERPA 101: Local Education Agencies",
        issuer: "U.S. Department of Education",
        kind: "Course completion",
        earned: "August 24, 2026",
        description: "Student data privacy for K–12 schools and districts.",
      },
    ],
  },
  {
    id: "software-accessibility",
    title: "Secure software and accessibility training",
    items: [
      {
        id: "developing-secure-software",
        shortName: "Secure software",
        mark: "developing-secure-software.webp",
        shortIssuer: "OpenSSF",
        name: "Developing Secure Software (LFD121)",
        issuer: "The Linux Foundation / OpenSSF",
        kind: "Course completion",
        earned: "August 24, 2026",
        description:
          "Building security into software design, development and review.",
        verificationUrl:
          "https://www.credly.com/badges/414af5fc-e86d-48fd-9f05-2be4b80f6253",
      },
      {
        id: "accessibility-business-case",
        shortName: "Accessibility",
        mark: "a11y-collective-icon.webp",
        shortIssuer: "A11Y Collective",
        name: "Web Accessibility, the Business Case",
        issuer: "The A11Y Collective",
        kind: "Course completion",
        earned: "August 24, 2026",
        description:
          "The business case for accessible websites. Awarded 0.5 IAAP education credits.",
      },
    ],
  },
  {
    id: "additional-training",
    title: "Additional training",
    items: [
      {
        id: "social-media-simternship",
        shortName: "Social media",
        mark: "stukent-light-icon.webp",
        darkMark: "stukent-dark-icon.webp",
        name: "Social Media Simternship",
        issuer: "Stukent",
        kind: "Simulation completion",
        earned: "April 22, 2026",
        description:
          "A simulation in social media strategy, campaign measurement and advertising.",
      },
      {
        id: "learning-excel",
        shortName: "Excel 2021",
        mark: "linkedin-icon.svg",
        name: "Learning Excel 2021",
        issuer: "LinkedIn Learning",
        kind: "Course completion",
        earned: "September 16, 2023",
        description: "Working with spreadsheets, formulas and charts.",
      },
      {
        id: "excel-formulas",
        shortName: "Excel formulas",
        mark: "linkedin-icon.svg",
        name: "Excel Formulas and Functions Quick Tips (2020)",
        issuer: "LinkedIn Learning",
        kind: "Course completion",
        earned: "September 16, 2023",
        description: "Working with Excel formulas and functions.",
      },
    ],
  },
];
