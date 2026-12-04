"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/features/landing/components/Footer";
import { FloatingWhatsAppSupport } from "@/components/FloatingWhatsAppSupport";
import { apiRequest } from "@/lib/api";
import {
  Star,
  ArrowRight,
  Check,
  Pause,
  Play,
  Quote,
} from "lucide-react";

interface Review {
  id: string;
  student_name: string;
  student_rank: string;
  rating: number;
  title: string;
  comment: string;
}

const FALLBACK_REVIEWS: Review[] = [
  {
    id: "rev-001",
    student_name: "Merit Ranker (Rank 03)",
    student_rank: "CA Foundation Distinction",
    rating: 5,
    title: "Scored 84 in Law! Notes are unmatched.",
    comment:
      "The way Section 96 to 103 and Contract Act are broken down with practical case tables helped me draft crystal clear 6-mark answers. In my exam, 4 descriptive questions were verbatim from The Law Kaksha statutory codex!",
  },
  {
    id: "rev-002",
    student_name: "Top Scorer Candidate",
    student_rank: "CSEET Distinction",
    rating: 5,
    title: "Full 30/30 in MCQ section thanks to this Question Bank.",
    comment:
      "Every single question has explanations for why the other 3 options are incorrect. The integrated case studies gave me the exact confidence needed for the tricky exam distractors.",
  },
  {
    id: "rev-003",
    student_name: "CA Foundation Candidate",
    student_rank: "Business Laws (Paper 2)",
    rating: 5,
    title: "Life-saver during the 1.5-day exam gap.",
    comment:
      "You cannot read 800 pages before the exam. These LDR maps condensing penalty codes and partnership units into visual pages are pure gold. Must-have for every law aspirant.",
  },
  {
    id: "rev-004",
    student_name: "Exemption Candidate",
    student_rank: "Cleared with 78 in Law",
    rating: 5,
    title: "The 1-on-1 model answer format boosted my score by 22 marks.",
    comment:
      "I used to write stories instead of legal answers. The 4-step structure taught me how to cite statutory provisions and synthesize facts concisely.",
  },
  {
    id: "rev-005",
    student_name: "Merit Ranker (Rank 28)",
    student_rank: "CA Foundation",
    rating: 5,
    title: "Indian Partnership Act & Sale of Goods Act made simple.",
    comment:
      "Partnership Act used to feel confusing. The 3-unit sample notes break down mutual agency, holding out, and dissolution with clear examples. Scored exemption comfortably!",
  },
  {
    id: "rev-006",
    student_name: "CSEET Law Candidate",
    student_rank: "CSEET Business Laws and Management — 88%",
    rating: 5,
    title: "The only material you need for law mastery.",
    comment:
      "No unnecessary fluff. Direct Bare Act sections with recent circulars. The question bank has complete past examinations mapped unit-wise.",
  },
];

