"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, Home, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CoursesHero3DIllustration } from "./CourseCatalogIllustration";

export function CoursesHero() {
  return (
    <section
      aria-labelledby="courses-hero-heading"
      className="relative w-full bg-gradient-to-b from-[#98CEFC] via-[#D2E9FF] to-[#EAF5FF] pt-6 pb-12 sm:pb-16 overflow-hidden"
    >
      {/* Soft Fluffy Cloud Bank at Bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="w-full h-16 sm:h-24"
          fill="none"
        >
          <path
            d="M0 78C140 34 290 36 420 74C560 28 730 28 870 72C1010 26 1210 30 1440 76V120H0V78Z"
            fill="#F6FAFF"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Breadcrumb Pill */}
        <nav
          aria-label="Breadcrumb"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-sm border border-white text-[12px] font-semibold text-[#536A83] shadow-2xs mb-6"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-[#102347] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#90A6BE]" />
          <span className="text-[#102347] font-bold">Courses &amp; Notes</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-6">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start"
          >
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/85 text-[#1E56A0] text-[11.5px] font-extrabold tracking-wider uppercase shadow-2xs mb-4">
              Courses &amp; Study Materials
            </span>

            <h1
              id="courses-hero-heading"
              className="font-heading font-extrabold text-[clamp(2.1rem,4.2vw,3.35rem)] leading-[1.1] tracking-[-0.025em] text-[#102347]"
            >
              Explore Courses &amp; Study Materials
            </h1>

            <p className="mt-4 text-[16px] sm:text-[17px] text-[#536A83] leading-[1.6] font-medium max-w-[500px]">
              Everything you need to prepare smarter for CA Foundation and CSEET
              — structured learning resources, comprehensive notes and digital
              study materials.
            </p>

            <div className="mt-7">
              <Button href="#catalogue" variant="primary" size="lg">
                <span>Explore All Courses</span>
                <ArrowDown className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>

          {/* Right 3D Composition */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
            className="lg:col-span-6 flex justify-center lg:justify-end"
          >
            <CoursesHero3DIllustration />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
