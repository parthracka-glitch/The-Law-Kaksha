"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Search } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { CATALOG_COURSES, type CatalogCourse } from "../data/catalog";
import { CourseCard3DVisual } from "./CourseCatalogIllustration";

interface ApiCatalogItem {
  id: string;
  slug?: string;
  title?: string;
  description?: string;
  price?: number;
  original_price?: number;
  examBody?: string;
  pages_or_duration?: string;
  comingSoon?: boolean;
}

const EXAM_FILTERS = [
  { id: "all", label: "All Resources" },
  { id: "ICAI", label: "ICAI • CA Foundation" },
  { id: "ICSI", label: "ICSI • CSEET" },
] as const;

function CatalogCourseCard({
  course,
  index,
}: {
  course: CatalogCourse;
  index: number;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: "easeOut" }}
      className={`group flex flex-col justify-between rounded-[26px] border ${course.borderClass} ${course.cardBgClass} p-5 sm:p-6 shadow-[0_14px_34px_-10px_rgba(16,35,71,0.1)] hover:shadow-[0_22px_44px_-10px_rgba(16,35,71,0.16)] hover:-translate-y-1.5 transition-all duration-300 h-full`}
    >
      <div>
        {/* Prominent 3D Illustration */}
        <div className="flex justify-center pt-1 pb-4 transition-transform duration-300 group-hover:scale-105">
          <CourseCard3DVisual visual={course.visual} />
        </div>

        {/* Exam Category Badge + Units */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold tracking-tight ${course.badgeClass}`}
          >
            {course.examLabel}
          </span>
          <span className="text-[11px] font-bold text-[#536A83]">
            {course.unitsLabel}
          </span>
        </div>

        {/* Complete Course Title */}
        <h3 className="font-heading text-[17.5px] font-extrabold text-[#102347] leading-[1.25] tracking-tight">
          {course.title}
        </h3>

        {/* Short Actual Description */}
        <p className="mt-2 text-[12.5px] text-[#536A83] leading-[1.55] font-medium line-clamp-3">
          {course.description}
        </p>
      </div>

      {/* Price & View Course CTA */}
      <div className="mt-5 pt-4 border-t border-white/60 flex items-center justify-between gap-3">
        <div>
          <span className="font-heading text-[17px] font-extrabold text-[#102347]">
            {course.priceLabel}
          </span>
          {course.mrpLabel && (
            <span className="ml-1.5 text-[12px] text-[#7B90A6] line-through font-semibold">
              {course.mrpLabel}
            </span>
          )}
        </div>

        <Link
          href={course.href}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#102347] hover:bg-[#0A1833] text-white text-[12.5px] font-bold shadow-xs transition-all duration-200 group-hover:gap-2"
        >
          <span>View Course</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </motion.article>
  );
}

export function CourseCatalogGrid() {
  const [selectedExam, setSelectedExam] = useState<"all" | "ICAI" | "ICSI">(
    "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [courses, setCourses] = useState<CatalogCourse[]>(CATALOG_COURSES);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ products?: ApiCatalogItem[]; items?: ApiCatalogItem[] }>("/api/catalog")
      .then((res) => {
        if (cancelled || !res.success || !res.data) return;
        const live = res.data.products || res.data.items || [];
        if (!Array.isArray(live) || live.length === 0) return;

        setCourses(
          CATALOG_COURSES.map((fallback) => {
            const match = live.find(
              (item) =>
                item.id === fallback.id ||
                item.slug === fallback.slug ||
                (fallback.id === "course-cseet-pass" && item.id === "course-cseet")
            );
            if (!match) return fallback;
            const livePrice = typeof match.price === "number" && match.price > 0 ? match.price : null;
            const liveMrp = typeof match.original_price === "number" && match.original_price > 0 ? match.original_price : null;
            return {
              ...fallback,
              title: match.title || fallback.title,
              description: match.description || fallback.description,
              priceAmount: livePrice ? `₹${livePrice}` : fallback.priceAmount,
              priceLabel: livePrice
                ? `${`₹${livePrice}`} ${fallback.pricePeriod === "/one-time" ? "one-time" : "/ month"}`
                : fallback.priceLabel,
              mrpLabel: liveMrp ? `₹${liveMrp}` : fallback.mrpLabel,
              unitsLabel: match.comingSoon ? "Coming Soon" : match.pages_or_duration || fallback.unitsLabel,
              href: `/product/${match.id || fallback.id}`,
            };
          })
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredCourses = courses.filter((course) => {
    const matchesExam =
      selectedExam === "all" || course.examBody === selectedExam;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      course.title.toLowerCase().includes(q) ||
      course.description.toLowerCase().includes(q);
    return matchesExam && matchesSearch;
  });

  return (
    <section
      id="catalogue"
      aria-labelledby="catalogue-heading"
      className="relative w-full bg-[#F6FAFF] py-14 sm:py-18 lg:py-20"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-[620px] mx-auto mb-10">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#D8EDFF] text-[#1E56A0] text-[12px] font-bold tracking-tight mb-3.5">
            Catalogue
          </span>
          <h2
            id="catalogue-heading"
            className="font-heading font-extrabold text-[clamp(1.85rem,3.2vw,2.5rem)] leading-[1.15] tracking-[-0.02em] text-[#102347]"
          >
            Find the Right Learning Resource
          </h2>
          <p className="mt-3 text-[15.5px] text-[#536A83] leading-relaxed font-medium">
            Explore our carefully structured learning resources designed to make
            your preparation easier and more effective.
          </p>
        </div>

        {/* Filter Pills & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {EXAM_FILTERS.map((filter) => {
              const isActive = selectedExam === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setSelectedExam(filter.id)}
                  className={`px-4 py-2 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#102347] text-white shadow-sm"
                      : "bg-white text-[#536A83] border border-[#DFECFA] hover:text-[#102347]"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-[270px]">
            <Search className="w-4 h-4 text-[#7B90A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search CA or CSEET notes..."
              aria-label="Search courses and study materials"
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#DFECFA] text-[13.5px] text-[#102347] placeholder:text-[#8BA0B5] focus:outline-none focus:ring-2 focus:ring-[#1E56A0]/25"
            />
          </div>
        </div>

        {/* 4-Card Grid */}
        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {filteredCourses.map((course, idx) => (
              <CatalogCourseCard key={course.id} course={course} index={idx} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[24px] p-10 text-center border border-[#E5F1FC]">
            <p className="font-heading text-base font-bold text-[#102347]">
              No matching resources found.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedExam("all");
                setSearchQuery("");
              }}
              className="mt-3 text-sm font-bold text-[#1E56A0] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
