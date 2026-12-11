"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  BookOpenCheck,
  ChevronDown,
  Eye,
  FileText,
  GraduationCap,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { SecurePdfReader } from "@/components/SecurePdfReader";
import { apiRequest } from "@/lib/api";
import { VAULT_SAMPLES, type VaultSampleItem } from "../data/catalog";

const SAMPLE_PDF_MAP: Record<string, string> = {
  "sample-contract-u1": "/samples/Unit 1 - Nature of Contracts.pdf",
  "sample-soga-u1": "/samples/sale-of-goods-unit-1.pdf",
  "sample-cseet-l7":
    "/samples/Lesson 7 Introduction to Management (Comprehensive Notes).pdf",
  "sample-qbank-p1": "/samples/Question Bank Part 1- Sample Copy.pdf",
};

interface ApiSampleResource {
  id: string;
  course?: string;
  actName?: string;
  description?: string;
  title: string;
  sampleUrl?: string;
  samplePdfUrl?: string;
  pdfUrl?: string;
  fileUrl?: string;
  previewPagesLimit?: number;
}

interface SampleCardItem extends VaultSampleItem {
  pdfUrl: string;
  previewPagesLimit: number;
  isCs: boolean;
}

interface ActiveSampleState {
  title: string;
  actName: string;
  pdfUrl: string;
  previewPagesLimit: number;
}

function mapApiResourceToSampleItem(raw: ApiSampleResource): SampleCardItem {
  const courseLower = String(raw.course || "").toLowerCase();
  const isCs = courseLower.includes("cs") || courseLower.includes("cseet");
  return {
    id: raw.id,
    exam: isCs ? "CSEET" : "CA Foundation",
    isCs,
    badgeClass: isCs
      ? "bg-[#E9E4FF] text-[#4C39A6]"
      : "bg-[#D8EDFF] text-[#1E56A0]",
    title: raw.title,
    actName: raw.description || raw.actName || "Core Study Material",
    pdfUrl:
      raw.sampleUrl ||
      raw.samplePdfUrl ||
      raw.pdfUrl ||
      raw.fileUrl ||
      SAMPLE_PDF_MAP[raw.id] ||
      "/samples/Question Bank Part 1- Sample Copy.pdf",
    previewPagesLimit: Math.max(1, Number(raw.previewPagesLimit || 5)),
  };
}

