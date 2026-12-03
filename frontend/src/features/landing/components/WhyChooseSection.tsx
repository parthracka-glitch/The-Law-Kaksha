"use client";

import React from "react";
import { motion } from "framer-motion";
import { WHY_CHOOSE_FEATURES } from "../data/features";
import { FeatureCard } from "./FeatureCard";
import { StudentLearningIllustration } from "./StudentLearningIllustration";

export function WhyChooseSection() {
  return (
    <section
      id="why-choose"
      aria-labelledby="why-choose-heading"
      className="relative w-full bg-gradient-to-b from-[#EAF5FF] via-[#F5FAFF] to-white py-16 sm:py-20 lg:py-24 overflow-hidden"
    >
      {/* Subtle Blurred Institutional Architecture in Far Right Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute right-[-4%] top-6 w-[440px] opacity-[0.22] blur-[0.5px]"
      >
        <svg viewBox="0 0 440 320" fill="none" className="w-full h-auto">
          <path d="M185 92C185 52 212 28 242 28C272 28 299 52 299 92H185Z" fill="#CFE3F7" />
          <rect x="240" y="10" width="4" height="20" fill="#CFE3F7" />
          <rect x="176" y="92" width="132" height="22" fill="#DCEBFB" />
          <rect x="88" y="138" width="310" height="150" fill="#E3F0FC" />
          <polygon points="154,138 242,102 330,138" fill="#FFFFFF" />
          {[174, 206, 238, 270, 302].map((x) => (
            <rect key={x} x={x} y="142" width="12" height="128" rx="3" fill="#FFFFFF" />
          ))}
        </svg>
      </div>

      {/* Delicate Greenery Hints at Outer Edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute bottom-6 -left-10 w-44 h-28 rounded-full bg-[#8BC48E]/20 blur-xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute bottom-4 -right-10 w-52 h-28 rounded-full bg-[#8BC48E]/20 blur-xl"
      />

      {/* Gentle Flowing Wave Along Bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="w-full h-12 sm:h-16"
          fill="none"
        >
          <path
            d="M0 44C240 12 480 18 720 46C960 74 1200 68 1440 34V80H0V44Z"
            fill="#E7F2FD"
            fillOpacity="0.65"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
          {/* LEFT COLUMN — 3D Student Learning Illustration */}
          <div className="lg:col-span-5">
            <StudentLearningIllustration />
          </div>

          {/* RIGHT COLUMN — Heading & 2x2 Feature Grid */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="text-center lg:text-left"
            >
              {/* Eyebrow Pill */}
              <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#DDEEFF] border border-[#C6E2FF] text-[#14264B] text-[12.5px] font-bold tracking-tight mb-4">
                Why Choose The Law Kaksha?
              </span>

              {/* Main Heading with Golden Hand-Drawn Underline beneath "Bigger." */}
              <h2
                id="why-choose-heading"
                className="font-heading font-extrabold text-[clamp(1.85rem,3.3vw,2.6rem)] leading-[1.15] tracking-[-0.02em] text-[#14264B]"
              >
                Learn Smarter. Achieve{" "}
                <span className="relative inline-block">
                  <span>Bigger.</span>
                  <svg
                    viewBox="0 0 130 14"
                    className="absolute left-0 -bottom-2 w-full h-3 text-[#E8B44D]"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 9C36 3 86 2 126 7"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M14 12C48 7 88 7 118 10"
                      stroke="currentColor"
                      strokeOpacity="0.65"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
            </motion.div>

            {/* 2x2 Feature Cards Grid */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {WHY_CHOOSE_FEATURES.map((feature, index) => (
                <FeatureCard
                  key={feature.id}
                  feature={feature}
                  index={index}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
