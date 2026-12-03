import type { LucideIcon } from "lucide-react";
import {
  Target,
  BookOpenCheck,
  ClipboardCheck,
  Headset,
} from "lucide-react";

export interface WhyChooseFeatureItem {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const WHY_CHOOSE_FEATURES: WhyChooseFeatureItem[] = [
  {
    id: "bare-act-precision",
    title: "Bare Act Precision",
    description: "CA Foundation & CSEET aligned",
    icon: Target,
  },
  {
    id: "digital-codex",
    title: "Structured Notes",
    description: "Mindmaps & LDR Flowcharts",
    icon: BookOpenCheck,
  },
  {
    id: "regular-practice",
    title: "Exam-Style Practice",
    description: "RTP, MTP & PYP Question Bank",
    icon: ClipboardCheck,
  },
  {
    id: "student-support",
    title: "Doubt Support",
    description: "Always Here for You",
    icon: Headset,
  },
];
