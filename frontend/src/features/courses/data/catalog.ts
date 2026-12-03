export type CourseCardVisual =
  | "ca-laws"
  | "cseet-laws"
  | "ca-qbank"
  | "cseet-pass";

export interface CatalogCourse {
  id: string;
  slug: string;
  examBody: "ICAI" | "ICSI";
  examLabel: string;
  title: string;
  description: string;
  priceLabel: string;
  priceAmount: string;
  pricePeriod: string;
  mrpLabel?: string;
  unitsLabel: string;
  href: string;
  visual: CourseCardVisual;
  cardBgClass: string;
  borderClass: string;
  badgeClass: string;
  highlights: string[];
  syllabus: string[];
  learnPoints: string[];
  faqs: { q: string; a: string }[];
}

export interface VaultSampleItem {
  id: string;
  title: string;
  actName: string;
  exam: "CA Foundation" | "CSEET";
  badgeClass: string;
}

export const CATALOG_COURSES: CatalogCourse[] = [
  {
    id: "course-ca-foundation",
    slug: "ca-foundation-business-laws-monthly-access",
    examBody: "ICAI",
    examLabel: "ICAI • CA Foundation",
    title: "CA Foundation — Business Laws",
    description:
      "Comprehensive CA Foundation Paper 2 Business Laws master curriculum covering Indian Contract Act 1872, Sale of Goods Act 1930, Indian Partnership Act 1932, Limited Liability Partnership Act 2008, LDR Flowcharts, and case studies.",
    priceLabel: "₹99 / month",
    priceAmount: "₹99",
    pricePeriod: "/month",
    mrpLabel: "₹299",
    unitsLabel: "20 Units",
    href: "/product/course-ca-foundation",
    visual: "ca-laws",
    cardBgClass: "bg-gradient-to-b from-[#E6F2FF] to-[#D9ECFF]",
    borderClass: "border-[#C7E2FF]",
    badgeClass: "bg-white/85 text-[#1E56A0]",
    highlights: [
      "20 Units across 4 Acts",
      "Bare Act Precision",
      "LDR Flowcharts & Mindmaps",
      "Case Studies & Model Answers",
    ],
    syllabus: [
      "The Indian Contract Act, 1872 (Units 1–9)",
      "The Sale of Goods Act, 1930 (Units 1–4)",
      "The Indian Partnership Act, 1932 (Units 1–3)",
      "The Limited Liability Partnership Act, 2008",
      "The Companies Act, 2013 & Regulatory Framework",
    ],
    learnPoints: [
      "Apply the 3-step ICAI answer framework: Provision → Application → Conclusion.",
      "Revise all chapters rapidly in 1.5 days using visual LDR flowcharts.",
      "Decode tricky fact-based case studies and examiner traps with confidence.",
    ],
    faqs: [
      {
        q: "How do I read the study materials?",
        a: "All notes and flowcharts open instantly inside The Law Kaksha In-Web DRM Codex in your browser.",
      },
      {
        q: "Is this aligned with the latest ICAI syllabus?",
        a: "Yes, every unit is structured specifically for CA Foundation Paper 2 Business Laws.",
      },
    ],
  },
  {
    id: "course-cseet",
    slug: "cseet-business-laws-management",
    examBody: "ICSI",
    examLabel: "ICSI • CSEET",
    title: "CSEET Business Laws and Management",
    description:
      "Comprehensive ICSI CSEET Paper 2 Business Laws & Management preparation codex with unit-wise detailed notes, statutory frameworks, and modern management approaches.",
    priceLabel: "₹99 / month",
    priceAmount: "₹99",
    pricePeriod: "/month",
    mrpLabel: "₹299",
    unitsLabel: "4 Modules",
    href: "/product/course-cseet",
    visual: "cseet-laws",
    cardBgClass: "bg-gradient-to-b from-[#FFF7DE] to-[#FFEFC7]",
    borderClass: "border-[#F9E3A6]",
    badgeClass: "bg-white/85 text-[#9A6700]",
    highlights: [
      "4 Management & Law Modules",
      "ICSI Exam Aligned",
      "Crisp Statutory Frameworks",
      "MCQ Practice & Case Studies",
    ],
    syllabus: [
      "Lesson 7: Introduction to Management",
      "Lesson 8: Functions of Management",
      "Lesson 9: Principles of Management & Modern Approaches",
      "Lesson 10: Management Knowledge for Company Secretaries",
    ],
    learnPoints: [
      "Master Legal Aptitude and Business Management concepts without bulky textbooks.",
      "Practice MCQ patterns with clear explanations for distractor options.",
      "Recall key principles quickly with structured summary tables.",
    ],
    faqs: [
      {
        q: "Does this cover CSEET Management Lessons 7–10?",
        a: "Yes, all four comprehensive management modules are included in the codex.",
      },
      {
        q: "Can I access it from my browser?",
        a: "Yes, access is instant via the secure In-Web DRM Reading Vault.",
      },
    ],
  },
  {
    id: "course-ca-qbank",
    slug: "ca-foundation-smart-revision-question-bank",
    examBody: "ICAI",
    examLabel: "ICAI • Question Bank",
    title: "CA Foundation — Smart Revision Question Bank (Part 1 & 2)",
    description:
      "Official CA Foundation Paper 2 Smart Revision Question Bank (Part 1 & Part 2) with ICAI exam-oriented practice questions, RTPs, MTPs & 3-step suggested model answers.",
    priceLabel: "₹349",
    priceAmount: "₹349",
    pricePeriod: "one-time",
    mrpLabel: "₹699",
    unitsLabel: "2 Volumes",
    href: "/product/course-ca-qbank",
    visual: "ca-qbank",
    cardBgClass: "bg-gradient-to-b from-[#E6F8E9] to-[#D7F3DC]",
    borderClass: "border-[#C2EAC9]",
    badgeClass: "bg-white/85 text-[#1D6B37]",
    highlights: [
      "Part 1 & Part 2 Complete",
      "RTP, MTP & PYP Mapped",
      "3-Step Model Answers",
      "180-Day Digital Vault Access",
    ],
    syllabus: [
      "Part 1: Indian Contract Act & Sale of Goods Act Practice Sets",
      "Part 2: Partnership Act, LLP Act & Companies Act Practice Sets",
      "ICAI Past Examination, RTP & MTP Solved Case Problems",
    ],
    learnPoints: [
      "Structure descriptive legal answers to match ICAI evaluation sheets.",
      "Identify which statutory section governs 15-line narrative case problems.",
      "Practice chapter-wise high-weightage questions before exam day.",
    ],
    faqs: [
      {
        q: "Are both Part 1 and Part 2 included?",
        a: "Yes, both final volumes of the Smart Revision Question Bank are included.",
      },
      {
        q: "Are suggested answers provided?",
        a: "Yes, every question includes examiner-tested 3-step model answers.",
      },
    ],
  },
  {
    id: "sub-cseet-complete",
    slug: "cseet-business-laws-and-management-complete-access-pass",
    examBody: "ICSI",
    examLabel: "ICSI • Complete Pass",
    title: "CSEET Business Laws and Management Complete Access Pass",
    description:
      "Full-term digital vault access to all CSEET Business Laws & Management notes, visual flowcharts, MCQ practice banks, and in-web DRM reader.",
    priceLabel: "Full Access Pass",
    priceAmount: "₹99",
    pricePeriod: "/month",
    unitsLabel: "All Modules",
    href: "/product/sub-cseet-complete",
    visual: "cseet-pass",
    cardBgClass: "bg-gradient-to-b from-[#EEF2FF] to-[#E1E8FF]",
    borderClass: "border-[#CED9FF]",
    badgeClass: "bg-white/85 text-[#2E489E]",
    highlights: [
      "All CSEET Modules Unlocked",
      "Visual Summary Flowcharts",
      "MCQ Practice Bank",
      "Instant Digital Vault Access",
    ],
    syllabus: [
      "Complete CSEET Business Laws Statutory Notes",
      "All Management Lessons (7–10) Comprehensive Notes",
      "Chapter-wise MCQ Practice & Quick Revision Flowcharts",
    ],
    learnPoints: [
      "Prepare end-to-end for CSEET Legal Aptitude & Management in one place.",
      "Switch smoothly between comprehensive notes and quick-revision charts.",
    ],
    faqs: [
      {
        q: "When does access activate?",
        a: "Access activates immediately inside the In-Web Reading Vault.",
      },
    ],
  },
];

export const VAULT_SAMPLES: VaultSampleItem[] = [
  {
    id: "sample-contract-u1",
    title: "Unit 1: Nature of Contracts (Sample Notes)",
    actName: "Indian Contract Act, 1872",
    exam: "CA Foundation",
    badgeClass: "bg-[#D8EDFF] text-[#1E56A0]",
  },
  {
    id: "sample-soga-u1",
    title: "SOGA Unit 1: Formation of Contract of Sale",
    actName: "Sale of Goods Act, 1930",
    exam: "CA Foundation",
    badgeClass: "bg-[#DDF4DF] text-[#1D6B37]",
  },
  {
    id: "sample-cseet-l7",
    title: "Lesson 7: Introduction to Management",
    actName: "CSEET Business Management",
    exam: "CSEET",
    badgeClass: "bg-[#FFF0C9] text-[#9A6700]",
  },
  {
    id: "sample-qbank-p1",
    title: "Smart Revision Question Bank Part 1 (Sample)",
    actName: "RTP, MTP & PYP Model Answers",
    exam: "CA Foundation",
    badgeClass: "bg-[#E4E9FF] text-[#2E489E]",
  },
];
