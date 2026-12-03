"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type {
  CourseIllustrationType,
  LandingCourseItem,
} from "../data/courses";

function Course3DIllustration({ type }: { type: CourseIllustrationType }) {
  if (type === "trophy") {
    return (
      <svg
        viewBox="0 0 140 130"
        className="w-28 h-28 sm:w-32 sm:h-32 drop-shadow-[0_12px_18px_rgba(16,35,71,0.12)]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="trophyGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF0A8" />
            <stop offset="45%" stopColor="#F5BD38" />
            <stop offset="100%" stopColor="#C48212" />
          </linearGradient>
          <linearGradient id="trophyShine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="trophyBase" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4E3524" />
            <stop offset="50%" stopColor="#7C5338" />
            <stop offset="100%" stopColor="#3B2618" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="70" cy="116" rx="34" ry="7" fill="#102347" fillOpacity="0.12" />

        {/* Sparkle Stars */}
        <path d="M26 32L29 25L32 32L39 35L32 38L29 45L26 38L19 35L26 32Z" fill="#78B8FF" />
        <circle cx="112" cy="28" r="4" fill="#FFD66B" />
        <circle cx="116" cy="58" r="2.8" fill="#78B8FF" />

        {/* Handles */}
        <path
          d="M42 36C27 36 24 54 34 64C39 69 45 70 48 70"
          stroke="url(#trophyGold)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M98 36C113 36 116 54 106 64C101 69 95 70 92 70"
          stroke="url(#trophyGold)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />

        {/* Cup Body */}
        <path
          d="M42 26H98V52C98 70 86 83 70 83C54 83 42 70 42 52V26Z"
          fill="url(#trophyGold)"
        />
        <ellipse cx="70" cy="26" rx="28" ry="6" fill="#FFE68D" />
        <path
          d="M50 32H62V62C55 58 50 50 50 40V32Z"
          fill="url(#trophyShine)"
        />

        {/* Stem & Base */}
        <rect x="64" y="81" width="12" height="15" rx="3" fill="url(#trophyGold)" />
        <ellipse cx="70" cy="96" rx="18" ry="5" fill="#E8A825" />
        <rect x="46" y="99" width="48" height="14" rx="5" fill="url(#trophyBase)" />
        <rect x="57" y="103" width="26" height="5" rx="2.5" fill="#F5C75B" />
      </svg>
    );
  }

  if (type === "scales") {
    return (
      <svg
        viewBox="0 0 140 130"
        className="w-28 h-28 sm:w-32 sm:h-32 drop-shadow-[0_12px_18px_rgba(16,35,71,0.12)]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="scaleGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF0A8" />
            <stop offset="45%" stopColor="#EBB035" />
            <stop offset="100%" stopColor="#A96E0E" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="70" cy="116" rx="38" ry="7" fill="#102347" fillOpacity="0.12" />

        {/* Central Pillar & Pedestal */}
        <path d="M70 22V104" stroke="url(#scaleGold)" strokeWidth="7" strokeLinecap="round" />
        <circle cx="70" cy="20" r="6" fill="#FFE68D" />
        <ellipse cx="70" cy="107" rx="24" ry="7" fill="url(#scaleGold)" />
        <ellipse cx="70" cy="103" rx="16" ry="4.5" fill="#FFE68D" />

        {/* Crossbar */}
        <path
          d="M28 38Q70 28 112 38"
          stroke="url(#scaleGold)"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Left Chains & Pan */}
        <path d="M28 38L16 74M28 38L40 74" stroke="#CE9020" strokeWidth="2.4" />
        <path d="M12 74C12 84 44 84 44 74H12Z" fill="url(#scaleGold)" />
        <ellipse cx="28" cy="74" rx="16" ry="3.5" fill="#FFE99B" />

        {/* Right Chains & Pan */}
        <path d="M112 38L100 74M112 38L124 74" stroke="#CE9020" strokeWidth="2.4" />
        <path d="M96 74C96 84 128 84 128 74H96Z" fill="url(#scaleGold)" />
        <ellipse cx="112" cy="74" rx="16" ry="3.5" fill="#FFE99B" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 140 130"
      className="w-28 h-28 sm:w-32 sm:h-32 drop-shadow-[0_12px_18px_rgba(16,35,71,0.12)]"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="woodHead" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B87648" />
          <stop offset="55%" stopColor="#8A4F28" />
          <stop offset="100%" stopColor="#5C3014" />
        </linearGradient>
        <linearGradient id="gavelGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="50%" stopColor="#E9B23B" />
          <stop offset="100%" stopColor="#B67A14" />
        </linearGradient>
      </defs>

      {/* Ground Shadow */}
      <ellipse cx="70" cy="116" rx="40" ry="7" fill="#102347" fillOpacity="0.12" />

      {/* Sound Block */}
      <rect x="44" y="96" width="56" height="14" rx="7" fill="url(#woodHead)" />
      <ellipse cx="72" cy="96" rx="28" ry="6" fill="#A8693D" />

      {/* Angled Gavel */}
      <g transform="translate(22, 16) rotate(-28 50 50)">
        {/* Handle */}
        <rect x="46" y="42" width="12" height="58" rx="6" fill="url(#woodHead)" />
        {/* Hammer Head */}
        <rect x="24" y="20" width="56" height="26" rx="8" fill="url(#woodHead)" />
        {/* Brass Bands */}
        <rect x="26" y="19" width="8" height="28" rx="3" fill="url(#gavelGold)" />
        <rect x="70" y="19" width="8" height="28" rx="3" fill="url(#gavelGold)" />
        <rect x="46" y="19" width="12" height="28" rx="2" fill="url(#gavelGold)" fillOpacity="0.85" />
      </g>
    </svg>
  );
}

interface CourseCardProps {
  course: LandingCourseItem;
  index: number;
}

export function CourseCard({ course, index }: CourseCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: "easeOut" }}
    >
      <Link
        href={course.href}
        className={`group flex flex-col items-center text-center rounded-[24px] border ${course.borderClass} ${course.cardBgClass} px-4 py-6 sm:px-5 sm:py-7 shadow-[0_14px_34px_-10px_rgba(16,35,71,0.12)] hover:shadow-[0_22px_42px_-10px_rgba(16,35,71,0.18)] hover:-translate-y-1.5 transition-all duration-300 h-full`}
      >
        {/* 3D Illustration */}
        <div className="mb-3 transition-transform duration-300 group-hover:scale-105">
          <Course3DIllustration type={course.illustration} />
        </div>

        {/* Title */}
        <h3 className="font-heading text-[18px] font-extrabold text-[#102347] tracking-tight leading-snug">
          {course.title}
        </h3>

        {/* Tagline */}
        <p className="mt-1 text-[12.5px] font-medium text-[#536A83] leading-snug">
          {course.tagline}
        </p>

        {/* Circular White Arrow Control */}
        <div className="mt-4 w-9 h-9 rounded-full bg-white text-[#102347] shadow-[0_6px_14px_rgba(16,35,71,0.1)] flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:scale-105">
          <ArrowRight className="w-4 h-4 stroke-[2.25]" />
        </div>
      </Link>
    </motion.div>
  );
}
