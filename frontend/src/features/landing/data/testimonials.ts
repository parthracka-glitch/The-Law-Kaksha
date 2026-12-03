export interface StudentTestimonial {
  id: string;
  name: string;
  initials: string;
  designation: string;
  quote: string;
  rating: number;
  avatarUrl?: string;
  avatarBgClass: string;
}

export const STUDENT_TESTIMONIALS: StudentTestimonial[] = [
  {
    id: "rohan-v",
    name: "Rohan V.",
    initials: "RV",
    designation: "88 Marks in Business Laws • CA Foundation",
    quote:
      "The step-by-step case study decoding for Indian Contract Act and Sale of Goods Act is brilliant. The weekly case studies taught me how ICAI evaluators award marks.",
    rating: 5,
    avatarBgClass: "bg-[#D8EDFF] text-[#1E56A0]",
  },
  {
    id: "pooja-s",
    name: "Pooja S.",
    initials: "PS",
    designation: "CSEET Cleared • 1st Attempt",
    quote:
      "The weekly 30-question MCQ tests with instant scoring and detailed explanations made Business Law and Management my strongest section. Crisp and exam-focused.",
    rating: 5,
    avatarBgClass: "bg-[#FFF0C9] text-[#9A6700]",
  },
  {
    id: "ananya-m",
    name: "Ananya M.",
    initials: "AM",
    designation: "84 Marks in Paper 2 • CA Foundation",
    quote:
      "The Partnership Act 3-unit notes and Section 16(1) model answers made all the difference. I revised all 7 chapters in 1.5 days using the LDR bookmarks.",
    rating: 5,
    avatarBgClass: "bg-[#DDF4DF] text-[#1D6B37]",
  },
  {
    id: "karan-d",
    name: "Karan D.",
    initials: "KD",
    designation: "CSEET Law & Mgt Student",
    quote:
      "The chapter-wise MCQ bank and visual summary flowcharts for Negotiable Instruments Act and Companies Act helped me recall provisions instantly in the exam.",
    rating: 5,
    avatarBgClass: "bg-[#E4E9FF] text-[#2E489E]",
  },
];