function SampleCardIllustration({
  index,
  isCs,
}: {
  index: number;
  isCs: boolean;
}) {
  const variant = isCs ? 2 : index % 3;

  if (variant === 0) {
    // Scales of Justice on Stacked Law Books
    return (
      <svg
        viewBox="0 0 220 140"
        fill="none"
        className="w-40 h-28 mx-auto drop-shadow-[0_10px_18px_rgba(20,38,75,0.12)]"
        aria-hidden="true"
      >
        <ellipse cx="110" cy="126" rx="74" ry="9" fill="#DCEEFF" />
        {/* Bottom Red-Orange Book */}
        <rect x="48" y="104" width="124" height="18" rx="4" fill="#D9735B" />
        <rect x="54" y="107" width="112" height="12" rx="2" fill="#FFF7F0" />
        <rect x="46" y="104" width="10" height="18" rx="2" fill="#B5553F" />
        {/* Top Navy Book */}
        <rect x="56" y="88" width="108" height="17" rx="4" fill="#1C3D7A" />
        <rect x="62" y="91" width="96" height="11" rx="2" fill="#F6FAFF" />
        <rect x="54" y="88" width="10" height="17" rx="2" fill="#102347" />
        {/* Scales of Justice */}
        <rect x="92" y="82" width="36" height="6" rx="3" fill="#2A4472" />
        <rect x="108" y="30" width="4" height="52" rx="2" fill="#1E355E" />
        <circle cx="110" cy="27" r="4" fill="#E8B44D" />
        <path
          d="M72 40Q110 30 148 40"
          stroke="#1E355E"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M72 40L60 66M72 40L84 66"
          stroke="#6A85AD"
          strokeWidth="2"
        />
        <path d="M56 66H88C86 74 78 78 72 78C66 78 58 74 56 66Z" fill="#2E5490" />
        <path
          d="M148 40L136 66M148 40L160 66"
          stroke="#6A85AD"
          strokeWidth="2"
        />
        <path
          d="M132 66H164C162 74 154 78 148 78C142 78 134 74 132 66Z"
          fill="#2E5490"
        />
      </svg>
    );
  }

  if (variant === 1) {
    // Smart Revision Checklist Clipboard
    return (
      <svg
        viewBox="0 0 220 140"
        fill="none"
        className="w-40 h-28 mx-auto drop-shadow-[0_10px_18px_rgba(20,38,75,0.12)]"
        aria-hidden="true"
      >
        <ellipse cx="110" cy="126" rx="68" ry="8" fill="#DCEEFF" />
        <rect
          x="68"
          y="24"
          width="84"
          height="98"
          rx="12"
          fill="#1B345E"
        />
        <rect
          x="75"
          y="33"
          width="70"
          height="82"
          rx="7"
          fill="#FFFFFF"
        />
        <rect x="94" y="18" width="32" height="14" rx="5" fill="#46699C" />
        <circle cx="110" cy="23" r="3" fill="#D8EDFF" />
        {/* Checklist rows */}
        {[45, 67, 89].map((y, idx) => (
          <g key={y}>
            <rect
              x="83"
              y={y}
              width="14"
              height="14"
              rx="4"
              fill={idx === 2 ? "#D8EDFF" : "#56B881"}
            />
            <path
              d={`M86 ${y + 7}L89 ${y + 10}L94 ${y + 4}`}
              stroke={idx === 2 ? "#1E56A0" : "#FFFFFF"}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="103"
              y={y + 3}
              width="34"
              height="4"
              rx="2"
              fill="#B9CDE4"
            />
            <rect
              x="103"
              y={y + 10}
              width="24"
              height="3"
              rx="1.5"
              fill="#DCE8F5"
            />
          </g>
        ))}
      </svg>
    );
  }

  // Laptop with Legal Scales Screen
  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      className="w-40 h-28 mx-auto drop-shadow-[0_10px_18px_rgba(20,38,75,0.12)]"
      aria-hidden="true"
    >
      <ellipse cx="110" cy="126" rx="76" ry="8" fill="#DCEEFF" />
      <rect x="52" y="28" width="116" height="72" rx="10" fill="#1C3561" />
      <rect x="59" y="35" width="102" height="58" rx="6" fill="#2A6CD4" />
      {/* Scales on screen */}
      <path
        d="M110 43V80M95 82H125M88 53Q110 47 132 53"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M88 53L81 67H95L88 53ZM132 53L125 67H139L132 53Z"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Laptop Base */}
      <path
        d="M36 102H184L194 118H26L36 102Z"
        fill="#3966AD"
      />
      <rect x="92" y="106" width="36" height="4" rx="2" fill="#B7D7FA" />
    </svg>
  );
}

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "100% Free Sample Content",
    iconBg: "bg-[#E2F0FF] text-[#1D6CE0]",
  },
  {
    icon: Eye,
    title: "Instant Preview",
    iconBg: "bg-[#FFF1D6] text-[#D98219]",
  },
  {
    icon: BookOpen,
    title: "Get a Feel of Our Study Material",
    iconBg: "bg-[#E2F0FF] text-[#1D6CE0]",
  },
  {
    icon: Award,
    title: "Premium Quality Learning Resources",
    iconBg: "bg-[#FFF3D8] text-[#E09F1F]",
  },
];

