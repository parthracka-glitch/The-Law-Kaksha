"use client";

import React from "react";
import { Scale, Briefcase, Gavel, Landmark } from "lucide-react";
import type { CaseCategory } from "../data/caseStudies";

const CATEGORIES: {
  id: CaseCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "all", label: "All Cases", icon: Scale },
  { id: "Corporate Law", label: "Corporate Law", icon: Briefcase },
  { id: "Constitutional Law", label: "Constitutional Law", icon: Gavel },
  { id: "Criminal Law", label: "Criminal Law", icon: Landmark },
];

export function CaseStudiesCategoryBar({
  selectedCategory,
  onSelectCategory,
}: {
  selectedCategory: CaseCategory;
  onSelectCategory: (category: CaseCategory) => void;
}) {
  return (
    <div className="relative z-20 max-w-[920px] mx-auto px-4 sm:px-6 -mt-8 mb-8 sm:mb-10">
      <div
        role="tablist"
        aria-label="Case Study Categories"
        className="bg-white/95 backdrop-blur-md rounded-[22px] sm:rounded-full p-2 shadow-[0_14px_34px_-10px_rgba(16,35,71,0.12)] border border-[#E3EFFB] grid grid-cols-2 sm:flex items-center sm:justify-between gap-1.5"
      >
        {CATEGORIES.map((cat, index) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;
          return (
            <React.Fragment key={cat.id}>
              <button
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectCategory(cat.id)}
                className={`min-h-[44px] flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-2xl sm:rounded-full text-[13px] sm:text-[14px] transition-all duration-200 cursor-pointer sm:flex-1 ${
                  isSelected
                    ? "bg-[#D8EDFF] text-[#102347] font-bold shadow-2xs"
                    : "text-[#3E5773] hover:text-[#102347] hover:bg-[#F3F9FF] font-semibold"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 text-[#1E56A0]" />
                <span>{cat.label}</span>
              </button>
              {index < CATEGORIES.length - 1 && (
                <span
                  aria-hidden="true"
                  className="hidden sm:block w-px h-5 bg-[#E3EFFB] shrink-0"
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
