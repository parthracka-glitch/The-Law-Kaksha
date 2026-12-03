"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

export function StudentLearningIllustration() {
  return (
    <div className="relative w-full max-w-[440px] mx-auto select-none pointer-events-none">
      {/* Soft Circular Pastel-Blue Backdrop */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[310px] h-[310px] sm:w-[350px] sm:h-[350px] rounded-full bg-[#DDEEFF]/85"
      />

      {/* Decorative Blue Radiating Strokes (Upper Left) */}
      <motion.svg
        viewBox="0 0 80 80"
        animate={{ opacity: [0.7, 1, 0.7], scale: [0.97, 1.03, 0.97] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-2 sm:left-4 top-10 w-14 h-14 text-[#2466C5] z-10"
        fill="none"
        aria-hidden="true"
      >
        <path d="M52 50L22 30" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M62 32L50 10" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M46 66L16 66" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </motion.svg>

      {/* Minimal Scales of Justice (Upper Right) */}
      <svg
        viewBox="0 0 110 110"
        className="hidden sm:block absolute right-0 top-12 w-22 h-22 text-[#8AB4E8]/80 z-10"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M55 14V88M35 90H75M22 32Q55 24 88 32"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M22 32L12 58H32L22 32ZM88 32L78 58H98L88 32Z"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>

      {/* Main 3D Pixar-Style Student Image */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-20"
      >
        <Image
          src="/images/hero/why-choose-student.jpg"
          alt="3D cartoon law student in a royal-blue hoodie sitting cross-legged on law books working on a silver laptop"
          width={800}
          height={800}
          className="w-full h-auto object-contain mix-blend-multiply drop-shadow-[0_18px_32px_rgba(20,38,75,0.14)]"
        />
      </motion.div>
    </div>
  );
}
