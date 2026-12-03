"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { apiRequest } from "@/lib/api";
import { LANDING_CASE_STUDIES, type LandingCaseStudy } from "../data/caseStudies";
import { CaseStudyCard } from "./CaseStudyCard";

interface ApiCaseStudy {
  id: string;
  slug?: string;
  title?: string;
  subject?: string;
  summary?: string;
}

export function FreeCaseStudiesSection() {
  const [studies, setStudies] = useState<LandingCaseStudy[]>(LANDING_CASE_STUDIES);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ caseStudies?: ApiCaseStudy[]; cases?: ApiCaseStudy[] } | ApiCaseStudy[]>("/api/case-studies")
      .then((res) => {
        if (cancelled || !res.success || !res.data) return;
        const list = Array.isArray(res.data)
          ? res.data
          : res.data.caseStudies || res.data.cases || [];
        if (!Array.isArray(list) || list.length === 0) return;

        setStudies(
          list.slice(0, 3).map((item, idx) => {
            const theme = LANDING_CASE_STUDIES[idx % LANDING_CASE_STUDIES.length];
            const slug = item.slug || item.id;
            return {
              ...theme,
              id: item.id || theme.id,
              slug,
              category: item.subject ? item.subject.replace(/^The\s+/i, "").split(",")[0] : theme.category,
              title: item.title || theme.title,
              summary: item.summary || theme.summary,
              href: `/case-studies/${slug}`,
            };
          })
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <section
      id="free-case-studies"
      aria-labelledby="case-studies-heading"
      className="relative w-full bg-gradient-to-b from-[#EAF5FF] via-[#DCEEFF] to-[#EAF5FF] py-14 sm:py-18 lg:py-20 overflow-hidden"
    >
      {/* Subtle Sky Clouds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 w-72 h-72 rounded-full bg-white/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 w-72 h-72 rounded-full bg-white/45 blur-3xl"
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Introduction Row with Left Student + Center Copy + Right Scales & Books */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-4 mb-10 sm:mb-12">
          {/* Left 3D Student Reading Law Book */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="hidden lg:flex lg:col-span-3 justify-center select-none pointer-events-none"
          >
            <Image
              src="/images/hero/case-study-student.jpg"
              alt="3D cartoon law student reading an open law book"
              width={640}
              height={640}
              className="w-56 h-auto object-contain mix-blend-multiply drop-shadow-[0_14px_24px_rgba(16,35,71,0.12)]"
            />
          </motion.div>

          {/* Center Headline, Description & CTA */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="lg:col-span-6 text-center flex flex-col items-center"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 text-[#102347] text-[12.5px] font-bold tracking-tight shadow-xs mb-4">
              <BookOpen className="w-3.5 h-3.5 text-[#1E56A0]" />
              <span>Free Case Studies</span>
            </span>

            <h2
              id="case-studies-heading"
              className="font-heading font-extrabold text-[clamp(1.85rem,3.3vw,2.6rem)] leading-[1.15] tracking-[-0.02em] text-[#102347]"
            >
              Explore Real Case Studies
            </h2>

            <p className="mt-3 text-[15.5px] sm:text-[16px] text-[#536A83] leading-relaxed font-medium max-w-[500px]">
              Dive into curated case studies to understand legal concepts with
              practical examples for CA Foundation &amp; CSEET.
            </p>

            <div className="mt-6">
              <Button href="/case-studies" variant="primary" size="lg">
                <span>Browse All Case Studies</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>

          {/* Right Golden Scales of Justice & Stacked Law Books */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="hidden lg:flex lg:col-span-3 justify-center select-none pointer-events-none"
          >
            <svg
              viewBox="0 0 240 210"
              className="w-56 h-auto drop-shadow-[0_14px_24px_rgba(16,35,71,0.14)]"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="csGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFF0A8" />
                  <stop offset="50%" stopColor="#E9B23B" />
                  <stop offset="100%" stopColor="#A96E0E" />
                </linearGradient>
              </defs>

              {/* Stacked Law Books */}
              <rect x="26" y="156" width="188" height="28" rx="7" fill="#A66A43" />
              <rect x="40" y="161" width="160" height="18" rx="4" fill="#F5EFE3" />

              <rect x="38" y="128" width="164" height="28" rx="7" fill="#1F3E6E" />
              <rect x="52" y="133" width="136" height="18" rx="4" fill="#19335C" />
              <text x="120" y="147" textAnchor="middle" fill="#F7D57E" fontSize="13" fontWeight="800" fontFamily="Manrope, sans-serif">
                LAW
              </text>

              {/* Golden Scales of Justice */}
              <path d="M120 34V120" stroke="url(#csGold)" strokeWidth="6" strokeLinecap="round" />
              <ellipse cx="120" cy="123" rx="22" ry="6" fill="url(#csGold)" />
              <path d="M74 52Q120 42 166 52" stroke="url(#csGold)" strokeWidth="5.5" strokeLinecap="round" />
              <circle cx="120" cy="32" r="5" fill="#FFE68D" />
              <path d="M74 52L62 88M74 52L86 88" stroke="#D19426" strokeWidth="2.2" />
              <path d="M58 88C58 97 90 97 90 88H58Z" fill="url(#csGold)" />
              <path d="M166 52L154 88M166 52L178 88" stroke="#D19426" strokeWidth="2.2" />
              <path d="M150 88C150 97 182 97 182 88H150Z" fill="url(#csGold)" />
            </svg>
          </motion.div>
        </div>

        {/* Three Horizontal Case Study Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {studies.map((study, index) => (
            <CaseStudyCard key={study.id} item={study} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
