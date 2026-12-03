"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Rocket } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function FinalCTASection() {
  return (
    <section
      id="get-started"
      aria-labelledby="final-cta-heading"
      className="relative w-full bg-gradient-to-b from-[#EAF4FF] to-[#F3F9FF] py-12 sm:py-16 lg:py-20 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] sm:rounded-[34px] bg-gradient-to-r from-[#FFF8E6] via-[#FFF5DA] to-[#E8F3FF] border border-white/90 shadow-[0_22px_54px_-14px_rgba(20,38,75,0.13)] px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          {/* Subtle Blurred Courthouse Architecture in Far Right Background */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute right-4 top-2 w-[300px] opacity-30 blur-[0.5px]"
          >
            <svg viewBox="0 0 320 240" fill="none" className="w-full h-auto">
              <path d="M120 74C120 42 142 22 166 22C190 22 212 42 212 74H120Z" fill="#DCEBFB" />
              <rect x="164" y="8" width="4" height="16" fill="#DCEBFB" />
              <rect x="112" y="74" width="108" height="18" fill="#FFFFFF" />
              <rect x="46" y="112" width="236" height="118" fill="#EBF4FD" />
              <polygon points="96,112 166,82 236,112" fill="#FFFFFF" />
              {[112, 138, 164, 190, 216].map((x) => (
                <rect key={x} x={x} y="116" width="10" height="104" rx="2" fill="#FFFFFF" />
              ))}
            </svg>
          </div>

          {/* Delicate Greenery Hints at Lower Corners */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute -bottom-4 -left-6 w-28 h-20 rounded-full bg-[#8BC48E]/30 blur-lg"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute -bottom-4 right-12 w-36 h-20 rounded-full bg-[#8BC48E]/25 blur-lg"
          />

          {/* Soft Cloud Bank on Bottom Right */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 right-0 w-[380px] sm:w-[460px] h-24 opacity-90"
          >
            <svg viewBox="0 0 460 100" fill="none" className="w-full h-full">
              <path
                d="M10 100C40 58 104 54 148 80C190 42 268 40 314 74C354 38 416 44 460 76V100H10Z"
                fill="#FFFFFF"
                fillOpacity="0.92"
              />
            </svg>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-6">
            {/* LEFT SIDE — Badge, Headline with Gold Underline, Description, Primary CTA */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start"
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#DDEEFF] border border-[#C6E2FF] text-[#14264B] text-[12.5px] font-bold tracking-tight shadow-2xs mb-4">
                <Rocket className="w-3.5 h-3.5 text-[#2466C5]" />
                <span>Ready to Begin?</span>
              </span>

              <h2
                id="final-cta-heading"
                className="font-heading font-extrabold text-[clamp(1.9rem,3.4vw,2.65rem)] leading-[1.15] tracking-[-0.02em] text-[#14264B]"
              >
                <span className="block">Let&apos;s Build Your</span>
                <span className="block">
                  Law Career{" "}
                  <span className="relative inline-block">
                    <span>Together</span>
                    <svg
                      viewBox="0 0 150 14"
                      className="absolute left-0 -bottom-1.5 w-full h-3 text-[#E8B44D]"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 9C42 3 98 2 146 7"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
              </h2>

              <p className="mt-4 text-[15.5px] sm:text-[16px] text-[#536A83] leading-relaxed font-medium max-w-[430px]">
                Join The Law Kaksha today and take the first step towards your CA
                Foundation &amp; CSEET goals.
              </p>

              <div className="mt-7">
                <Button href="/courses" variant="primary" size="lg">
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>

            {/* RIGHT SIDE — 3D Wooden Gavel & Stacked LAW Books */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: 0.1, ease: "easeOut" }}
              className="lg:col-span-6 relative flex justify-center lg:justify-end select-none pointer-events-none"
            >
              {/* Soft Circular Pastel-Blue Backdrop */}
              <div
                aria-hidden="true"
                className="absolute left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-14 top-1/2 -translate-y-1/2 w-[230px] h-[230px] sm:w-[290px] sm:h-[290px] rounded-full bg-[#DDEEFF]/85"
              />

              {/* Golden Radiating Accent Strokes */}
              <motion.svg
                viewBox="0 0 80 80"
                animate={{ opacity: [0.7, 1, 0.7], scale: [0.97, 1.03, 0.97] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                className="hidden sm:block absolute left-6 lg:left-10 top-8 w-14 h-14 text-[#E8B44D] z-10"
                fill="none"
                aria-hidden="true"
              >
                <path d="M52 50L22 30" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                <path d="M62 32L50 10" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                <path d="M46 66L16 66" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </motion.svg>

              <Image
                src="/images/hero/cta-gavel-books.jpg"
                alt="3D wooden judge's gavel resting on stacked navy-blue law books"
                width={760}
                height={760}
                className="relative z-20 w-full max-w-[330px] sm:max-w-[360px] h-auto object-contain mix-blend-multiply drop-shadow-[0_18px_32px_rgba(20,38,75,0.16)]"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
