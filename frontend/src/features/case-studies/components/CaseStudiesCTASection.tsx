"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function CaseStudiesCTASection({
  onExploreAll,
}: {
  onExploreAll?: () => void;
}) {
  return (
    <section
      aria-labelledby="case-studies-cta-heading"
      className="relative w-full py-10 sm:py-14 overflow-hidden"
    >
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] sm:rounded-[32px] bg-gradient-to-r from-[#DCEEFF] via-[#E8F4FF] to-[#D6EBFF] border border-white shadow-[0_20px_48px_-14px_rgba(16,35,71,0.12)] px-6 py-9 sm:px-10 sm:py-11">
          {/* Soft Cloud Bank */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3 right-0 w-[340px] sm:w-[440px] h-24 opacity-90"
          >
            <svg viewBox="0 0 460 100" fill="none" className="w-full h-full">
              <path
                d="M10 100C40 58 104 54 148 80C190 42 268 40 314 74C354 38 416 44 460 76V100H10Z"
                fill="#FFFFFF"
                fillOpacity="0.92"
              />
            </svg>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            {/* Left Copy & CTA */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="lg:col-span-7 text-center lg:text-left flex flex-col items-center lg:items-start"
            >
              <h2
                id="case-studies-cta-heading"
                className="font-heading font-extrabold text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.02em] text-[#102347]"
              >
                Want to Dive Deeper?
              </h2>
              <p className="mt-3 text-[15px] sm:text-[16px] text-[#3E5773] leading-relaxed font-medium max-w-[460px]">
                Explore more case studies and strengthen your understanding of law with The Law Kaksha.
              </p>
              <div className="mt-6">
                {onExploreAll ? (
                  <Button type="button" onClick={onExploreAll} variant="primary" size="lg">
                    <span>Explore All Case Studies</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button href="/courses" variant="primary" size="lg">
                    <span>Explore All Case Studies</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </motion.div>

            {/* Right 3D Gavel, Stacked Law Books & Golden Scale */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="lg:col-span-5 flex justify-center lg:justify-end"
            >
              <div className="relative w-full max-w-[290px]">
                <Image
                  src="/images/hero/cta-gavel-books.jpg"
                  alt="3D wooden judge gavel, stacked law books, and golden balance scale of justice"
                  width={600}
                  height={420}
                  className="w-full h-auto rounded-2xl object-contain mix-blend-multiply drop-shadow-[0_14px_26px_rgba(16,35,71,0.16)]"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
