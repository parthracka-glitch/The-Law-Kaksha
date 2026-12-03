"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  GraduationCap,
  Scale,
  FileCheck2,
  Play,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { HeroIllustration } from "./HeroIllustration";
import { HeroTrustPanel } from "./HeroTrustPanel";

const HERO_HIGHLIGHTS = [
  {
    icon: Scale,
    title: "CA Foundation",
    subtitle: "Business Laws Codex",
    badgeBg: "bg-[#D8EDFF] text-[#1E56A0]",
  },
  {
    icon: GraduationCap,
    title: "CSEET Ready",
    subtitle: "Legal & Management",
    badgeBg: "bg-[#FFF0C9] text-[#9A6700]",
  },
  {
    icon: FileCheck2,
    title: "Question Bank",
    subtitle: "RTP, MTP & PYP",
    badgeBg: "bg-[#DDF4DF] text-[#1D6B37]",
  },
];

export function HeroSection() {
  return (
    <section
      aria-label="The Law Kaksha Hero"
      className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#94CAFB] via-[#CFE8FF] to-[#EAF7FF] pb-12 sm:pb-16"
    >
      {/* Atmospheric Sky & Fluffy Cloud Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Soft Sunlit Top-Left Glow */}
        <div className="absolute -top-28 -left-24 w-[520px] h-[520px] rounded-full bg-white/45 blur-[90px]" />
        {/* Soft Top-Right Sky Glow */}
        <div className="absolute -top-20 right-[-8%] w-[460px] h-[460px] rounded-full bg-[#EAF7FF]/70 blur-[80px]" />

        {/* Drifting Upper Cloud Left */}
        <motion.div
          animate={{ x: [0, 14, 0], y: [0, -6, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[11%] -left-12 w-64 sm:w-80 h-28 rounded-full bg-white/65 blur-2xl"
        />

        {/* Drifting Upper Cloud Right */}
        <motion.div
          animate={{ x: [0, -12, 0], y: [0, 5, 0] }}
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[16%] right-[-4%] w-72 sm:w-96 h-32 rounded-full bg-white/60 blur-2xl"
        />

        {/* Soft Green Foliage Hints at Bottom Corners */}
        <div className="hidden sm:block absolute bottom-12 -left-16 w-64 h-44 rounded-full bg-[#87C38F]/25 blur-2xl" />
        <div className="hidden sm:block absolute bottom-14 -right-16 w-64 h-44 rounded-full bg-[#87C38F]/20 blur-2xl" />

        {/* Fluffy White Cloud Bank at Bottom */}
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-[180px] sm:h-[220px]"
          fill="none"
        >
          <path
            d="M0 150C90 95 190 95 270 138C340 82 470 78 550 130C645 68 780 72 865 130C955 78 1085 82 1165 132C1255 82 1365 92 1440 142V240H0V150Z"
            fill="#FFFFFF"
            fillOpacity="0.82"
          />
          <path
            d="M0 182C115 134 235 142 330 182C425 132 560 134 655 184C765 128 900 132 1005 182C1110 134 1265 136 1440 186V240H0V182Z"
            fill="#FFFFFF"
          />
        </svg>

        {/* Floating 3D Hardcover Book - Bottom Left */}
        <motion.div
          animate={{ y: [0, -8, 0], rotate: [-14, -10, -14] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
          className="hidden md:block absolute bottom-6 left-[3%] w-24 lg:w-28 drop-shadow-[0_14px_24px_rgba(16,35,71,0.18)]"
        >
          <svg viewBox="0 0 120 90" fill="none" className="w-full h-auto">
            <path d="M12 24L84 8L108 54L36 74L12 24Z" fill="#2A5899" />
            <path d="M12 24L36 74L32 82L8 32L12 24Z" fill="#16325C" />
            <path d="M36 74L108 54L104 64L32 82L36 74Z" fill="#F2E9D8" />
            <path d="M24 30L78 18" stroke="#FFE29A" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </motion.div>

        {/* Floating 3D Hardcover Book - Bottom Right */}
        <motion.div
          animate={{ y: [0, 8, 0], rotate: [12, 16, 12] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
          className="hidden md:block absolute bottom-8 right-[3%] w-24 lg:w-28 drop-shadow-[0_14px_24px_rgba(16,35,71,0.18)]"
        >
          <svg viewBox="0 0 120 90" fill="none" className="w-full h-auto">
            <path d="M18 14L96 26L84 72L8 58L18 14Z" fill="#325E9E" />
            <path d="M8 58L84 72L80 80L6 66L8 58Z" fill="#EFE6D5" />
            <path d="M96 26L84 72L80 80L92 34L96 26Z" fill="#18345E" />
            <path d="M28 26L82 34" stroke="#FFE29A" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </motion.div>
      </div>

      {/* Floating Pill Navbar */}
      <Navbar />

      {/* Main Hero Content Container */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 lg:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-4">
          {/* Left Column: Badge, Headline, Subtitle, CTAs, Highlights */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="lg:col-span-5 text-center lg:text-left flex flex-col items-center lg:items-start z-20 pb-2 lg:pb-10"
          >
            {/* Top Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 backdrop-blur-sm border border-white shadow-[0_6px_18px_rgba(16,35,71,0.06)] mb-5">
              <GraduationCap className="w-4 h-4 text-[#1E56A0]" />
              <span className="text-[13px] font-bold text-[#102347] tracking-tight">
                Learn &bull; Practice &bull; Excel
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="font-heading font-extrabold text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.08] tracking-[-0.025em] text-[#102347]">
              <span className="block">Your Law Journey,</span>
              <span className="block mt-1">Our Guidance</span>
            </h1>

            {/* Supporting Subtitle */}
            <p className="mt-4 text-[16px] sm:text-[18px] text-[#536A83] leading-[1.55] font-medium max-w-[490px]">
              Simplified learning. Expert guidance. Better results — notes,
              mindmaps &amp; question banks built for{" "}
              <span className="text-[#102347] font-bold">CA Foundation</span>{" "}
              &amp; <span className="text-[#102347] font-bold">CSEET</span>.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 w-full sm:w-auto">
              <Button
                href="/courses"
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              >
                <span>Explore Courses</span>
                <ArrowRight className="w-4 h-4" />
              </Button>

              <Button
                href="/#free-resources"
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
              >
                <span className="w-5 h-5 rounded-full bg-[#102347] text-white flex items-center justify-center">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </span>
                <span>Browse Free Notes</span>
              </Button>
            </div>

            {/* 3-Item Foundation Highlights Row */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 w-full max-w-[500px]">
              {HERO_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-center justify-center lg:justify-start gap-2.5"
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${item.badgeBg}`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div className="text-left">
                      <div className="font-heading text-[13.5px] font-extrabold text-[#102347] leading-tight">
                        {item.title}
                      </div>
                      <div className="text-[11.5px] font-medium text-[#536A83] leading-tight mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: 3D Cartoon CA & CSEET Student Group + Courthouse */}
          <div className="lg:col-span-7">
            <HeroIllustration />
          </div>
        </div>

        {/* Overlapping Floating Trust / Category Panel */}
        <HeroTrustPanel />
      </div>
    </section>
  );
}
