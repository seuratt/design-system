import type { Change } from "../ui";

export type Job = { id: string; title: string; company: string; place: string; pay: string; posted: string; score: number; remote: boolean; why: string[]; gap?: string; changes: Change[] };

/** Fictional companies and roles. */
export const JOBS: Job[] = [
  { id: "lumen", title: "Senior Product Designer", company: "Lumen Health", place: "Portugal", pay: "€58k to €72k", posted: "Today", score: 92, remote: true,
    why: ["Six years on complex B2B products", "Ran research with clinical teams", "Works in Figma and React"],
    gap: "The role asks for design tokens and your CV doesn’t show it. Have you used them?",
    changes: [
      { id: "summary", title: "Summary", before: "Product designer with experience in several sectors.", after: "Product designer with six years on complex B2B products, two of them with clinical teams.", why: "The role asks for B2B and healthcare. Both are already in your experience." },
      { id: "research", title: "Northwind, 2022 to 2025", before: "Responsible for user research.", after: "Planned and ran 24 interviews with nurses and used them to redesign shift handover.", why: "Uses the number and the project you added to your profile." },
    ] },
  { id: "fathom", title: "Product Designer, Platform", company: "Fathom Tools", place: "Europe", pay: "€55k to €68k", posted: "Yesterday", score: 87, remote: true,
    why: ["Maintained a shared component library", "Comfortable reviewing pull requests"],
    changes: [{ id: "library", title: "Harbor, 2020 to 2022", before: "Worked on the design system.", after: "Maintained the component library used by four product teams.", why: "Platform roles look for shared work across teams. The team count is from your profile." }] },
  { id: "orchard", title: "UX Designer, Marketplace", company: "Orchard", place: "Spain, Portugal", pay: "€45k to €56k", posted: "2 days ago", score: 78, remote: false,
    why: ["Designed checkout and seller tools"], gap: "The role asks for A/B testing and your CV doesn’t show it. Have you run tests?",
    changes: [{ id: "checkout", title: "Harbor, 2020 to 2022", before: "Improved the checkout.", after: "Redesigned a five-step checkout into two steps with the payments team.", why: "Marketplace work is the closest match in your history." }] },
  { id: "meridian", title: "Design Technologist", company: "Meridian Maps", place: "Worldwide", pay: "Pay not listed", posted: "3 days ago", score: 74, remote: true,
    why: ["Builds prototypes in React"],
    changes: [{ id: "proto", title: "Skills", before: "React, Figma", after: "React prototypes with real data, Figma, TypeScript", why: "Names the kind of prototype the role describes." }] },
  { id: "tally", title: "Interaction Designer", company: "Tally & Co", place: "Ireland", pay: "€50k to €60k", posted: "5 days ago", score: 61, remote: false,
    why: ["Has shipped mobile flows"],
    changes: [{ id: "mobile", title: "Summary", before: "Product designer with experience in several sectors.", after: "Product designer who has shipped mobile booking and payment flows.", why: "The role is mobile only." }] },
];

export const PREP_STEPS = ["Reading the role", "Comparing it with your CV", "Writing suggestions", "Checking every fact against your profile"];
