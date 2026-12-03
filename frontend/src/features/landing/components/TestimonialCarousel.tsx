"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { StudentTestimonial } from "../data/testimonials";
import { TestimonialCard } from "./TestimonialCard";

interface TestimonialCarouselProps {
  testimonials: StudentTestimonial[];
}

export function TestimonialCarousel({
  testimonials,
}: TestimonialCarouselProps) {
  const [activePage, setActivePage] = useState(0);

  // With 4 genuine testimonials and 3 visible on desktop, we have 2 clean window positions:
  // Page 0 -> [0, 1, 2], Page 1 -> [1, 2, 3]
  const totalPages = Math.max(1, testimonials.length - 2);
  const visibleDesktop = testimonials.slice(activePage, activePage + 3);

  const handlePrev = () => {
    setActivePage((prev) => (prev === 0 ? totalPages - 1 : prev - 1));
  };

  const handleNext = () => {
    setActivePage((prev) => (prev + 1) % totalPages);
  };

  return (
    <div className="w-full">
      {/* Desktop & Tablet Carousel Window */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activePage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="flex md:grid overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 pb-2 md:pb-0 no-scrollbar"
        >
          {visibleDesktop.map((item) => (
            <div key={item.id} className="min-w-[84%] sm:min-w-[65%] md:min-w-0 snap-center">
              <TestimonialCard testimonial={item} />
            </div>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Pagination Dots & Subtle Controls */}
      {totalPages > 1 && (
        <div className="mt-7 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous testimonials"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-full bg-white/80 hover:bg-white text-[#102347] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="Testimonial slides">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const isActive = idx === activePage;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show testimonial group ${idx + 1}`}
                  onClick={() => setActivePage(idx)}
                  className={`h-2.5 rounded-full transition-all duration-250 cursor-pointer ${
                    isActive
                      ? "w-6 bg-[#3D7BD9]"
                      : "w-2.5 bg-[#B3D2F2] hover:bg-[#8FBCEB]"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next testimonials"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-full bg-white/80 hover:bg-white text-[#102347] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
