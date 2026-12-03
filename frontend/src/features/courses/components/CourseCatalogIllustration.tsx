"use client";

import React from "react";
import type { CourseCardVisual } from "../data/catalog";

export function CoursesHero3DIllustration() {
  return (
    <svg
      viewBox="0 0 540 400"
      className="w-full max-w-[520px] h-auto drop-shadow-[0_18px_36px_rgba(16,35,71,0.16)] select-none pointer-events-none"
      fill="none"
      role="img"
      aria-label="3D cartoon student holding an open law book beside stacked books, miniature courthouse, and golden scales of justice"
    >
      <defs>
        <radialGradient id="chSkin" cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFE5D0" />
          <stop offset="65%" stopColor="#F6BC96" />
          <stop offset="100%" stopColor="#DC956D" />
        </radialGradient>
        <linearGradient id="chHoodie" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B62A8" />
          <stop offset="100%" stopColor="#162A52" />
        </linearGradient>
        <linearGradient id="chGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="50%" stopColor="#EBB035" />
          <stop offset="100%" stopColor="#A96E0E" />
        </linearGradient>
        <linearGradient id="chMarble" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DCEEFF" />
        </linearGradient>
      </defs>

      {/* Soft Cloud Base */}
      <ellipse cx="275" cy="360" rx="220" ry="22" fill="#FFFFFF" fillOpacity="0.85" />

      {/* Miniature Courthouse (Back Right) */}
      <g transform="translate(275, 42)">
        <path d="M72 48C72 22 92 8 115 8C138 8 158 22 158 48H72Z" fill="#CFE8FF" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="64" y="48" width="102" height="18" rx="3" fill="#FFFFFF" />
        <rect x="26" y="88" width="178" height="114" rx="6" fill="url(#chMarble)" />
        <polygon points="44,90 115,58 186,90" fill="#FFFFFF" stroke="#D5EAFC" strokeWidth="2" />
        {[58, 84, 110, 136, 162].map((x) => (
          <rect key={x} x={x} y="92" width="10" height="94" rx="3" fill="#FFFFFF" />
        ))}
      </g>

      {/* Stacked Colourful Study Books (Right Foreground) */}
      <g transform="translate(290, 232)">
        <rect x="0" y="72" width="192" height="32" rx="8" fill="#8C5230" />
        <rect x="16" y="77" width="160" height="22" rx="4" fill="#F5EFE3" />
        <rect x="14" y="40" width="168" height="32" rx="8" fill="#234A85" />
        <rect x="30" y="45" width="136" height="22" rx="4" fill="#F5EFE3" />
        <rect x="32" y="10" width="136" height="30" rx="8" fill="#E8B038" />
        <rect x="46" y="15" width="108" height="20" rx="4" fill="#FFF7E0" />
      </g>

      {/* Golden Scales of Justice (Floating Upper Left-Center) */}
      <g transform="translate(222, 62)">
        <path d="M44 10V78" stroke="url(#chGold)" strokeWidth="5.5" strokeLinecap="round" />
        <ellipse cx="44" cy="80" rx="18" ry="5" fill="url(#chGold)" />
        <path d="M14 26Q44 18 74 26" stroke="url(#chGold)" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M14 26L5 52M14 26L23 52" stroke="#D19426" strokeWidth="2" />
        <path d="M2 52C2 59 26 59 26 52H2Z" fill="url(#chGold)" />
        <path d="M74 26L65 52M74 26L83 52" stroke="#D19426" strokeWidth="2" />
        <path d="M62 52C62 59 86 59 86 52H62Z" fill="url(#chGold)" />
      </g>

      {/* Friendly 3D Student Holding Open Law Book (Left-Center) */}
      <g transform="translate(48, 76)">
        <path d="M42 264C46 198 80 174 128 174C176 174 206 200 212 264H42Z" fill="url(#chHoodie)" />
        <rect x="112" y="142" width="32" height="36" rx="14" fill="url(#chSkin)" />
        <ellipse cx="128" cy="104" rx="44" ry="48" fill="url(#chSkin)" />
        {/* Hair */}
        <path d="M82 96C76 54 104 30 138 34C170 38 184 68 176 98C162 72 142 66 118 70C100 72 90 80 82 96Z" fill="#2B1D15" />
        {/* Glasses & Eyes */}
        <circle cx="111" cy="102" r="14" stroke="#1E2738" strokeWidth="3.2" fill="#FFFFFF" fillOpacity="0.16" />
        <circle cx="146" cy="102" r="14" stroke="#1E2738" strokeWidth="3.2" fill="#FFFFFF" fillOpacity="0.16" />
        <line x1="125" y1="102" x2="132" y2="102" stroke="#1E2738" strokeWidth="3" />
        <circle cx="111" cy="102" r="4.8" fill="#1C1410" />
        <circle cx="146" cy="102" r="4.8" fill="#1C1410" />
        <path d="M112 124Q128 136 144 124" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />

        {/* Open Law Book */}
        <g transform="translate(56, 178)">
          <path d="M0 18L72 34L144 14L138 78L72 94L6 78L0 18Z" fill="#1E3F73" />
          <path d="M8 20L70 34V84L12 70L8 20Z" fill="#FFFFFF" />
          <path d="M136 16L74 34V84L132 70L136 16Z" fill="#F2F7FC" />
          <line x1="22" y1="38" x2="58" y2="45" stroke="#B7D0E8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="22" y1="50" x2="58" y2="57" stroke="#B7D0E8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="86" y1="45" x2="122" y2="38" stroke="#B7D0E8" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

export function CourseCard3DVisual({
  visual,
  className = "w-40 h-32",
}: {
  visual: CourseCardVisual;
  className?: string;
}) {
  if (visual === "ca-laws") {
    return (
      <svg viewBox="0 0 180 140" className={`${className} drop-shadow-[0_12px_18px_rgba(16,35,71,0.14)]`} fill="none" aria-hidden="true">
        <ellipse cx="90" cy="126" rx="64" ry="8" fill="#102347" fillOpacity="0.1" />
        {/* Miniature Courthouse */}
        <rect x="108" y="42" width="54" height="58" rx="4" fill="#FFFFFF" />
        <polygon points="104,44 135,24 166,44" fill="#D8EDFF" />
        {[116, 128, 140, 152].map((x) => (
          <rect key={x} x={x} y="48" width="5" height="44" rx="2" fill="#CFE5FA" />
        ))}
        {/* Hardcover Law Book */}
        <rect x="20" y="34" width="68" height="86" rx="8" fill="#234A85" />
        <rect x="28" y="42" width="52" height="70" rx="4" stroke="#FFE29A" strokeOpacity="0.55" strokeWidth="1.5" />
        {/* Golden Scales */}
        <path d="M54 54V86M40 62Q54 57 68 62" stroke="#F7CE68" strokeWidth="3" strokeLinecap="round" />
        <path d="M36 78C36 83 46 83 46 78H36ZM62 78C62 83 72 83 72 78H62Z" fill="#F7CE68" />
        {/* Wooden Gavel */}
        <g transform="translate(80, 74) rotate(-24)">
          <rect x="24" y="20" width="8" height="36" rx="4" fill="#8C4F28" />
          <rect x="10" y="8" width="36" height="16" rx="5" fill="#A66236" />
          <rect x="12" y="7" width="6" height="18" rx="2" fill="#F5C451" />
          <rect x="38" y="7" width="6" height="18" rx="2" fill="#F5C451" />
        </g>
      </svg>
    );
  }

  if (visual === "cseet-laws") {
    return (
      <svg viewBox="0 0 180 140" className={`${className} drop-shadow-[0_12px_18px_rgba(16,35,71,0.14)]`} fill="none" aria-hidden="true">
        <ellipse cx="90" cy="126" rx="64" ry="8" fill="#102347" fillOpacity="0.1" />
        {/* Blue Study Notebook */}
        <rect x="96" y="24" width="58" height="82" rx="8" fill="#2B5AA0" />
        <rect x="106" y="36" width="38" height="8" rx="4" fill="#FFE694" />
        {/* Open Legal Textbook */}
        <g transform="translate(18, 48)">
          <path d="M0 12L52 24L104 10L98 62L52 74L6 62L0 12Z" fill="#8C5230" />
          <path d="M6 14L50 24V66L10 56L6 14Z" fill="#FFFFFF" />
          <path d="M98 12L54 24V66L94 56L98 12Z" fill="#F4F8FC" />
          <line x1="16" y1="30" x2="40" y2="36" stroke="#CBD9E8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="62" y1="36" x2="86" y2="30" stroke="#CBD9E8" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {/* Small Balance Scales */}
        <path d="M132 70V112M112 80Q132 74 152 80" stroke="#EBB035" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M106 98C106 104 120 104 120 98H106ZM144 98C144 104 158 104 158 98H144Z" fill="#EBB035" />
      </svg>
    );
  }

  if (visual === "ca-qbank") {
    return (
      <svg viewBox="0 0 180 140" className={`${className} drop-shadow-[0_12px_18px_rgba(16,35,71,0.14)]`} fill="none" aria-hidden="true">
        <ellipse cx="90" cy="126" rx="64" ry="8" fill="#102347" fillOpacity="0.1" />
        {/* Stacked Revision Books */}
        <rect x="24" y="92" width="114" height="24" rx="6" fill="#234A85" />
        <rect x="34" y="96" width="94" height="16" rx="3" fill="#F5EFE3" />
        <rect x="32" y="68" width="98" height="24" rx="6" fill="#469A64" />
        <rect x="42" y="72" width="78" height="16" rx="3" fill="#F5EFE3" />
        {/* Study Checklist */}
        <rect x="48" y="18" width="66" height="54" rx="8" fill="#FFFFFF" stroke="#CBE9D0" strokeWidth="2" />
        <circle cx="62" cy="34" r="4" fill="#469A64" />
        <line x1="72" y1="34" x2="102" y2="34" stroke="#B7C9D9" strokeWidth="3" strokeLinecap="round" />
        <circle cx="62" cy="48" r="4" fill="#469A64" />
        <line x1="72" y1="48" x2="98" y2="48" stroke="#B7C9D9" strokeWidth="3" strokeLinecap="round" />
        {/* Colourful Sticky Note */}
        <rect x="118" y="34" width="36" height="36" rx="6" transform="rotate(8 118 34)" fill="#FFE282" />
        {/* Highlighter */}
        <rect x="134" y="72" width="14" height="44" rx="5" transform="rotate(-18 134 72)" fill="#FF9E6D" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 140" className={`${className} drop-shadow-[0_12px_18px_rgba(16,35,71,0.14)]`} fill="none" aria-hidden="true">
      <ellipse cx="90" cy="126" rx="64" ry="8" fill="#102347" fillOpacity="0.1" />
      {/* Digital Codex Tablet */}
      <rect x="36" y="20" width="92" height="98" rx="12" fill="#1D3663" />
      <rect x="44" y="28" width="76" height="82" rx="7" fill="#FFFFFF" />
      {/* Upward Progress Bars */}
      <rect x="56" y="78" width="12" height="22" rx="4" fill="#A9CCF7" />
      <rect x="74" y="64" width="12" height="36" rx="4" fill="#6AA5F0" />
      <rect x="92" y="48" width="12" height="52" rx="4" fill="#3574D4" />
      <path d="M56 64L78 48L102 36" stroke="#F4B738" strokeWidth="3.5" strokeLinecap="round" />
      {/* Gold Pass Badge */}
      <circle cx="136" cy="86" r="18" fill="#F5BD38" />
      <circle cx="136" cy="86" r="12" fill="#FFE68D" />
    </svg>
  );
}