export function SamplePdfsClient() {
  const [samples, setSamples] = useState<SampleCardItem[]>(
    VAULT_SAMPLES.map((item) => ({
      ...item,
      isCs: item.exam.toLowerCase().includes("cseet"),
      pdfUrl:
        SAMPLE_PDF_MAP[item.id] ||
        "/samples/Question Bank Part 1- Sample Copy.pdf",
      previewPagesLimit: 5,
    }))
  );
  const [isLoading, setIsLoading] = useState(true);
  const [activeSample, setActiveSample] = useState<ActiveSampleState | null>(
    null
  );

  useEffect(() => {
    let isMounted = true;
    async function loadLiveSamples() {
      try {
        const res = await apiRequest<{ resources?: ApiSampleResource[] }>(
          "/api/resources?sampleOnly=true"
        );
        if (!isMounted) return;
        if (res.success && res.data) {
          const list = Array.isArray(res.data.resources)
            ? res.data.resources
            : [];
          setSamples(list.map(mapApiResourceToSampleItem));
        }
      } catch {
        // Fallback smoothly to VAULT_SAMPLES if offline
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadLiveSamples();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      {/* Two-Column Sky-Blue Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16">
        {/* Decorative Courthouse Silhouette (Right Background) */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute right-0 top-4 w-[360px] lg:w-[460px] opacity-40"
        >
          <svg viewBox="0 0 480 320" fill="none" className="w-full h-auto">
            <path
              d="M170 96C170 52 204 26 240 26C276 26 310 52 310 96H170Z"
              fill="#D4E8FB"
            />
            <rect x="237" y="8" width="6" height="20" rx="3" fill="#D4E8FB" />
            <rect x="158" y="96" width="164" height="22" rx="4" fill="#FFFFFF" />
            <rect x="70" y="138" width="340" height="164" rx="8" fill="#E3F0FC" />
            <polygon points="140,138 240,104 340,138" fill="#FFFFFF" />
            {[164, 198, 232, 266, 300].map((x) => (
              <rect
                key={x}
                x={x}
                y="144"
                width="14"
                height="136"
                rx="3"
                fill="#FFFFFF"
              />
            ))}
          </svg>
        </div>

        {/* Soft Bottom Clouds */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 left-0 right-0 w-full overflow-hidden"
        >
          <svg
            viewBox="0 0 1440 110"
            fill="none"
            className="w-full h-14 sm:h-20"
            preserveAspectRatio="none"
          >
            <path
              d="M0 110V65C85 32 190 36 270 68C355 24 475 28 565 68C650 38 745 45 830 75C915 26 1050 22 1145 64C1235 28 1350 30 1440 62V110H0Z"
              fill="#F5FAFF"
            />
          </svg>
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Badge, Heading, Description, CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border border-[#D4E7FF] text-xs font-bold text-[#1D6CE0] shadow-xs mb-4">
                <FileText className="w-3.5 h-3.5" />
                <span>Free Sample PDFs</span>
              </div>

              <h1 className="font-heading text-[clamp(2rem,4.4vw,3.35rem)] font-extrabold text-[#102347] tracking-[-0.025em] leading-[1.1]">
                Explore Our
                <span className="block mt-1">
                  Free Sample{" "}
                  <span className="relative inline-block">
                    <span>PDFs.</span>
                    <svg
                      viewBox="0 0 140 14"
                      className="absolute left-0 -bottom-1.5 w-full h-3 text-[#F3B941]"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 9C38 3 92 2 137 7"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
              </h1>

              <p className="mt-4 text-[15px] sm:text-[16.5px] text-[#4A607D] max-w-[500px] leading-relaxed font-medium">
                Get a glimpse of our premium study material, explore sample
                chapters and experience the quality of The Law Kaksha before you
                enroll.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
                <Link
                  href="/courses"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#102347] hover:bg-[#1A3466] text-white text-sm font-bold shadow-[0_12px_24px_-8px_rgba(16,35,71,0.45)] transition-all duration-200 hover:-translate-y-0.5"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href="#sample-collection"
                  className="inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full bg-white hover:bg-[#F8FBFF] border border-[#D4E3F5] text-[#102347] text-sm font-bold shadow-xs transition-all duration-200 hover:-translate-y-0.5"
                >
                  <span>Learn More</span>
                  <ChevronDown className="w-4 h-4 text-[#4A607D]" />
                </a>
              </div>
            </motion.div>

            {/* Right Column: 3D Cartoon Student Sitting on Books Holding PDF */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
              className="lg:col-span-6 flex justify-center lg:justify-end"
            >
              <div className="relative w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[450px]">
                <div
                  aria-hidden="true"
                  className="absolute inset-6 rounded-full bg-white/70 blur-2xl"
                />
                <Image
                  src="/images/hero/sample-pdfs-hero-student.jpg"
                  alt="3D cartoon law student sitting on law books holding a sample PDF document"
                  width={900}
                  height={900}
                  priority
                  className="relative z-10 w-full h-auto object-contain mix-blend-multiply drop-shadow-[0_20px_36px_rgba(20,38,75,0.14)]"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Benefits Strip */}
      <section aria-label="Sample PDF Benefits" className="relative z-20 -mt-3 sm:-mt-5 pb-10 sm:pb-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-[24px] sm:rounded-[28px] border border-[#E3EFFB] shadow-[0_16px_40px_-14px_rgba(16,35,71,0.09)] px-4 py-5 sm:px-8 sm:py-6">
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x lg:divide-[#E8F0FA]">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="flex items-center gap-3.5 lg:px-5 first:lg:pl-0 last:lg:pr-0"
                  >
                    <div
                      className={`w-11 h-11 rounded-2xl ${benefit.iconBg} flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="font-heading text-[13.5px] sm:text-[14px] font-bold text-[#102347] leading-snug">
                      {benefit.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* PDF Collection Section */}
      <section
        id="sample-collection"
        aria-labelledby="sample-collection-heading"
        className="w-full py-6 sm:py-10 lg:py-12"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-9 sm:mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="hidden sm:block h-px w-16 bg-gradient-to-r from-transparent to-[#BFD8F5]" />
              <span className="inline-flex items-center px-4 py-1 rounded-full bg-[#DCEEFF] border border-[#C6E2FF] text-[#1D6CE0] text-xs font-extrabold tracking-tight">
                Our Sample PDFs
              </span>
              <span className="hidden sm:block h-px w-16 bg-gradient-to-l from-transparent to-[#BFD8F5]" />
            </div>

            <h2
              id="sample-collection-heading"
              className="font-heading text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold text-[#102347] tracking-tight leading-[1.15]"
            >
              Start Learning with Confidence
            </h2>
            <p className="mt-2.5 text-sm sm:text-[15.5px] text-[#536A83] font-medium">
              Browse through our sample PDF chapters from different courses.
            </p>
          </div>

          {/* Cards Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-[370px] rounded-[28px] bg-white border border-[#E3EFFB] p-6 animate-pulse flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="h-6 w-28 rounded-full bg-[#E9F2FC]" />
                    <div className="h-7 w-3/4 rounded-lg bg-[#EEF4FB]" />
                    <div className="h-4 w-2/3 rounded bg-[#F2F6FC]" />
                  </div>
                  <div className="h-28 w-40 mx-auto rounded-2xl bg-[#F2F7FD]" />
                  <div className="h-11 w-full rounded-full bg-[#E9F2FC]" />
                </div>
              ))}
            </div>
          ) : samples.length === 0 ? (
            <div className="max-w-xl mx-auto p-8 sm:p-10 rounded-[28px] bg-white border border-[#E3EFFB] shadow-[0_14px_34px_-14px_rgba(16,35,71,0.08)] text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#E2F0FF] text-[#1D6CE0] flex items-center justify-center mx-auto mb-3.5">
                <BookOpenCheck className="w-6 h-6" />
              </div>
              <h3 className="font-heading text-lg font-extrabold text-[#102347]">
                No Free Sample PDFs Published Right Now
              </h3>
              <p className="text-sm text-[#536A83] mt-1.5 font-medium">
                Sample chapters will appear here as soon as they are enabled by
                our faculty.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {samples.map((sample, index) => (
                <motion.article
                  key={sample.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    ease: "easeOut",
                    delay: Math.min(index * 0.06, 0.24),
                  }}
                  className="bg-white rounded-[28px] border border-[#E3EFFB] shadow-[0_16px_42px_-16px_rgba(16,35,71,0.1)] hover:shadow-[0_22px_50px_-16px_rgba(16,35,71,0.16)] hover:-translate-y-1 transition-all duration-200 p-6 sm:p-7 flex flex-col justify-between"
                >
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${sample.badgeClass}`}
                    >
                      {sample.isCs ? (
                        <GraduationCap className="w-3.5 h-3.5" />
                      ) : (
                        <Scale className="w-3.5 h-3.5" />
                      )}
                      <span>{sample.exam}</span>
                    </span>

                    <h3 className="mt-3.5 font-heading text-[18px] sm:text-[19px] font-extrabold text-[#102347] leading-snug">
                      {sample.title}
                    </h3>

                    <p className="mt-1.5 text-[13.5px] font-medium text-[#536A83] leading-relaxed line-clamp-2">
                      {sample.actName}
                    </p>
                  </div>

                  <div className="my-5">
                    <SampleCardIllustration index={index} isCs={sample.isCs} />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setActiveSample({
                        title: sample.title,
                        actName: sample.actName,
                        pdfUrl:
                          sample.pdfUrl ||
                          SAMPLE_PDF_MAP[sample.id] ||
                          "/samples/Question Bank Part 1- Sample Copy.pdf",
                        previewPagesLimit: sample.previewPagesLimit || 5,
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#102347] hover:bg-[#1B376B] text-white text-sm font-bold shadow-[0_10px_22px_-8px_rgba(16,35,71,0.4)] transition-all duration-200 cursor-pointer"
                  >
                    <span>Preview Sample PDF →</span>
                  </button>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sky-Blue Promotional CTA Banner */}
      <section className="w-full pt-8 pb-14 sm:pt-12 sm:pb-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[28px] sm:rounded-[34px] bg-gradient-to-r from-[#EAF4FF] via-[#DCEEFF] to-[#CCE5FF] border border-white shadow-[0_22px_52px_-16px_rgba(20,38,75,0.14)] px-6 py-9 sm:px-10 sm:py-11 lg:px-14">
            {/* Background Courthouse Silhouette */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute right-6 top-2 w-[260px] opacity-35"
            >
              <svg viewBox="0 0 320 220" fill="none" className="w-full h-auto">
                <path
                  d="M110 74C110 40 134 20 160 20C186 20 210 40 210 74H110Z"
                  fill="#CBE3FA"
                />
                <rect x="158" y="6" width="4" height="16" fill="#CBE3FA" />
                <rect x="102" y="74" width="116" height="16" fill="#FFFFFF" />
                <rect x="40" y="106" width="240" height="106" fill="#DCECFB" />
                <polygon points="88,106 160,78 232,106" fill="#FFFFFF" />
                {[104, 130, 156, 182, 208].map((x) => (
                  <rect
                    key={x}
                    x={x}
                    y="112"
                    width="10"
                    height="92"
                    rx="2"
                    fill="#FFFFFF"
                  />
                ))}
              </svg>
            </div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
              <div className="lg:col-span-7 text-center lg:text-left flex flex-col items-center lg:items-start">
                <h2 className="font-heading text-[clamp(1.75rem,3.3vw,2.45rem)] font-extrabold text-[#102347] tracking-tight leading-[1.15]">
                  Ready to learn more?
                </h2>
                <p className="mt-2.5 text-[15px] sm:text-[16px] text-[#4A607D] font-medium max-w-[460px]">
                  Explore our complete courses and take your preparation to the
                  next level.
                </p>
                <div className="mt-6">
                  <Link
                    href="/courses"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#102347] hover:bg-[#1B376B] text-white text-sm font-bold shadow-[0_12px_24px_-8px_rgba(16,35,71,0.45)] transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <span>Explore Courses →</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[260px] sm:max-w-[300px]">
                  <Image
                    src="/images/hero/sample-pdfs-cta-student.jpg"
                    alt="3D cartoon law student smiling beside a stack of law books"
                    width={700}
                    height={700}
                    className="w-full h-auto object-contain mix-blend-multiply drop-shadow-[0_16px_28px_rgba(20,38,75,0.14)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {activeSample && (
        <SecurePdfReader
          isOpen={true}
          onClose={() => setActiveSample(null)}
          pdfUrl={activeSample.pdfUrl}
          title={`${activeSample.title} (${activeSample.actName})`}
          previewPagesLimit={activeSample.previewPagesLimit}
          isPurchased={false}
        />
      )}
    </>
  );
}
