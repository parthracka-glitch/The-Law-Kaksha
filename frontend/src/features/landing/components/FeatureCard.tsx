"use client";

import React from "react";
import { motion } from "framer-motion";
import type { WhyChooseFeatureItem } from "../data/features";

interface FeatureCardProps {
  feature: WhyChooseFeatureItem;
  index: number;
}

export function FeatureCard({ feature, index }: FeatureCardProps) {
  const Icon = feature.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: "easeOut" }}
      className="group flex flex-col sm:flex-row items-center text-center sm:text-left gap-2.5 sm:gap-4 bg-white/95 backdrop-blur-sm rounded-[20px] sm:rounded-[24px] px-3.5 py-4 sm:px-5 sm:py-4.5 border border-[#E7F1FC] shadow-[0_14px_34px_-10px_rgba(20,38,75,0.08)] hover:shadow-[0_20px_42px_-10px_rgba(20,38,75,0.14)] hover:-translate-y-1 transition-all duration-250"
    >
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#DDEEFF] text-[#2466C5] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
        <Icon className="w-5 h-5 sm:w-5.5 sm:h-5.5 stroke-[2]" />
      </div>
      <div className="min-w-0">
        <h3 className="font-heading text-[13.5px] sm:text-[16px] font-extrabold text-[#14264B] leading-snug">
          {feature.title}
        </h3>
        <p className="text-[11.5px] sm:text-[12.5px] font-medium text-[#66758A] leading-snug mt-0.5">
          {feature.description}
        </p>
      </div>
    </motion.div>
  );
}
