"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";

export function CaseStudiesHero() {
  return (
    <section
      aria-label="Case Studies Hero"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#94CAFB] via-[#CFE8FF] to-[#EAF7FF] pb-16 sm:pb-20"
    >
      {/* Atmospheric Sky, Courthouse Silhouette & Soft Cloud Layers */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-28 -left-24 w-[500px] h-[500px] rounded-full bg-white/45 blur-[90px]" />
        <div className="absolute -top-20 right-[-8%] w-[460px] h-[460px] rounded-full bg-[#EAF7FF]/70 blur-[80px]" />

        <motion.div
          animate={{ x: [0, 12, 0], y: [0, -5, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[14%] -left-10 w-64 sm:w-80 h-28 rounded-full bg-white/65 blur-2xl"
        />

        {/* Faint University / Courthouse Silhouette Behind Character */}
        <svg
          viewBox="0 0 420 260"
          fill="none"
          className="hidden lg:block absolute right-[4%] bottom-6 w-[440px] opacity-30"
        >
          <rect x="60" y="95" width="300" height="165" rx="8" fill="#FFFFFF" />
          <polygon points="110,95 210,48 310,95" fill="#FFFFFF" />
          {[95, 130, 165, 200, 235, 270, 305].map((x) => (
            <rect key={x} x={x} y="108" width="14" height="135" rx="3" fill="#DDEEFF" />
          ))}
        </svg>

        {/* Bottom Soft Cloud Bank */}
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-[110px] sm:h-[140px]"
          fill="none"
        >
          <path
            d="M0 100C110 48 240 48 350 96C465 36 620 40 730 94C845 38 1000 42 1120 96C1235 46 1345 54 1440 96V160H0V100Z"
            fill="#FFFFFF"
            fillOpacity="0.85"
          />
          <path
            d="M0 124C140 82 280 88 400 124C520 80 680 82 810 126C950 78 1120 82 1440 128V160H0V124Z"
            fill="#F6FAFF"
          />
        </svg>
      </div>

      {/* Shared Floating Pill Navbar */}
      <Navbar />

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-6">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 text-[#102347] text-[12.5px] font-bold tracking-tight shadow-xs mb-4">
              <BookOpen className="w-3.5 h-3.5 text-[#1E56A0]" />
              <span>Case Studies</span>
            </span>

            <h1 className="font-heading font-extrabold text-[clamp(2.1rem,4.2vw,3.35rem)] leading-[1.08] tracking-[-0.025em] text-[#102347]">
              <span className="block">Real Judgments.</span>
              <span className="block">Real Learnings.</span>
            </h1>

            <p className="mt-4 text-[15.5px] sm:text-[17px] text-[#3E5773] leading-[1.55] font-medium max-w-[460px]">
              Explore landmark cases and understand the law through real-world examples.
            </p>
          </motion.div>

          {/* Right Column — 3D Advocate Law Student + Books + Scales */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut", delay: 0.08 }}
            className="lg:col-span-6 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[440px] sm:max-w-[480px]">
              <Image
                src="/images/case-studies/hero-advocate.jpg"
                alt="3D cartoon law student in black advocate coat and white neckband with law books and golden scales of justice"
                width={960}
                height={760}
                priority
                className="w-full h-auto rounded-[28px] object-contain drop-shadow-[0_20px_36px_rgba(16,35,71,0.16)] mix-blend-multiply"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
