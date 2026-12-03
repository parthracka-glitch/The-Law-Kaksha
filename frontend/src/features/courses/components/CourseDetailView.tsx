"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Home,
  Lock,
  PlayCircle,
  Star,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CATALOG_COURSES, type CatalogCourse } from "../data/catalog";
import { CourseCard3DVisual } from "./CourseCatalogIllustration";
import { HeroIllustration } from "@/features/landing/components/HeroIllustration";
import { ReadingVaultSection } from "./ReadingVaultSection";

type DetailTab = "about" | "syllabus" | "learn" | "faqs";

export interface CourseDetailViewProps {
  course: CatalogCourse;
  isComingSoon?: boolean;
  onEnrollNow?: () => void;
  onAddToCart?: () => void;
  onOpenSample?: () => void;
}

export function CourseDetailView({
  course,
  isComingSoon = false,
  onEnrollNow,
  onAddToCart,
  onOpenSample,
}: CourseDetailViewProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>("about");
  const relatedCourses = CATALOG_COURSES.filter((c) => c.id !== course.id).slice(0, 3);

  const tabs: { id: DetailTab; label: string }[] = [
    { id: "about", label: "About Course" },
    { id: "syllabus", label: "Syllabus" },
    { id: "learn", label: "What You'll Learn" },
    { id: "faqs", label: "FAQs" },
  ];

  return (
    <>
      {/* HERO SECTION */}
      <section className="relative w-full bg-gradient-to-b from-[#98CEFC] via-[#D2E9FF] to-[#EAF5FF] pt-6 pb-20 sm:pb-24 overflow-hidden">
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-sm border border-white text-[12px] font-semibold text-[#536A83] shadow-2xs mb-6"
          >
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#102347]">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#90A6BE]" />
            <Link href="/courses" className="hover:text-[#102347]">
              Courses
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#90A6BE]" />
            <span className="text-[#102347] font-bold truncate max-w-[220px] sm:max-w-none">
              {course.title}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            {/* Left Info */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6"
            >
              <div className="inline-flex items-center gap-2.5 mb-4">
                <span className="px-3.5 py-1 rounded-full bg-white/85 text-[#1E56A0] text-[11.5px] font-extrabold tracking-wide uppercase shadow-2xs">
                  {course.examLabel}
                </span>
                <span className="text-[12.5px] font-bold text-[#536A83]">
                  | {course.unitsLabel}
                </span>
              </div>

              <h1 className="font-heading font-extrabold text-[clamp(2rem,4vw,3.1rem)] leading-[1.1] tracking-[-0.025em] text-[#102347]">
                {course.title}
              </h1>

              <p className="mt-4 text-[15.5px] sm:text-[16.5px] text-[#536A83] leading-[1.6] font-medium max-w-[520px]">
                {course.description}
              </p>

              <div className="mt-7">
                <Button href="#enroll-panel" variant="primary" size="lg">
                  <span>Start Learning Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>

            {/* Right 3D Law Student Characters + Courthouse Composition */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-6 flex justify-center lg:justify-end"
            >
              <div className="relative w-full max-w-[540px]">
                <HeroIllustration />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FLOATING WHITE DETAILS & ENROLLMENT PANEL */}
      <section
        id="enroll-panel"
        className="relative z-20 max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16 pb-16"
      >
        <div className="bg-white rounded-[28px] sm:rounded-[34px] border border-[#E5F0FB] shadow-[0_22px_54px_-12px_rgba(16,35,71,0.14)] p-5 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Sidebar: Course Highlights */}
            <div className="lg:col-span-3 bg-[#F4F9FF] rounded-[24px] p-5 border border-[#E3EFFB] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 font-heading text-[16px] font-extrabold text-[#102347] mb-5">
                  <Star className="w-5 h-5 text-[#2E6FD8] fill-[#2E6FD8]" />
                  <span>Course Highlights</span>
                </div>

                <ul className="space-y-3.5">
                  {course.highlights.map((item, idx) => {
                    const Icons = [PlayCircle, GraduationCap, BookOpen, CheckCircle2];
                    const Icon = Icons[idx % Icons.length];
                    return (
                      <li key={item} className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#D8EDFF] text-[#1E56A0] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-[13px] font-bold text-[#102347] leading-snug">
                          {item}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Subtle Golden Scales Accent */}
              <div className="mt-6 pt-4 flex justify-center opacity-90">
                <svg viewBox="0 0 90 70" className="w-20 h-16" fill="none" aria-hidden="true">
                  <path d="M45 8V60M28 62H62M18 22Q45 14 72 22" stroke="#E8AE35" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M18 22L11 42H25L18 22ZM72 22L65 42H79L72 22Z" fill="#F8D26A" />
                </svg>
              </div>
            </div>

            {/* Center: Tabs & Course Details */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                {/* Pill Tabs */}
                <div className="flex flex-wrap items-center gap-2 mb-6">
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-2 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
                          isActive
                            ? "bg-[#102347] text-white shadow-xs"
                            : "bg-[#F3F8FE] text-[#536A83] hover:text-[#102347]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {activeTab === "about" && (
                  <div>
                    <h2 className="font-heading text-[20px] font-extrabold text-[#102347]">
                      About This Course
                    </h2>
                    <p className="mt-3 text-[14.5px] text-[#536A83] leading-[1.65] font-medium">
                      {course.description}
                    </p>
                  </div>
                )}

                {activeTab === "syllabus" && (
                  <div>
                    <h2 className="font-heading text-[20px] font-extrabold text-[#102347]">
                      Course Syllabus
                    </h2>
                    <ul className="mt-3 space-y-2.5">
                      {course.syllabus.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[14px] text-[#536A83] font-medium"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#1E56A0] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === "learn" && (
                  <div>
                    <h2 className="font-heading text-[20px] font-extrabold text-[#102347]">
                      What You&apos;ll Learn
                    </h2>
                    <ul className="mt-3 space-y-2.5">
                      {course.learnPoints.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-[14px] text-[#536A83] font-medium"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#1D6B37] shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === "faqs" && (
                  <div className="space-y-4">
                    <h2 className="font-heading text-[20px] font-extrabold text-[#102347]">
                      Frequently Asked Questions
                    </h2>
                    {course.faqs.map((faq) => (
                      <div key={faq.q} className="p-3.5 rounded-2xl bg-[#F6FAFF]">
                        <div className="font-heading text-[13.5px] font-bold text-[#102347]">
                          {faq.q}
                        </div>
                        <p className="text-[13px] text-[#536A83] mt-1">{faq.a}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Callout Pill */}
              <div className="mt-7 flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#EDF6FF] border border-[#D8EDFF]">
                <div className="w-8 h-8 rounded-full bg-white text-[#1E56A0] flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4" />
                </div>
                <span className="font-heading text-[13.5px] font-bold text-[#102347]">
                  Perfect for {course.examBody === "ICSI" ? "CSEET" : "CA Foundation"} Aspirants
                </span>
              </div>
            </div>

            {/* Right Sidebar: Pricing & Enrollment */}
            <div className="lg:col-span-3 bg-[#F8FBFF] rounded-[24px] p-5 border border-[#E5F0FB] flex flex-col justify-between">
              <div>
                <h3 className="font-heading text-[17px] font-extrabold text-[#102347]">
                  Get Started
                </h3>
                <p className="text-[12px] text-[#536A83] font-medium mt-0.5">
                  Begin your learning journey today.
                </p>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-heading text-[30px] font-extrabold text-[#102347]">
                    {course.priceAmount}
                  </span>
                  <span className="text-[13px] font-semibold text-[#536A83]">
                    {course.pricePeriod}
                  </span>
                </div>

                <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-white border border-[#DCEAF9] text-[12.5px] font-semibold text-[#102347]">
                  In-Web DRM Codex
                </div>

                <div className="mt-3 p-3.5 rounded-2xl bg-[#E8F3FF] border border-[#D4E7FC] flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-[#1E56A0] shrink-0 mt-0.5" />
                  <div className="text-[11.5px] text-[#536A83] leading-snug">
                    <div className="font-bold text-[#102347]">
                      In-Web DRM Codex
                    </div>
                    Instant Digital Vault &bull; Online Browser Reading
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                {onEnrollNow ? (
                  <Button
                    type="button"
                    onClick={onEnrollNow}
                    disabled={isComingSoon}
                    variant="primary"
                    size="lg"
                    className="w-full"
                  >
                    <span>{isComingSoon ? "Coming Soon" : "Enroll Now"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button href="/courses#reading-vault" variant="primary" size="lg" className="w-full">
                    <span>Enroll Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                )}

                {onAddToCart && !isComingSoon && (
                  <Button
                    type="button"
                    onClick={onAddToCart}
                    variant="secondary"
                    size="md"
                    className="w-full"
                  >
                    <span>Add to Cart</span>
                  </Button>
                )}

                {onOpenSample && (
                  <button
                    type="button"
                    onClick={onOpenSample}
                    className="w-full py-2.5 px-4 rounded-full text-xs font-bold text-[#1E56A0] bg-white hover:bg-[#EAF7FF] border border-[#D8EDFF] transition-colors cursor-pointer"
                  >
                    Read Free Sample
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EXPLORE MORE COURSES */}
      <section className="w-full bg-[#F2F8FF] py-14 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#D8EDFF] text-[#1E56A0] text-[12px] font-bold mb-3">
              Related Courses
            </span>
            <h2 className="font-heading font-extrabold text-[clamp(1.75rem,3vw,2.35rem)] text-[#102347]">
              Explore More Courses
            </h2>
            <p className="mt-2 text-[14.5px] text-[#536A83] font-medium">
              Discover more courses from The Law Kaksha
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedCourses.map((rel) => (
              <Link
                key={rel.id}
                href={rel.href}
                className={`group flex items-center gap-4 rounded-[24px] border ${rel.borderClass} ${rel.cardBgClass} p-5 shadow-[0_12px_30px_-10px_rgba(16,35,71,0.1)] hover:-translate-y-1 transition-all duration-200 overflow-hidden`}
              >
                <div className="w-24 h-20 shrink-0 flex items-center justify-center overflow-hidden">
                  <CourseCard3DVisual visual={rel.visual} className="w-24 h-20" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${rel.badgeClass}`}>
                    {rel.examLabel}
                  </span>
                  <h3 className="mt-1.5 font-heading text-[15px] font-extrabold text-[#102347] leading-snug line-clamp-2">
                    {rel.title}
                  </h3>
                  <div className="mt-2.5 inline-flex items-center gap-1 text-[12px] font-bold text-[#102347]">
                    <span>View Course</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* EXPLORE OTHER RESOURCES (ONLINE PDF READING VAULT) */}
      <ReadingVaultSection />
    </>
  );
}
