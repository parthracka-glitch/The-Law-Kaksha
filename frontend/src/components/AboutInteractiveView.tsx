"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Sparkles,
  Scale,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Award,
  ArrowRight,
  ShieldCheck,
  Compass,
  FileText,
  Target,
  Zap,
  Quote,
  Users,
  Eye,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";

export function AboutInteractiveView() {
  const [activePillar, setActivePillar] = useState<"learn" | "practise" | "excel">("learn");
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);

  const pillars = [
    {
      id: "learn" as const,
      tag: "PILLAR 1",
      title: "Learn with Clarity",
      shortTitle: "1. Learn",
      subtitle: "Beyond Surface-Level Reading",
      icon: Compass,
      dilemma:
        "Students read chapters like the Contract Act and feel confident because concepts like 'Offer' and 'Acceptance' seem easy. But surface familiarity evaporates the moment a complex dispute is set instead of a plain definition.",
      solution:
        "We unpack every statutory section with exact constituent elements, judicial interpretations, and real commercial contexts so you understand not just what the law says, but why it exists.",
      keyInsight:
        "Readability can be deceptively dangerous. Conceptual mastery requires testing provisions against real situations.",
    },
    {
      id: "practise" as const,
      tag: "PILLAR 2",
      title: "Practise with Purpose",
      shortTitle: "2. Practise",
      subtitle: "High-Yield Fact-Pattern Analysis",
      icon: Target,
      dilemma:
        "Candidates often jump from reading the bare act to attempting mock tests without deliberate practice in fact extraction—leaving them unable to identify which specific section governs the case problem.",
      solution:
        "Our question bank provides chapter-wise application case studies with named parties, precise dates, and deliberate examiner traps to train your legal reasoning instincts under timed conditions.",
      keyInsight:
        "The recent May & September papers test fact comprehension: identifying the hidden crux behind 15 lines of narrative.",
    },
    {
      id: "excel" as const,
      tag: "PILLAR 3",
      title: "Excel with Structure",
      shortTitle: "3. Excel",
      subtitle: "The 3-Step Scoring Blueprint",
      icon: Award,
      dilemma:
        "Most marks in Business Laws are lost not from lack of legal knowledge, but from unstructured drafting. Writing conclusions without legal provisions, or quoting sections without mapping facts, guarantees lost step marks.",
      solution:
        "Every suggested answer in our question bank strictly follows the three-step format: Provision → Application → Conclusion. This mirrors how ICAI examiners actually award marks on evaluation sheets.",
      keyInsight:
        "A correct conclusion without the provision earns almost nothing. Writing in this 3-step order is the fastest way to +20 marks.",
    },
  ];

  const currentPillar = pillars.find((p) => p.id === activePillar) || pillars[0];

  const academicPrinciples = [
    {
      title: "Bare Act Fidelity",
      desc: "Every section is stated strictly in the language of the Act. No watered-down simplifications that fail under evaluation.",
      icon: Scale,
      iconBg: "bg-[#D8EDFF] text-[#1E56A0]",
    },
    {
      title: "Application-First",
      desc: "Problems mirror real examiner drafts: named parties, dates, and commercial scenarios rather than repetitive theory.",
      icon: Target,
      iconBg: "bg-[#FFF0C9] text-[#9A6700]",
    },
    {
      title: "3-Step Marking Grid",
      desc: "All solutions are labelled Provision → Application → Conclusion so students master scoring discipline.",
      icon: FileText,
      iconBg: "bg-[#DDF4DF] text-[#1D6B37]",
    },
    {
      title: "In-Browser Study Vault",
      desc: "Instant single-device watermarked reading vault with continuous scrolling, dark mode, and zero download hassle.",
      icon: ShieldCheck,
      iconBg: "bg-[#E6ECFF] text-[#28489C]",
    },
  ];

  const metrics = [
    { value: "100%", label: "ICAI New Scheme Aligned", sub: "Paper 2 Business Laws" },
    { value: "3-Step", label: "Answer Writing Engine", sub: "Provision → App → Conclusion" },
    { value: "200+", label: "Solved Case Problems", sub: "With Exact Mark Split" },
    { value: "0 Fluff", label: "Statutory Precision", sub: "Exam-First Methodology" },
  ];

  const scrollToMission = () => {
    const el = document.getElementById("mission-vision");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="w-full overflow-x-hidden bg-[#F6FAFF] text-[#102347]">
      {/* ========================================================================= */}
      {/* 1. HERO SECTION (PASTEL SKY BLUE + 3D ADVOCATE STUDENT)                   */}
      {/* ========================================================================= */}
      <section
        aria-label="About Us Hero"
        className="relative w-full overflow-hidden bg-gradient-to-b from-[#94CAFB] via-[#CFE8FF] to-[#EAF7FF] pb-16 sm:pb-20"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-28 -left-24 w-[500px] h-[500px] rounded-full bg-white/45 blur-[90px]" />
          <div className="absolute -top-20 right-[-8%] w-[460px] h-[460px] rounded-full bg-[#EAF7FF]/70 blur-[80px]" />

          {/* Subtle Courthouse Silhouette */}
          <svg
            viewBox="0 0 420 260"
            fill="none"
            className="hidden lg:block absolute right-[4%] bottom-6 w-[440px] opacity-30"
          >
            <rect x="60" y="95" width="300" height="165" rx="8" fill="#FFFFFF" />
            <polygon points="110,95 210,48 310,95" fill="#FFFFFF" />
            {[95, 130, 165, 200, 235, 270, 305].map((x) => (
              <rect key={x} x={x} y="108" width="14" height="135" rx="3" fill="#DDEEFF" />
            ))}
          </svg>

          {/* Bottom Cloud Bank */}
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 w-full h-[110px] sm:h-[140px]"
            fill="none"
          >
            <path
              d="M0 100C110 48 240 48 350 96C465 36 620 40 730 94C845 38 1000 42 1120 96C1235 46 1345 54 1440 96V160H0V100Z"
              fill="#FFFFFF"
              fillOpacity="0.85"
            />
            <path
              d="M0 124C140 82 280 88 400 124C520 80 680 82 810 126C950 78 1120 82 1440 128V160H0V124Z"
              fill="#F6FAFF"
            />
          </svg>
        </div>

        <Navbar />

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-6">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start"
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 text-[#102347] text-[12.5px] font-bold tracking-tight shadow-xs mb-4">
                <Users className="w-3.5 h-3.5 text-[#1E56A0]" />
                <span>About Us</span>
              </span>

              <h1 className="font-heading font-extrabold text-[clamp(1.95rem,3.8vw,3.05rem)] leading-[1.12] tracking-[-0.025em] text-[#102347]">
                Because learning the law is not just knowing what a provision says.
              </h1>

              <p className="mt-4 text-[16px] sm:text-[17.5px] text-[#1E56A0] font-bold leading-snug">
                It is about understanding when, why and how it applies.
              </p>

              <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] text-[#3E5773] leading-relaxed font-medium max-w-[490px]">
                The Law Kaksha was founded on a singular conviction: true examination preparation begins when conceptual understanding meets disciplined application.
              </p>

              <div className="mt-6">
                <Button type="button" onClick={scrollToMission} variant="primary" size="lg">
                  <span>Our Mission</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>

            {/* Right 3D Advocate Student */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: "easeOut", delay: 0.08 }}
              className="lg:col-span-6 flex justify-center lg:justify-end"
            >
              <div className="relative w-full max-w-[440px] sm:max-w-[470px]">
                <Image
                  src="/images/case-studies/hero-advocate.jpg"
                  alt="3D cartoon law student in advocate attire with stacked law books and golden scales of justice"
                  width={960}
                  height={760}
                  priority
                  className="w-full h-auto rounded-[28px] object-contain drop-shadow-[0_20px_36px_rgba(16,35,71,0.16)] mix-blend-multiply"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. OUR MISSION & OUR VISION (SIDE-BY-SIDE CARDS)                          */}
      {/* ========================================================================= */}
      <section
        id="mission-vision"
        aria-label="Our Mission and Vision"
        className="relative z-20 max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 -mt-8 mb-12 sm:mb-16"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <div className="bg-white rounded-[24px] border border-[#DCEBFB] shadow-[0_14px_34px_-12px_rgba(16,35,71,0.12)] p-6 sm:p-7 flex items-start gap-4 hover:-translate-y-0.5 transition-transform">
            <div className="w-12 h-12 rounded-2xl bg-[#D8EDFF] text-[#1E56A0] flex items-center justify-center shrink-0">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-heading text-[19px] font-extrabold text-[#102347]">Our Mission</h2>
              <p className="mt-1.5 text-[14px] text-[#536A83] leading-relaxed font-medium">
                To unpack every statutory section with exact constituent elements, judicial interpretations, and real commercial contexts — bridging the gap between reading bare provisions and scoring in the examination hall.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-[24px] border border-[#DCEBFB] shadow-[0_14px_34px_-12px_rgba(16,35,71,0.12)] p-6 sm:p-7 flex items-start gap-4 hover:-translate-y-0.5 transition-transform">
            <div className="w-12 h-12 rounded-2xl bg-[#D8EDFF] text-[#1E56A0] flex items-center justify-center shrink-0">
              <Eye className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-heading text-[19px] font-extrabold text-[#102347]">Our Vision</h2>
              <p className="mt-1.5 text-[14px] text-[#536A83] leading-relaxed font-medium">
                To build exam-ready legal clarity where conceptual understanding meets disciplined application through our 3-step Provision → Application → Conclusion scoring framework for CA Foundation &amp; CSEET.
              </p>
            </div>
          </div>
        </div>

        {/* Core Metric Badges Preserved */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mt-5">
          {metrics.map((stat) => (
            <div
              key={stat.label}
              className="bg-white/95 rounded-[20px] p-4 border border-[#E3EFFB] shadow-2xs text-center hover:shadow-md transition-all"
            >
              <div className="font-heading font-extrabold text-xl sm:text-2xl text-[#1E56A0]">
                {stat.value}
              </div>
              <div className="text-xs font-bold text-[#102347] mt-0.5">{stat.label}</div>
              <div className="text-[11px] text-[#536A83] mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. WHY CHOOSE THE LAW KAKSHA? (LEARN SMARTER. ACHIEVE BIGGER.)            */}
      {/* ========================================================================= */}
      <section aria-labelledby="why-choose-about-heading" className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 mb-14 sm:mb-18">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#D8EDFF] text-[#1E56A0] text-[12.5px] font-bold tracking-tight mb-3">
            Why Choose The Law Kaksha?
          </span>
          <h2
            id="why-choose-about-heading"
            className="font-heading font-extrabold text-[clamp(1.85rem,3.2vw,2.5rem)] leading-[1.15] tracking-[-0.02em] text-[#102347]"
          >
            Learn Smarter. Achieve Bigger.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {academicPrinciples.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-[22px] border border-[#DCEBFB] p-5 shadow-[0_10px_28px_-12px_rgba(16,35,71,0.09)] hover:shadow-[0_18px_36px_-12px_rgba(16,35,71,0.14)] hover:-translate-y-1 transition-all duration-200 flex flex-col gap-3"
              >
                <div className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-[16px] font-extrabold text-[#102347]">{item.title}</h3>
                <p className="text-[13px] text-[#536A83] leading-relaxed font-medium">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. OUR STORY (LARGE ROUNDED SPLIT-LAYOUT SECTION)                         */}
      {/* ========================================================================= */}
      <section aria-labelledby="our-story-heading" className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 mb-14 sm:mb-18">
        <div className="bg-white rounded-[28px] sm:rounded-[34px] border border-[#DCEBFB] shadow-[0_20px_50px_-16px_rgba(16,35,71,0.12)] p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
            {/* Left 3D Illustration: Student with Laptop & Books */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[360px] rounded-[24px] bg-[#EEF6FF] p-4 flex items-center justify-center overflow-hidden">
                <Image
                  src="/images/hero/why-choose-student.jpg"
                  alt="3D law student studying on laptop with stacked law books"
                  width={720}
                  height={640}
                  className="w-full h-auto object-contain mix-blend-multiply drop-shadow-[0_14px_24px_rgba(16,35,71,0.12)]"
                />
              </div>
            </div>

            {/* Right Story Copy (Complete Original Origin Story) */}
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#D8EDFF] text-[#1E56A0] text-[12px] font-extrabold tracking-tight">
                Our Story
              </span>

              <h2
                id="our-story-heading"
                className="font-heading font-extrabold text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] text-[#102347]"
              >
                The Layer Above The Floor
              </h2>

              <div className="relative p-5 rounded-[20px] bg-[#F3F9FF] border border-[#DCEBFB] space-y-3">
                <Quote className="w-8 h-8 text-[#1E56A0]/20 absolute top-4 right-4 pointer-events-none" />
                <p className="text-[14.5px] sm:text-[15.5px] text-[#284261] leading-[1.65] font-medium italic">
                  &ldquo;Nothing here replaces the ICAI Study Material, or the RTPs, MTPs, and past papers that remain the floor of preparation. What this book adds is the layer above that floor: fact comprehension and structured application, reading a set of facts accurately, and applying the right provision to them. That is what recent papers have shifted toward testing, and it is what most students are still not prepared for.&rdquo;
                </p>
                <p className="text-xs font-bold text-[#1E56A0]">
                  — Preface, The Law Kaksha Smart Revision Question Bank
                </p>
              </div>

              <div className="pt-2">
                <Button href="/courses" variant="primary" size="lg">
                  <span>Join Our Journey</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. THE THREE IMPERATIVES & 3-STEP ANSWERING SIMULATOR (PRESERVED!)        */}
      {/* ========================================================================= */}
      <section aria-label="The Law Kaksha Educational Method" className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 mb-14 sm:mb-18 space-y-8">
        {/* Three Imperatives */}
        <div className="bg-white rounded-[28px] border border-[#DCEBFB] p-6 sm:p-9 shadow-[0_16px_40px_-14px_rgba(16,35,71,0.1)]">
          <div className="max-w-3xl mb-6 space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1E56A0]">
              <Scale className="w-4 h-4" />
              <span>The Three Imperatives of Legal Preparation</span>
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#102347]">
              The Law Kaksha Educational Method
            </h2>
            <p className="text-sm text-[#536A83] font-medium">
              Explore the three pillars showing how we bridge the gap between reading bare provisions and scoring in the examination hall.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#EAF5FF] rounded-2xl border border-[#D8EDFF] mb-6">
            {pillars.map((p) => {
              const Icon = p.icon;
              const isActive = activePillar === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePillar(p.id)}
                  className={`flex-1 min-w-[120px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#102347] text-white shadow-sm"
                      : "text-[#3E5773] hover:bg-white hover:text-[#102347]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{p.shortTitle}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-[22px] border border-[#D8EDFF] bg-[#F6FAFF] p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCEBFB] pb-3.5">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E56A0]">
                  {currentPillar.tag}
                </span>
                <h3 className="font-heading text-xl font-extrabold text-[#102347]">
                  {currentPillar.title}
                </h3>
                <p className="text-xs font-semibold text-[#536A83]">{currentPillar.subtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#DCEBFB] text-xs font-bold text-[#102347]">
                <Sparkles className="w-3.5 h-3.5 text-[#1E56A0]" />
                <span>Core Methodology</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-4.5 border border-rose-100 space-y-1.5">
                <span className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>The Common Student Trap</span>
                </span>
                <p className="text-[13.5px] text-[#536A83] leading-relaxed">{currentPillar.dilemma}</p>
              </div>

              <div className="bg-white rounded-2xl p-4.5 border border-emerald-100 space-y-1.5">
                <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>The Law Kaksha Approach</span>
                </span>
                <p className="text-[13.5px] text-[#536A83] leading-relaxed">{currentPillar.solution}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#DCEBFB] flex items-center gap-3">
              <Zap className="w-5 h-5 text-[#1E56A0] shrink-0" />
              <p className="text-xs sm:text-[13px] font-semibold text-[#102347]">
                <strong>Examiner Insight:</strong> {currentPillar.keyInsight}
              </p>
            </div>
          </div>
        </div>

        {/* Live 3-Step Answering Simulator */}
        <div className="bg-white rounded-[28px] border border-[#DCEBFB] p-6 sm:p-9 shadow-[0_16px_40px_-14px_rgba(16,35,71,0.1)] space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D8EDFF] text-[#1E56A0] text-xs font-bold">
              <Award className="w-3.5 h-3.5" />
              <span>Live Interactive Answering Simulator</span>
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#102347]">
              The Provision → Application → Conclusion Framework
            </h2>
            <p className="text-xs sm:text-sm text-[#536A83] font-medium">
              Click each step to see how marks are awarded by ICAI evaluators.
            </p>
          </div>

          <div className="bg-[#F3F9FF] rounded-2xl p-4 sm:p-5 border border-[#D8EDFF] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#1E56A0]">
              <span>SAMPLE CASE SCENARIO (Section 25 / Privity of Contract)</span>
              <span>ICAI 6-Mark Problem</span>
            </div>
            <p className="text-xs sm:text-sm text-[#284261] leading-relaxed italic font-medium">
              &ldquo;Smt. Radhabai gifted landed property to her daughter Sushila directing her to pay ₹12,000 annual annuity to Radhabai&apos;s sister Vimal. Sushila signed an agreement with Vimal to pay the annuity, but stopped after two years claiming Vimal gave no consideration. Can Vimal recover the annuity?&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { num: 1 as const, title: "Step 1: The Provision", score: "+2.5 Marks", desc: "Statutory section & legal doctrine" },
              { num: 2 as const, title: "Step 2: The Application", score: "+2.0 Marks", desc: "Mapping law to the named parties" },
              { num: 3 as const, title: "Step 3: The Conclusion", score: "+1.5 Marks", desc: "Direct answer to the question asked" },
            ].map((step) => (
              <button
                key={step.num}
                type="button"
                onClick={() => setActiveStep(step.num)}
                className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                  activeStep === step.num
                    ? "bg-[#102347] text-white border-[#102347] shadow-md"
                    : "bg-[#F8FBFF] text-[#102347] border-[#DCEBFB] hover:bg-[#EAF5FF]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider">{step.title}</span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      activeStep === step.num ? "bg-emerald-400/20 text-emerald-200" : "bg-[#DDF4DF] text-[#1D6B37]"
                    }`}
                  >
                    {step.score}
                  </span>
                </div>
                <p className={`text-xs ${activeStep === step.num ? "text-blue-100" : "text-[#536A83]"}`}>{step.desc}</p>
              </button>
            ))}
          </div>

          <div className="bg-[#F8FBFF] rounded-2xl p-5 sm:p-6 border border-[#DCEBFB] space-y-2.5">
            {activeStep === 1 && (
              <>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E56A0]">
                  Step 1: The Governing Provision [Section 2(d)]
                </span>
                <p className="text-sm text-[#284261] leading-relaxed">
                  Under Section 2(d) of the Indian Contract Act, 1872, consideration may move from the promisee <em>&ldquo;or any other person&rdquo;</em>. In India, a stranger to consideration can sue. In <strong>Chinnayya v. Ramayya (1882)</strong>, it was held that consideration need not move from the beneficiary herself if consideration has moved from a third party under a family arrangement.
                </p>
              </>
            )}
            {activeStep === 2 && (
              <>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E56A0]">
                  Step 2: Fact Application &amp; Party Mapping
                </span>
                <p className="text-sm text-[#284261] leading-relaxed">
                  Consideration for Sushila&apos;s promise to pay annuity moved from Radhabai in the form of gifted landed property. Vimal is a stranger to consideration, but Sushila executed a written undertaking in Vimal&apos;s favour pursuant to the family arrangement. Therefore, the requirement of lawful consideration under Section 2(d) is fully satisfied.
                </p>
              </>
            )}
            {activeStep === 3 && (
              <>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1D6B37]">
                  Step 3: Clear Legal Conclusion
                </span>
                <p className="text-sm font-semibold text-[#102347] leading-relaxed bg-[#E5F8E8] p-3.5 rounded-xl border border-[#C1E9C8]">
                  Vimal is legally entitled to recover the annuity of ₹12,000 per year from Sushila. Sushila&apos;s contention that Vimal was a stranger to the consideration is untenable in law.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. CALL-TO-ACTION BANNER (PASTEL BLUE + GAVEL + BOOKS + SCALES)           */}
      {/* ========================================================================= */}
      <section aria-label="Call to Action" className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-18">
        <div className="relative overflow-hidden rounded-[28px] sm:rounded-[34px] bg-gradient-to-r from-[#DCEEFF] via-[#E8F4FF] to-[#D6EBFF] border border-white shadow-[0_20px_48px_-14px_rgba(16,35,71,0.12)] px-6 py-9 sm:px-12 sm:py-11">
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
            <div className="lg:col-span-7 text-center lg:text-left flex flex-col items-center lg:items-start">
              <h2 className="font-heading font-extrabold text-[clamp(1.75rem,3.2vw,2.45rem)] leading-[1.15] text-[#102347]">
                Keep Learning. Keep Growing.
              </h2>
              <p className="mt-3 text-[15px] sm:text-[16px] text-[#3E5773] leading-relaxed font-medium max-w-[490px]">
                Read our free 30-page &amp; 43-page Smart Revision Question Bank sample codices directly in your browser without any commitment.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <Button href="/courses#reading-vault" variant="primary" size="lg">
                  <BookOpen className="w-4 h-4" />
                  <span>Read Free Sample Question Banks</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button href="/courses" variant="secondary" size="lg">
                  <span>Explore All Passes @ ₹99</span>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <Image
                src="/images/hero/cta-gavel-books.jpg"
                alt="3D wooden judge gavel, stacked law books, and golden balance scale"
                width={600}
                height={420}
                className="w-full max-w-[300px] h-auto rounded-2xl object-contain mix-blend-multiply drop-shadow-[0_14px_26px_rgba(16,35,71,0.16)]"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
