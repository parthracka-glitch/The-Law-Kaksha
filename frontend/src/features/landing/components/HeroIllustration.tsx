"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

export function HeroIllustration() {
  return (
    <div className="relative w-full h-[360px] sm:h-[440px] lg:h-[520px] select-none pointer-events-none flex items-end justify-center lg:justify-end">
      {/* Background Classical Courthouse / Academy Building */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="absolute right-[-4%] sm:right-[2%] top-[-6%] w-[96%] sm:w-[92%] max-w-[560px] z-0"
      >
        <svg
          viewBox="0 0 600 420"
          className="w-full h-auto drop-shadow-[0_18px_40px_rgba(83,130,185,0.18)]"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="domeGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9ED4FF" />
              <stop offset="55%" stopColor="#D7EEFF" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
            <linearGradient id="marbleWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E6F3FF" />
            </linearGradient>
            <linearGradient id="marbleShadow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#CBE4FA" />
              <stop offset="100%" stopColor="#F4FAFF" />
            </linearGradient>
            <linearGradient id="columnGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#DCEEFF" />
              <stop offset="45%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#C8E2FA" />
            </linearGradient>
          </defs>

          {/* Dome Finial */}
          <rect x="297" y="18" width="6" height="22" rx="3" fill="#E8C677" />
          <circle cx="300" cy="18" r="5" fill="#F6D88C" />

          {/* Classical Dome */}
          <path
            d="M235 125C235 72 264 38 300 38C336 38 365 72 365 125H235Z"
            fill="url(#domeGrad)"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <path
            d="M268 125C268 78 282 44 300 38M332 125C332 78 318 44 300 38"
            stroke="#FFFFFF"
            strokeOpacity="0.55"
            strokeWidth="2"
          />
          {/* Dome Drum */}
          <rect x="225" y="122" width="150" height="32" rx="4" fill="url(#marbleWall)" />
          <rect x="218" y="118" width="164" height="8" rx="4" fill="#FFFFFF" />
          {[242, 266, 290, 314, 338].map((x) => (
            <rect
              key={x}
              x={x}
              y="129"
              width="12"
              height="18"
              rx="6"
              fill="#B7D9F7"
            />
          ))}

          {/* Left & Right Wings */}
          <rect x="52" y="210" width="496" height="165" rx="6" fill="url(#marbleShadow)" />
          <rect x="52" y="202" width="496" height="12" rx="4" fill="#FFFFFF" />

          {/* Wing Windows */}
          {[76, 114, 152, 424, 462, 500].map((x) => (
            <g key={x}>
              <rect x={x} y="232" width="22" height="36" rx="11" fill="#A9D2F5" />
              <rect x={x} y="286" width="22" height="42" rx="4" fill="#BBDDF9" />
            </g>
          ))}

          {/* Central Portico & Pediment */}
          <rect x="192" y="190" width="216" height="185" fill="url(#marbleWall)" />
          <polygon
            points="178,194 300,142 422,194"
            fill="#FFFFFF"
            stroke="#D6EBFB"
            strokeWidth="2"
          />
          <polygon points="198,190 300,152 402,190" fill="#E3F2FF" />

          {/* Portico Columns */}
          {[210, 248, 286, 324, 362].map((x) => (
            <g key={x}>
              <rect x={x - 3} y="194" width="24" height="7" rx="2" fill="#FFFFFF" />
              <rect x={x} y="201" width="18" height="150" fill="url(#columnGrad)" />
              <rect x={x - 3} y="348" width="24" height="8" rx="2" fill="#E1F0FD" />
            </g>
          ))}
        </svg>
      </motion.div>

      {/* Floating Golden Scales of Justice (Upper Right) */}
      <motion.div
        animate={{ y: [0, -10, 0], rotate: [0, 2.5, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-[2%] sm:right-[4%] top-[6%] w-16 sm:w-20 lg:w-24 z-10"
      >
        <svg viewBox="0 0 110 110" className="w-full h-auto drop-shadow-[0_12px_20px_rgba(180,130,30,0.28)]" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="gold3d" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE998" />
              <stop offset="45%" stopColor="#E9B443" />
              <stop offset="100%" stopColor="#A97415" />
            </linearGradient>
          </defs>
          <path d="M55 14V88" stroke="url(#gold3d)" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="55" cy="90" rx="22" ry="6" fill="url(#gold3d)" />
          <ellipse cx="55" cy="87" rx="14" ry="4" fill="#FFE68D" />
          <path d="M22 30Q55 22 88 30" stroke="url(#gold3d)" strokeWidth="5" strokeLinecap="round" />
          <circle cx="55" cy="14" r="5" fill="#FFE68D" />
          <path d="M22 30L12 58M22 30L32 58" stroke="#D9A134" strokeWidth="2.2" />
          <path d="M9 58C9 65 35 65 35 58H9Z" fill="url(#gold3d)" />
          <path d="M88 30L78 58M88 30L98 58" stroke="#D9A134" strokeWidth="2.2" />
          <path d="M75 58C75 65 101 65 101 58H75Z" fill="url(#gold3d)" />
        </svg>
      </motion.div>

      {/* Drifting Paper Sheets */}
      <motion.div
        animate={{ y: [0, -8, 0], x: [0, 4, 0], rotate: [-8, -2, -8] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="hidden sm:block absolute left-[8%] top-[8%] w-12 z-10 opacity-90"
      >
        <svg viewBox="0 0 60 44" className="w-full h-auto drop-shadow-md" fill="none" aria-hidden="true">
          <path d="M6 12C20 4 40 16 54 8L48 36C34 42 16 32 4 38L6 12Z" fill="#FFFFFF" />
          <path d="M12 18H36M11 25H30" stroke="#CFE3F7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </motion.div>

      <motion.div
        animate={{ y: [0, 7, 0], rotate: [10, 16, 10] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.7 }}
        className="hidden sm:block absolute right-[-1%] top-[36%] w-11 z-10 opacity-90"
      >
        <svg viewBox="0 0 60 44" className="w-full h-auto drop-shadow-md" fill="none" aria-hidden="true">
          <path d="M8 10C22 18 38 4 54 12L46 38C30 30 16 40 4 34L8 10Z" fill="#FFFFFF" />
        </svg>
      </motion.div>

      {/* Main 3D Cartoon Student Trio Image */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, delay: 0.15, ease: "easeOut" }}
        className="relative z-20 w-full max-w-[560px] lg:max-w-[610px] flex items-end justify-center lg:justify-end lg:translate-y-6"
      >
        <Image
          src="/images/hero/cheerful-law-student-trio.png"
          alt="Three cheerful 3D cartoon CA Foundation and CSEET students holding law textbook and tablet"
          width={1408}
          height={960}
          priority
          className="w-full h-auto object-contain drop-shadow-[0_18px_36px_rgba(16,35,71,0.2)]"
        />
      </motion.div>
    </div>
  );
}
