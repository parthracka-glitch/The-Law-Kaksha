"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { apiRequest } from "@/lib/api";
import { STUDENT_TESTIMONIALS, type StudentTestimonial } from "../data/testimonials";
import { TestimonialCarousel } from "./TestimonialCarousel";

interface ApiReview {
  id?: string;
  _id?: string;
  name?: string;
  studentName?: string;
  exam?: string;
  designation?: string;
  comment?: string;
  quote?: string;
  rating?: number;
}

const AVATAR_COLORS = [
  "bg-[#D8EDFF] text-[#1E56A0]",
  "bg-[#FFF0C9] text-[#9A6700]",
  "bg-[#DDF4DF] text-[#1D6B37]",
  "bg-[#FFE3E8] text-[#9B1C31]",
];

export function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState<StudentTestimonial[]>(STUDENT_TESTIMONIALS);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ reviews?: ApiReview[] } | ApiReview[]>("/api/reviews")
      .then((res) => {
        if (cancelled || !res.success || !res.data) return;
        const list = Array.isArray(res.data) ? res.data : res.data.reviews || [];
        if (!Array.isArray(list) || list.length === 0) return;

        const mapped: StudentTestimonial[] = list.map((r, idx) => {
          const name = r.name || r.studentName || "Verified Aspirant";
          const initials = name
            .split(" ")
            .map((p) => p[0])
            .join("")
            .toUpperCase()
            .slice(0, 2) || "LK";
          return {
            id: r.id || r._id || `rev-${idx}`,
            name,
            initials,
            designation: r.designation || r.exam || "CA Foundation / CSEET",
            quote: r.quote || r.comment || "",
            rating: typeof r.rating === "number" ? r.rating : 5,
            avatarBgClass: AVATAR_COLORS[idx % AVATAR_COLORS.length],
          };
        }).filter((t) => Boolean(t.quote));

        if (mapped.length >= 3) {
          setTestimonials(mapped);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="relative w-full bg-gradient-to-b from-[#D7ECFF] via-[#E1F0FF] to-[#ECF6FF] pt-16 pb-16 sm:pt-20 sm:pb-20 overflow-hidden"
    >
      {/* Top Organic White Wave Transition from Why Choose Section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="w-full h-10 sm:h-14"
          fill="none"
        >
          <path
            d="M0 0H1440V28C1240 68 1020 62 780 32C540 2 280 8 0 46V0Z"
            fill="#F0F7FF"
          />
        </svg>
      </div>

      {/* Subtle Cloud Decorative Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-20 w-72 h-72 rounded-full bg-white/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-12 w-72 h-72 rounded-full bg-white/40 blur-3xl"
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="text-center max-w-[560px] mx-auto mb-10 sm:mb-12"
        >
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/80 backdrop-blur-sm text-[#102347] text-[12.5px] font-bold tracking-tight shadow-xs mb-3.5">
            Real Stories
          </span>
          <h2
            id="testimonials-heading"
            className="font-heading font-extrabold text-[clamp(1.85rem,3.2vw,2.55rem)] leading-[1.15] tracking-[-0.02em] text-[#102347]"
          >
            What Our Students Say
          </h2>
        </motion.div>

        {/* Three Horizontal Cards + Functional Pagination */}
        <TestimonialCarousel testimonials={testimonials} />
      </div>
    </section>
  );
}