const AVATAR_TONES = [
  "bg-[#D8EDFF] text-[#1E56A0] border-[#BFDCFF]",
  "bg-[#FFF0C9] text-[#9A6700] border-[#F6DF9F]",
  "bg-[#DDF4DF] text-[#1D6B37] border-[#BBE6C1]",
  "bg-[#FFE6EB] text-[#9B1C31] border-[#F8C4CF]",
];

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>(FALLBACK_REVIEWS);
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [isPaused, setIsPaused] = useState<boolean>(false);

  useEffect(() => {
    async function loadReviews() {
      const res = await apiRequest<{ reviews?: Review[] }>("/api/reviews");
      if (res.success && res.data?.reviews && res.data.reviews.length > 0) {
        setReviews(res.data.reviews);
      }
    }
    loadReviews();
  }, []);

  const filteredReviews = reviews.filter((r) => {
    const rank = (r.student_rank || "").toLowerCase();
    const name = (r.student_name || "").toLowerCase();
    if (selectedFilter === "toppers") {
      return (
        rank.includes("merit") ||
        rank.includes("distinction") ||
        name.includes("rank") ||
        name.includes("merit")
      );
    }
    if (selectedFilter === "ca") {
      return rank.includes("ca") || rank.includes("foundation");
    }
    if (selectedFilter === "cs") {
      return rank.includes("cs") || rank.includes("cseet");
    }
    return true;
  });

  const activeList = filteredReviews.length > 0 ? filteredReviews : reviews;
  // Duplicate items for a seamless single-row infinite marquee loop
  const marqueeItems = [...activeList, ...activeList];
  const durationSeconds = Math.max(22, activeList.length * 6);

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden flex flex-col justify-between text-[#102347]"
      style={{
        background:
          "linear-gradient(180deg, #E2F1FF 0%, #F1F8FF 38%, #FFFFFF 100%)",
      }}
    >
      <Navbar />

      <main className="flex-1 w-full py-12 sm:py-16 space-y-10">
        {/* Header Section */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/90 border border-[#D4E7FF] text-[#102347] text-xs font-bold shadow-xs">
            <Star className="w-3.5 h-3.5 fill-[#F7892A] text-[#F7892A]" />
            <span>Verified Student Testimonials</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-[#102347] tracking-tight leading-[1.1]">
            Trusted by Top Rankers &amp; Exemption Holders
          </h1>
          <p className="text-sm sm:text-base text-[#4A607D] max-w-2xl mx-auto leading-relaxed font-medium">
            Read honest feedback from CA Foundation and CSEET students who
            transformed their scores with The Law Kaksha materials.
          </p>
        </div>

        {/* Filter Segmented Control + Auto-Scroll Toggle */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <div className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex p-1.5 bg-white/95 border border-[#DCEBFF] rounded-[22px] sm:rounded-full gap-1.5 shadow-sm">
            {[
              { id: "all", label: `All Reviews (${reviews.length})` },
              { id: "toppers", label: "Top Rankers" },
              { id: "ca", label: "CA Foundation" },
              { id: "cs", label: "CSEET" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedFilter(tab.id)}
                className={`min-h-[40px] px-4 py-2 rounded-2xl sm:rounded-full text-xs font-bold transition-all cursor-pointer ${
                  selectedFilter === tab.id
                    ? "bg-[#D8EDFF] text-[#102347] shadow-2xs"
                    : "text-[#4A607D] hover:text-[#102347] hover:bg-[#F4FAFF]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-white border border-[#DCEBFF] text-xs font-bold text-[#102347] hover:bg-[#EAF4FF] shadow-xs transition-colors cursor-pointer"
            aria-label={isPaused ? "Resume auto-scroll" : "Pause auto-scroll"}
          >
            {isPaused ? (
              <>
                <Play className="w-3.5 h-3.5 text-[#1D6CE0]" />
                <span>Resume Scroll</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-[#1D6CE0]" />
                <span>Pause Scroll</span>
              </>
            )}
          </button>
        </div>

        {/* Single-Row Auto-Scrolling Marquee */}
        <section
          aria-label="Student Reviews Carousel"
          className="relative w-full overflow-hidden py-4"
        >
          {/* Left & Right Soft Edge Fades */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-20 lg:w-32 z-10 bg-gradient-to-r from-[#F3F9FF] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-20 lg:w-32 z-10 bg-gradient-to-l from-[#F3F9FF] to-transparent"
          />

          <div
            key={selectedFilter}
            className="reviews-marquee-track flex flex-nowrap items-stretch gap-5 sm:gap-6 w-max px-4 hover:[animation-play-state:paused]"
            style={{
              animationName: "lk-reviews-marquee",
              animationDuration: `${durationSeconds}s`,
              animationTimingFunction: "linear",
              animationIterationCount: "infinite",
              animationPlayState: isPaused ? "paused" : "running",
            }}
          >
            {marqueeItems.map((review, idx) => {
              const avatarTone = AVATAR_TONES[idx % AVATAR_TONES.length];
              return (
                <article
                  key={`${review.id}-${idx}`}
                  className="w-[295px] sm:w-[350px] lg:w-[380px] shrink-0 bg-white/95 backdrop-blur-sm border border-[#DCEBFF] rounded-[28px] p-6 sm:p-7 shadow-[0_14px_34px_-14px_rgba(16,35,71,0.12)] hover:shadow-[0_24px_48px_-14px_rgba(16,35,71,0.2)] hover:border-[#93C5FD] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {[...Array(review.rating || 5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 fill-[#F7892A] text-[#F7892A]"
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-[#102347] bg-[#EAF4FF] px-2.5 py-1 rounded-full border border-[#CFE4FF] flex items-center gap-1 shrink-0">
                        <Check className="w-3 h-3 text-[#1D6CE0]" /> Verified Student
                      </span>
                    </div>

                    <div className="flex items-start gap-2">
                      <Quote className="w-4 h-4 text-[#7FB3F5] shrink-0 mt-1" />
                      <h3 className="font-heading text-base sm:text-[17px] font-extrabold text-[#102347] tracking-tight leading-snug">
                        &ldquo;{review.title}&rdquo;
                      </h3>
                    </div>

                    <p className="text-xs sm:text-[13.5px] text-[#4A607D] leading-relaxed font-medium">
                      {review.comment}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#EAF2FC] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#102347] truncate">
                        {review.student_name}
                      </div>
                      <div className="text-[11px] text-[#5E738E] font-semibold mt-0.5 truncate">
                        {review.student_rank}
                      </div>
                    </div>
                    <div
                      className={`w-9 h-9 rounded-full border flex items-center justify-center font-extrabold text-xs shrink-0 ${avatarTone}`}
                    >
                      {review.student_name.slice(0, 2).toUpperCase()}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Call to Action */}
        <div className="text-center pt-4 px-4">
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#102347] hover:bg-[#193566] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
          >
            <span>Start Your CA Law Preparation Today</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <style jsx>{`
        @keyframes lk-reviews-marquee {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .reviews-marquee-track {
            animation: none !important;
          }
        }
      `}</style>

      <Footer />
      <FloatingWhatsAppSupport />
    </div>
  );
}
