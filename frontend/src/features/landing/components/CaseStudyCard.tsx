"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type {
  CaseStudyVisual,
  LandingCaseStudy,
} from "../data/caseStudies";

function CaseStudy3DVisual({
  visual,
  blobColor,
}: {
  visual: CaseStudyVisual;
  blobColor: string;
}) {
  if (visual === "courthouse") {
    return (
      <svg viewBox="0 0 140 140" className="w-28 h-28 sm:w-32 sm:h-32" fill="none" aria-hidden="true">
        <path
          d="M28 76C22 44 46 20 78 24C112 28 128 56 122 86C116 116 84 128 56 120C32 112 32 96 28 76Z"
          fill={blobColor}
        />
        <rect x="69" y="18" width="2.5" height="12" fill="#D49B35" />
        <path d="M46 58C46 40 57 30 70 30C83 30 94 40 94 58H46Z" fill="#E9B89B" stroke="#FFFFFF" strokeWidth="1.5" />
        <rect x="42" y="58" width="56" height="12" rx="2" fill="#F9EFE8" />
        <rect x="28" y="74" width="84" height="44" rx="4" fill="#F2D7C8" />
        <polygon points="36,76 70,58 104,76" fill="#FFFFFF" />
        {[46, 58, 70, 82, 94].map((x) => (
          <rect key={x} x={x - 3} y="76" width="6" height="36" rx="2" fill="#FFFFFF" />
        ))}
        <rect x="24" y="112" width="92" height="8" rx="4" fill="#8BC47A" />
      </svg>
    );
  }

  if (visual === "gavel") {
    return (
      <svg viewBox="0 0 140 140" className="w-28 h-28 sm:w-32 sm:h-32" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="csGavelWood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#B87648" />
            <stop offset="100%" stopColor="#653618" />
          </linearGradient>
          <linearGradient id="csGavelGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF0A8" />
            <stop offset="100%" stopColor="#C48212" />
          </linearGradient>
        </defs>
        <path
          d="M26 70C20 40 46 22 76 26C108 30 124 58 118 88C112 114 82 126 54 118C32 112 30 92 26 70Z"
          fill={blobColor}
        />
        <ellipse cx="70" cy="112" rx="38" ry="10" fill="url(#csGavelWood)" />
        <ellipse cx="70" cy="108" rx="34" ry="7" fill="#A9693E" />
        <g transform="translate(30, 18) rotate(-26 45 45)">
          <rect x="44" y="42" width="11" height="58" rx="5.5" fill="url(#csGavelWood)" />
          <rect x="22" y="20" width="54" height="26" rx="8" fill="url(#csGavelWood)" />
          <rect x="25" y="19" width="8" height="28" rx="3" fill="url(#csGavelGold)" />
          <rect x="65" y="19" width="8" height="28" rx="3" fill="url(#csGavelGold)" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 140 140" className="w-28 h-28 sm:w-32 sm:h-32" fill="none" aria-hidden="true">
      <path
        d="M24 72C18 42 46 22 78 26C110 30 126 58 120 88C114 116 82 126 54 118C30 112 28 94 24 72Z"
        fill={blobColor}
      />
      {/* Contract Sheet */}
      <g transform="translate(34, 24) rotate(-6)">
        <rect x="0" y="0" width="64" height="84" rx="8" fill="#FFFFFF" stroke="#DCE8F5" strokeWidth="1.5" />
        <text x="32" y="18" textAnchor="middle" fill="#102347" fontSize="7.5" fontWeight="800" fontFamily="Manrope, sans-serif">
          CONTRACT
        </text>
        <line x1="12" y1="30" x2="52" y2="30" stroke="#CBD8E6" strokeWidth="3" strokeLinecap="round" />
        <line x1="12" y1="39" x2="52" y2="39" stroke="#CBD8E6" strokeWidth="3" strokeLinecap="round" />
        <line x1="12" y1="48" x2="44" y2="48" stroke="#CBD8E6" strokeWidth="3" strokeLinecap="round" />
        <line x1="12" y1="57" x2="48" y2="57" stroke="#CBD8E6" strokeWidth="3" strokeLinecap="round" />
        <path d="M12 72Q22 65 30 72T46 70" stroke="#3D7BD9" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      {/* Fountain Pen */}
      <g transform="translate(96, 36) rotate(22)">
        <rect x="0" y="0" width="9" height="54" rx="4.5" fill="#1C293D" />
        <rect x="1" y="10" width="7" height="4" fill="#F2C24B" />
        <polygon points="2,54 7,54 4.5,64" fill="#F2C24B" />
      </g>
    </svg>
  );
}

interface CaseStudyCardProps {
  item: LandingCaseStudy;
  index: number;
}

export function CaseStudyCard({ item, index }: CaseStudyCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: "easeOut" }}
      className="h-full"
    >
      <Link
        href={item.href}
        className="group flex items-center justify-between gap-3 bg-white rounded-[24px] p-5 sm:p-6 border border-[#EBF3FC] shadow-[0_14px_34px_-10px_rgba(16,35,71,0.09)] hover:shadow-[0_22px_42px_-10px_rgba(16,35,71,0.16)] hover:-translate-y-1 transition-all duration-250 h-full"
      >
        {/* Left Text Column */}
        <div className="flex flex-col justify-between h-full min-w-0 flex-1">
          <div>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-tight ${item.badgeClass}`}
            >
              {item.category}
            </span>

            <h3 className="mt-3 font-heading text-[17.5px] sm:text-[18.5px] font-extrabold text-[#102347] leading-[1.22] tracking-tight">
              {item.title}
            </h3>

            <p className="mt-2 text-[12.5px] text-[#536A83] leading-[1.55] font-medium line-clamp-3">
              {item.summary}
            </p>
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#102347] group-hover:text-[#1E56A0] transition-colors">
            <span>Read Case Study</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </div>
        </div>

        {/* Right 3D Illustration */}
        <div className="shrink-0 transition-transform duration-300 group-hover:scale-105">
          <CaseStudy3DVisual visual={item.visual} blobColor={item.blobColor} />
        </div>
      </Link>
    </motion.div>
  );
}
