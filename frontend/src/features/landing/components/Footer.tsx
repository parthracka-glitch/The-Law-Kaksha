"use client";

import React from "react";
import Link from "next/link";
import { Send } from "lucide-react";

function YoutubeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" />
    </svg>
  );
}

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const FOOTER_LINKS = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/courses" },
  { label: "About", href: "/about" },
  { label: "Reviews", href: "/reviews" },
  { label: "FAQs", href: "/#faq" },
  { label: "Contact", href: "/contact" },
];

const SOCIAL_LINKS = [
  {
    name: "YouTube",
    href: "https://www.youtube.com/@thelawkaksha",
    icon: YoutubeIcon,
    bgClass: "bg-[#FEECEB] text-[#E53935] hover:bg-[#FDDAD7]",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/thelawkaksha",
    icon: InstagramIcon,
    bgClass: "bg-[#FCECF4] text-[#D63384] hover:bg-[#FAD8E9]",
  },
  {
    name: "Telegram",
    href: "https://t.me/thelawkaksha",
    icon: Send,
    bgClass: "bg-[#E6F3FF] text-[#0088CC] hover:bg-[#D2EAFF]",
  },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-white border-t border-[#EBF2FA] pt-10 pb-8">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* ROW 1 — Logo, Navigation, Social Icons */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8">
          {/* LEFT: Law Kaksha Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#102347]/30 rounded-full pr-2"
          >
            <div className="w-9 h-9 rounded-full bg-[#EAF7FF] border border-[#D8EDFF] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <svg
                viewBox="0 0 40 40"
                className="w-5.5 h-5.5 text-[#1E56A0]"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M20 6V33M13 33H27M9 13H31"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M11 13L7 22C7 24.2 8.8 25.5 11 25.5C13.2 25.5 15 24.2 15 22L11 13Z"
                  fill="#D8EDFF"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M29 13L25 22C25 24.2 26.8 25.5 29 25.5C31.2 25.5 33 24.2 33 22L29 13Z"
                  fill="#D8EDFF"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle cx="20" cy="6" r="2.2" fill="#102347" />
              </svg>
            </div>
            <div className="flex flex-col leading-[1.08]">
              <span className="font-heading text-[10.5px] font-bold tracking-wide text-[#536A83]">
                The
              </span>
              <span className="font-heading text-[16px] font-extrabold tracking-tight text-[#102347]">
                Law Kaksha
              </span>
            </div>
          </Link>

          {/* CENTER: Horizontal Navigation */}
          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 sm:gap-x-8"
          >
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-[14px] font-semibold text-[#536A83] hover:text-[#102347] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* RIGHT: Verified Social Profiles */}
          <div className="flex items-center gap-3 md:pl-6 md:border-l md:border-[#EBF2FA]">
            {SOCIAL_LINKS.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow The Law Kaksha on ${social.name}`}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 ${social.bgClass}`}
                >
                  <Icon className="w-4.5 h-4.5" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Thin Horizontal Divider */}
        <div className="border-t border-[#EBF2FA]" />

        {/* ROW 2 — Copyright & Tagline */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-[12.5px] font-medium text-[#536A83]">
          <p className="text-center sm:text-left">
            &copy; {currentYear} The Law Kaksha. All rights reserved.
          </p>
          <p className="text-center sm:text-right">
            Study Smart. Crack Better. <span aria-hidden="true">❤️</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
