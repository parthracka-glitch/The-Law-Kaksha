"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Scale, Landmark, ShieldCheck, FileText } from "lucide-react";
import type { CaseStudyCardItem } from "../data/caseStudies";

function getCategoryMeta(category: CaseStudyCardItem["category"]) {
  if (category === "Constitutional Law") {
    return {
      floatingIcon: Landmark,
      rightIcon: FileText,
      badgeBg: "bg-[#E2EEFF] text-[#1E56A0]",
      iconCircle: "bg-[#E6F2FF] text-[#1E56A0]",
    };
  }
  if (category === "Criminal Law") {
    return {
      floatingIcon: ShieldCheck,
      rightIcon: ShieldCheck,
      badgeBg: "bg-[#E2EEFF] text-[#1E56A0]",
      iconCircle: "bg-[#E6F2FF] text-[#1E56A0]",
    };
  }
  return {
    floatingIcon: Scale,
    rightIcon: FileText,
    badgeBg: "bg-[#E2EEFF] text-[#1E56A0]",
    iconCircle: "bg-[#E6F2FF] text-[#1E56A0]",
  };
}

export function CaseStudyHorizontalCard({
  item,
  index,
}: {
  item: CaseStudyCardItem;
  index: number;
}) {
  const meta = getCategoryMeta(item.category);
  const FloatingIcon = meta.floatingIcon;
  const RightIcon = meta.rightIcon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: "easeOut" }}
      className="group bg-white rounded-[22px] border border-[#DCEBFB] shadow-[0_12px_32px_-12px_rgba(16,35,71,0.1)] hover:shadow-[0_20px_42px_-12px_rgba(16,35,71,0.16)] hover:-translate-y-0.5 transition-all duration-200 p-4 sm:p-5"
    >
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-5">
        {/* LEFT SECTION: Rounded Thumbnail + Small Floating Legal Icon */}
        <div className="relative w-full md:w-[230px] lg:w-[250px] h-[165px] md:h-[145px] rounded-[16px] overflow-hidden bg-[#EAF5FF] shrink-0">
          <Image
            src={item.imageUrl}
            alt={item.title}
            fill
            sizes="(max-width: 768px) 100vw, 250px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/95 shadow-sm border border-[#E3EFFB] flex items-center justify-center text-[#1E56A0]"
          >
            <FloatingIcon className="w-4 h-4" />
          </div>
        </div>

        {/* MIDDLE SECTION: Badge + Citation + Summary + Read Link */}
        <div className="flex-1 min-w-0 flex flex-col justify-center py-1">
          <div>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-[11.5px] font-bold tracking-tight ${meta.badgeBg}`}
            >
              {item.badge}
            </span>
          </div>

          <h2 className="mt-2.5 font-heading text-[18px] sm:text-[20px] font-extrabold text-[#102347] leading-[1.25] tracking-tight group-hover:text-[#1E56A0] transition-colors">
            <Link href={item.href} className="focus:outline-none">
              {item.title}
            </Link>
          </h2>

          <p className="mt-2 text-[13.5px] sm:text-[14px] text-[#536A83] leading-[1.55] font-medium line-clamp-2">
            {item.description}
          </p>

          <div className="mt-3.5">
            <Link
              href={item.href}
              className="inline-flex items-center gap-1.5 text-[13.5px] font-extrabold text-[#102347] hover:text-[#1E56A0] transition-colors"
            >
              <span>Read Full Case Study</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* RIGHT SECTION: Subtle Vertical Divider + Rounded Category Icon + Category Name */}
        <div className="md:w-[155px] shrink-0 pt-3 md:pt-0 md:pl-5 border-t md:border-t-0 md:border-l border-[#E6F0FA] flex md:flex-col items-center justify-between md:justify-center gap-2 text-center">
          <div
            className={`w-11 h-11 rounded-2xl ${meta.iconCircle} flex items-center justify-center shrink-0`}
          >
            <RightIcon className="w-5 h-5" />
          </div>
          <span className="font-heading text-[12.5px] font-bold text-[#102347] leading-snug">
            {item.category}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
