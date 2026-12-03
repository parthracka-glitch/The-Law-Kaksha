"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { apiRequest } from "@/lib/api";
import { Footer } from "@/features/landing/components/Footer";
import { FloatingWhatsAppSupport } from "@/components/FloatingWhatsAppSupport";
import { CaseStudiesHero } from "@/features/case-studies/components/CaseStudiesHero";
import { CaseStudiesCategoryBar } from "@/features/case-studies/components/CaseStudiesCategoryBar";
import { CaseStudyHorizontalCard } from "@/features/case-studies/components/CaseStudyHorizontalCard";
import { CaseStudiesCTASection } from "@/features/case-studies/components/CaseStudiesCTASection";
import {
  DEFAULT_CASE_STUDIES,
  mapApiCaseToCardItem,
  type ApiCaseStudyPayload,
  type CaseCategory,
  type CaseStudyCardItem,
} from "@/features/case-studies/data/caseStudies";

export default function CaseStudiesDirectoryPage() {
  const [selectedCategory, setSelectedCategory] = useState<CaseCategory>("all");
  const [liveCases, setLiveCases] = useState<CaseStudyCardItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    async function loadCases() {
      try {
        const res = await apiRequest<
          { caseStudies?: ApiCaseStudyPayload[]; cases?: ApiCaseStudyPayload[] } | ApiCaseStudyPayload[]
        >("/api/case-studies");
        if (!isMounted || !res.success || !res.data) return;
        const rawList = Array.isArray(res.data)
          ? res.data
          : res.data.caseStudies || res.data.cases || [];
        if (Array.isArray(rawList) && rawList.length > 0) {
          setLiveCases(rawList.map(mapApiCaseToCardItem));
        }
      } catch {
        // Fallback smoothly to DEFAULT_CASE_STUDIES
      }
    }
    loadCases();
    return () => {
      isMounted = false;
    };
  }, []);

  // Merge flagship cases with live backend case studies without duplicates
  const allCases = useMemo(() => {
    const merged = [...DEFAULT_CASE_STUDIES];
    const seenSlugs = new Set(merged.map((c) => c.slug.toLowerCase()));
    for (const item of liveCases) {
      if (!seenSlugs.has(item.slug.toLowerCase())) {
        merged.push(item);
        seenSlugs.add(item.slug.toLowerCase());
      }
    }
    return merged;
  }, [liveCases]);

  const filteredCases = useMemo(() => {
    if (selectedCategory === "all") return allCases;
    return allCases.filter((c) => c.category === selectedCategory);
  }, [allCases, selectedCategory]);

  const handleExploreAll = () => {
    setSelectedCategory("all");
    const listEl = document.getElementById("case-studies-list");
    if (listEl) {
      listEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F6FAFF] text-[#102347] flex flex-col antialiased selection:bg-[#D8EDFF] selection:text-[#102347]">
      {/* 1. Sky-Blue Hero Section with Shared Floating Pill Navbar */}
      <CaseStudiesHero />

      {/* 2. Floating Rounded Category Filter Bar */}
      <CaseStudiesCategoryBar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* 3. Horizontal Case Studies Listing Section */}
      <main id="case-studies-list" className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-4 sm:space-y-5"
          >
            {filteredCases.map((item, idx) => (
              <CaseStudyHorizontalCard key={item.id} item={item} index={idx} />
            ))}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 4. Wide Pastel Blue CTA Banner */}
      <CaseStudiesCTASection onExploreAll={handleExploreAll} />

      {/* 5. Shared Homepage Footer */}
      <Footer />

      {/* 6. Floating Academic Support */}
      <FloatingWhatsAppSupport />
    </div>
  );
}
