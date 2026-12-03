export type CaseCategory = "all" | "Corporate Law" | "Constitutional Law" | "Criminal Law";

export interface CaseStudyCardItem {
  id: string;
  slug: string;
  title: string;
  category: Exclude<CaseCategory, "all">;
  badge: string;
  description: string;
  imageUrl: string;
  href: string;
}

export const DEFAULT_CASE_STUDIES: CaseStudyCardItem[] = [
  {
    id: "cs-salomon",
    slug: "salomon-v-salomon-co-ltd",
    title: "Salomon v. Salomon & Co. Ltd [1897] AC 22",
    category: "Corporate Law",
    badge: "Landmark Precedent",
    description:
      "The foundational English House of Lords decision establishing that an incorporated company has an independent corporate legal personality distinct from its members.",
    imageUrl: "/images/case-studies/corporate-court.jpg",
    href: "/case-studies/salomon-v-salomon-co-ltd",
  },
  {
    id: "cs-kesavananda",
    slug: "kesavananda-bharati-v-state-of-kerala",
    title: "Kesavananda Bharati v. State of Kerala [1973] 4 SCC 225",
    category: "Constitutional Law",
    badge: "Judicial Interpretation",
    description:
      "The landmark case that established the Basic Structure Doctrine of the Indian Constitution, limiting Parliament's amending power under Article 368.",
    imageUrl: "/images/case-studies/constitutional-gavel.jpg",
    href: "/case-studies/kesavananda-bharati-v-state-of-kerala",
  },
  {
    id: "cs-somnath-thapa",
    slug: "state-of-maharashtra-v-som-nath-thapa",
    title: "State of Maharashtra v. Som Nath Thapa [1998] 5 SCC 766",
    category: "Criminal Law",
    badge: "Criminal Law",
    description:
      "A significant judgment concerning the scope of criminal conspiracy and the interpretation of legal principles under criminal law.",
    imageUrl: "/images/case-studies/criminal-justice.jpg",
    href: "/case-studies/state-of-maharashtra-v-som-nath-thapa",
  },
];

export interface ApiCaseStudyPayload {
  id: string;
  slug?: string;
  title?: string;
  subject?: string;
  summary?: string;
  badge?: string;
}

export function inferCaseCategory(subject?: string, title?: string): Exclude<CaseCategory, "all"> {
  const combined = `${subject || ""} ${title || ""}`.toLowerCase();
  if (
    combined.includes("constitution") ||
    combined.includes("kesavananda") ||
    combined.includes("article") ||
    combined.includes("fundamental") ||
    combined.includes("writ")
  ) {
    return "Constitutional Law";
  }
  if (
    combined.includes("criminal") ||
    combined.includes("som nath") ||
    combined.includes("ipc") ||
    combined.includes("bns") ||
    combined.includes("conspiracy") ||
    combined.includes("section 138") ||
    combined.includes("dishonour")
  ) {
    return "Criminal Law";
  }
  return "Corporate Law";
}

export function mapApiCaseToCardItem(raw: ApiCaseStudyPayload): CaseStudyCardItem {
  const category = inferCaseCategory(raw.subject, raw.title);
  const slug = raw.slug || raw.id;
  const imageUrl =
    category === "Constitutional Law"
      ? "/images/case-studies/constitutional-gavel.jpg"
      : category === "Criminal Law"
      ? "/images/case-studies/criminal-justice.jpg"
      : "/images/case-studies/corporate-court.jpg";

  const defaultBadge =
    category === "Constitutional Law"
      ? "Judicial Interpretation"
      : category === "Criminal Law"
      ? "Criminal Law"
      : "Landmark Precedent";

  return {
    id: raw.id,
    slug,
    title: raw.title || "Landmark Judgment",
    category,
    badge: raw.badge || defaultBadge,
    description: raw.summary || "Detailed statutory analysis and judicial precedent.",
    imageUrl,
    href: `/case-studies/${slug}`,
  };
}
