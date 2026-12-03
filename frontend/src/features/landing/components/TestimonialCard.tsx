"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import type { StudentTestimonial } from "../data/testimonials";

interface TestimonialCardProps {
  testimonial: StudentTestimonial;
}

export function TestimonialCard({ testimonial }: TestimonialCardProps) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="bg-white rounded-[22px] p-5 sm:p-6 border border-white/90 shadow-[0_14px_34px_-10px_rgba(16,35,71,0.09)] hover:shadow-[0_20px_42px_-10px_rgba(16,35,71,0.14)] transition-shadow duration-250 flex flex-col justify-between h-full"
    >
      {/* Top Row: Circular Portrait/Avatar + Quote */}
      <div className="flex items-start gap-4">
        <div className="shrink-0">
          {testimonial.avatarUrl ? (
            <Image
              src={testimonial.avatarUrl}
              alt={testimonial.name}
              width={56}
              height={56}
              className="w-13 h-13 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-[#E6F2FF]"
            />
          ) : (
            <div
              aria-hidden="true"
              className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-heading font-extrabold text-[15px] border-2 border-white shadow-xs ${testimonial.avatarBgClass}`}
            >
              {testimonial.initials}
            </div>
          )}
        </div>

        <p className="text-[13px] sm:text-[13.5px] text-[#536A83] leading-[1.6] font-medium">
          &ldquo;{testimonial.quote}&rdquo;
        </p>
      </div>

      {/* Bottom: Author Info + Star Rating */}
      <div className="mt-5 pt-3.5 border-t border-[#F0F5FA] flex items-end justify-between gap-3">
        <div>
          <h3 className="font-heading text-[14.5px] font-extrabold text-[#102347] leading-tight">
            {testimonial.name}
          </h3>
          <p className="text-[11.5px] font-medium text-[#536A83] mt-0.5 leading-snug">
            {testimonial.designation}
          </p>
        </div>

        <div
          className="flex items-center gap-0.5 text-[#F6B93B] shrink-0"
          aria-label={`Rated ${testimonial.rating} out of 5 stars`}
        >
          {Array.from({ length: testimonial.rating }).map((_, idx) => (
            <Star key={idx} className="w-3.5 h-3.5 fill-current" />
          ))}
        </div>
      </div>
    </motion.article>
  );
}
