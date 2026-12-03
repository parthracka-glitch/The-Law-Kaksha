"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { apiRequest } from "@/lib/api";
import { LANDING_COURSES, type LandingCourseItem } from "../data/courses";
import { CourseCard } from "./CourseCard";

interface ApiCourse {
  id: string;
  title?: string;
  description?: string;
  exam_body?: string;
  availability?: string;
}

export function CoursesSection() {
  const [courses, setCourses] = useState<LandingCourseItem[]>(LANDING_COURSES);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ courses?: ApiCourse[] }>("/api/courses")
      .then((res) => {
        if (cancelled || !res.success || !Array.isArray(res.data?.courses) || res.data.courses.length === 0) {
          return;
        }
        const live = res.data.courses;
        setCourses(
          LANDING_COURSES.map((fallback, idx) => {
            const match =
              live.find((c) => c.id === fallback.id || c.id === `course-${fallback.id}` || (fallback.id === "question-bank" && c.id.includes("qbank"))) ||
              live[idx];
            if (!match) return fallback;
            return {
              ...fallback,
              href: `/product/${match.id}`,
              tagline: match.availability === "coming_soon" ? "Coming Soon • Pre-Register" : fallback.tagline,
            };
          })
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <section
      id="courses"
      aria-labelledby="courses-heading"
      className="relative w-full bg-gradient-to-b from-white via-[#F5FAFF] to-[#EAF5FF] py-14 sm:py-18 lg:py-22 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-10">
          {/* LEFT AREA — Section Introduction */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="lg:col-span-5 text-center lg:text-left flex flex-col items-center lg:items-start"
          >
            {/* Eyebrow Pill */}
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#D8EDFF] text-[#1E56A0] text-[12.5px] font-bold tracking-tight mb-4">
              Our Courses
            </span>

            {/* Bold Headline */}
            <h2
              id="courses-heading"
              className="font-heading font-extrabold text-[clamp(1.85rem,3.1vw,2.55rem)] leading-[1.15] tracking-[-0.02em] text-[#102347]"
            >
              <span className="block">Comprehensive</span>
              <span className="block">Courses for Your Success</span>
            </h2>

            {/* Supporting Description */}
            <p className="mt-3.5 text-[15.5px] sm:text-[16px] text-[#536A83] leading-relaxed font-medium max-w-[390px]">
              From conceptual basics to exam-ready practice, built for CA
              Foundation &amp; CSEET aspirants.
            </p>

            {/* Primary CTA */}
            <div className="mt-7">
              <Button href="/courses" variant="primary" size="lg">
                <span>Explore All Courses</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>

          {/* RIGHT AREA — Three Horizontally Arranged Pastel Course Cards */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              {courses.map((course, idx) => (
                <CourseCard key={course.id} course={course} index={idx} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
