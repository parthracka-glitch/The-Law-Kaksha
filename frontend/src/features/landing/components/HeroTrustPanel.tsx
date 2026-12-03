"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Scale,
  GraduationCap,
  BookOpenCheck,
  GitBranch,
  Plus,
} from "lucide-react";
import { FloatingCard } from "@/components/ui/FloatingCard";

const FOUNDATION_CATEGORIES = [
  {
    title: "CA Foundation",
    subtitle: "Business Laws",
    href: "/product/course-ca-foundation",
    icon: Scale,
    badgeBg: "bg-[#D8EDFF]",
    iconColor: "text-[#1E56A0]",
  },
  {
    title: "CSEET",
    subtitle: "Legal & Mgmt",
    href: "/product/course-cseet",
    icon: GraduationCap,
    badgeBg: "bg-[#E4E9FF]",
    iconColor: "text-[#2E489E]",
  },
  {
    title: "Question Bank",
    subtitle: "RTP, MTP & PYP",
    href: "/product/course-ca-qbank",
    icon: BookOpenCheck,
    badgeBg: "bg-[#FFF0C9]",
    iconColor: "text-[#9A6700]",
  },
  {
    title: "LDR Charts",
    subtitle: "Mindmaps",
    href: "/courses?track=mindmaps",
    icon: GitBranch,
    badgeBg: "bg-[#DDF4DF]",
    iconColor: "text-[#1D6B37]",
  },
  {
    title: "Case Studies",
    subtitle: "Bare Acts",
    href: "/case-studies",
    icon: Plus,
    badgeBg: "bg-[#EEF4FA]",
    iconColor: "text-[#102347]",
  },
];

export function HeroTrustPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.3, ease: "easeOut" }}
      className="relative z-30 max-w-[1040px] mx-auto mt-4 sm:mt-6 lg:mt-2 px-2 sm:px-0"
    >
      <FloatingCard className="rounded-[24px] lg:rounded-full px-5 py-4 sm:px-7 sm:py-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 items-center gap-4 lg:gap-0 lg:divide-x lg:divide-[#E6EFF8]">
          {/* Left Anchor Block */}
          <div className="lg:col-span-3 flex items-center gap-3.5 lg:pr-5">
            <div className="w-11 h-11 rounded-2xl bg-[#D8EDFF] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-[#1E56A0]" />
            </div>
            <div>
              <p className="text-[12px] font-semibold text-[#536A83] leading-tight">
                Dedicated to
              </p>
              <p className="font-heading text-[15px] font-extrabold text-[#102347] leading-snug">
                CA &amp; CSEET Aspirants
              </p>
            </div>
          </div>

          {/* Category Items */}
          <div className="sm:col-span-2 lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-0 lg:pl-4 lg:divide-x lg:divide-[#E6EFF8]">
            {FOUNDATION_CATEGORIES.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group last:col-span-2 sm:last:col-span-1 flex flex-col items-center justify-center text-center px-2 py-2 rounded-2xl hover:bg-[#F4FAFF] transition-colors"
                >
                  <div
                    className={`w-10 h-10 rounded-2xl ${item.badgeBg} flex items-center justify-center mb-1.5 transition-transform duration-200 group-hover:-translate-y-0.5`}
                  >
                    <Icon className={`w-5 h-5 ${item.iconColor}`} />
                  </div>
                  <span className="font-heading text-[13.5px] font-bold text-[#102347] leading-tight">
                    {item.title}
                  </span>
                  <span className="text-[11px] font-medium text-[#536A83] mt-0.5">
                    {item.subtitle}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </FloatingCard>
    </motion.div>
  );
}
