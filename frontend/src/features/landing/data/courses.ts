export type CourseIllustrationType = "trophy" | "scales" | "gavel";

export interface LandingCourseItem {
  id: string;
  title: string;
  tagline: string;
  href: string;
  illustration: CourseIllustrationType;
  cardBgClass: string;
  borderClass: string;
}

export const LANDING_COURSES: LandingCourseItem[] = [
  {
    id: "ca-foundation",
    title: "CA Foundation",
    tagline: "Business Laws Codex",
    href: "/product/course-ca-foundation",
    illustration: "trophy",
    cardBgClass: "bg-gradient-to-b from-[#E3F1FF] to-[#D4EAFF]",
    borderClass: "border-[#C5E2FF]",
  },
  {
    id: "cseet",
    title: "CSEET",
    tagline: "Legal & Management",
    href: "/product/course-cseet",
    illustration: "scales",
    cardBgClass: "bg-gradient-to-b from-[#FFF6DA] to-[#FFEDC2]",
    borderClass: "border-[#F9E3A6]",
  },
  {
    id: "question-bank",
    title: "Question Bank",
    tagline: "RTP, MTP & PYP Sets",
    href: "/product/course-ca-qbank",
    illustration: "gavel",
    cardBgClass: "bg-gradient-to-b from-[#E5F8E8] to-[#D6F2DB]",
    borderClass: "border-[#C1E9C8]",
  },
];
