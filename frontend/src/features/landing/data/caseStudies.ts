export type CaseStudyVisual = "courthouse" | "gavel" | "contract";

export interface LandingCaseStudy {
  id: string;
  slug: string;
  category: string;
  title: string;
  summary: string;
  href: string;
  visual: CaseStudyVisual;
  badgeClass: string;
  blobColor: string;
}

export const LANDING_CASE_STUDIES: LandingCaseStudy[] = [
  {
    id: "cs-salomon",
    slug: "salomon-v-salomon-co-ltd",
    category: "Companies Act",
    title: "Salomon v. Salomon & Co.",
    summary:
      "Foundational ruling establishing that an incorporated company has an independent legal personality.",
    href: "/case-studies/salomon-v-salomon-co-ltd",
    visual: "courthouse",
    badgeClass: "bg-[#D8EDFF] text-[#1E56A0]",
    blobColor: "#E3F1FF",
  },
  {
    id: "cs-mohoribibee",
    slug: "mohoribibee-v-dharmodas-ghose",
    category: "Contract Act",
    title: "Mohoribibee v. Dharmodas",
    summary:
      "Landmark Privy Council ruling establishing that a minor's agreement is void ab initio under Section 11.",
    href: "/case-studies/mohoribibee-v-dharmodas-ghose",
    visual: "gavel",
    badgeClass: "bg-[#FFF0C9] text-[#9A6700]",
    blobColor: "#FFF5D8",
  },
  {
    id: "cs-carlill",
    slug: "carlill-v-carbolic-smoke-ball-co",
    category: "Contract Act",
    title: "Carlill v. Carbolic Smoke Ball",
    summary:
      "Landmark decision establishing that a general offer can be accepted through performance of conditions.",
    href: "/case-studies/carlill-v-carbolic-smoke-ball-co",
    visual: "contract",
    badgeClass: "bg-[#DDF4DF] text-[#1D6B37]",
    blobColor: "#E4F7E6",
  },
];
