"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/features/landing/components/Footer";
import { FloatingWhatsAppSupport } from "@/components/FloatingWhatsAppSupport";
import {
  Mail,
  Headphones,
  MapPin,
  Clock,
  Send,
  HelpCircle,
  Check,
  ChevronDown,
  ArrowRight,
} from "lucide-react";

const INQUIRY_OPTIONS = [
  { value: "CA Foundation (Paper 2) Query", label: "CA Foundation (Paper 2)" },
  {
    value: "CSEET Business Laws and Management Query",
    label: "CSEET Business Laws and Management",
  },
  {
    value: "Subscription & Access Query",
    label: "Subscription & Portal Access (@ ₹99/mo)",
  },
  {
    value: "Academic Notes & Case Studies Query",
    label: "Academic Notes & Case Studies",
  },
  { value: "General Inquiry / Feedback", label: "General Inquiry / Feedback" },
];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "CA Foundation (Paper 2) Query",
    message: "",
  });
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setSubmitted(true);
  };

  const selectedOption =
    INQUIRY_OPTIONS.find((opt) => opt.value === form.subject) ||
    INQUIRY_OPTIONS[0];

  return (
    <div className="min-h-screen bg-[#F5FAFF] text-[#102347] flex flex-col justify-between overflow-x-hidden">
      {/* Hero Section with Embedded Floating Navbar */}
      <section
        className="relative pt-4 pb-12 lg:pb-16 overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, #DDEEFF 0%, #ECF6FF 55%, #F5FAFF 100%)",
        }}
      >
        {/* Soft Decorative Cloud Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 right-0 w-[28rem] h-[28rem] rounded-full bg-[#CFE6FF]/60 blur-3xl"
        />

        <div className="relative z-30">
          <Navbar />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Hero Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="lg:col-span-6 space-y-5 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-[#D4E7FF] shadow-xs text-xs font-bold text-[#1D6CE0]">
                <span className="w-5 h-5 rounded-full bg-[#E8F2FF] flex items-center justify-center">
                  <Mail className="w-3 h-3 text-[#1D6CE0]" />
                </span>
                Contact Us
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-[#102347] tracking-tight leading-[1.08]">
                Get in Touch
              </h1>

              <p className="text-lg sm:text-xl font-bold text-[#1A3358] leading-snug">
                Have questions? We&apos;re here to help you!
              </p>

              <p className="text-sm sm:text-base text-[#4A607D] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Reach out to us for any queries about CA Foundation, CSEET
                notes, or your subscription. Our academic and support desk is
                ready to assist you.
              </p>
            </motion.div>

            {/* Hero Right 3D Character */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
              className="lg:col-span-6 relative"
            >
              <div className="relative mx-auto max-w-lg lg:max-w-none rounded-[32px] overflow-hidden shadow-[0_24px_60px_-20px_rgba(16,35,71,0.18)] border border-white/80 bg-[#E6F2FF]">
                <Image
                  src="/images/contact/hero-contact-student.jpg"
                  alt="3D Law Kaksha student in advocate attire with laptop"
                  width={960}
                  height={540}
                  priority
                  className="w-full h-auto object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#F5FAFF]/70 to-transparent"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-2 w-full space-y-10">
        {/* Two-Column Contact Info & Inquiry Form */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="bg-white/65 backdrop-blur-md border border-[#DCEBFF] rounded-[34px] p-4 sm:p-6 lg:p-8 shadow-[0_20px_50px_-24px_rgba(16,35,71,0.14)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
            {/* LEFT CARD: Our Contact Information */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-[#E2EEFF] rounded-[26px] p-6 sm:p-8 shadow-[0_10px_30px_-18px_rgba(16,35,71,0.12)] space-y-6">
              <div className="space-y-6">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#102347] tracking-tight">
                  Our Contact Information
                </h2>

                <div className="space-y-5 text-sm">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-full bg-[#EAF3FF] text-[#1D6CE0] flex items-center justify-center shrink-0 border border-[#D4E7FF]">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#5E738E]">
                        Official Email Support
                      </div>
                      <a
                        href="mailto:lawkaksha@gmail.com"
                        className="font-bold text-[#1D6CE0] hover:text-[#102347] hover:underline transition-colors mt-0.5 block break-all"
                      >
                        lawkaksha@gmail.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-full bg-[#EAF3FF] text-[#1D6CE0] flex items-center justify-center shrink-0 border border-[#D4E7FF]">
                      <Headphones className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#5E738E]">
                        Student Support Desk
                      </div>
                      <div className="font-bold text-[#102347] mt-0.5 leading-snug">
                        Available via Student Dashboard &amp; Support Email
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-full bg-[#EAF3FF] text-[#1D6CE0] flex items-center justify-center shrink-0 border border-[#D4E7FF]">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#5E738E]">
                        Support Desk Hours
                      </div>
                      <div className="font-bold text-[#102347] mt-0.5 leading-snug">
                        Monday to Saturday (9:00 AM – 7:30 PM IST)
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-full bg-[#EAF3FF] text-[#1D6CE0] flex items-center justify-center shrink-0 border border-[#D4E7FF]">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#5E738E]">
                        Academic Office
                      </div>
                      <div className="font-bold text-[#102347] mt-0.5 leading-snug">
                        The Law Kaksha Academy, India
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preserved Quick Note Card */}
              <div className="bg-[#F2F8FF] border border-[#DCEBFF] rounded-2xl p-4 text-xs text-[#3D526F] space-y-1.5">
                <div className="font-bold text-[#102347] flex items-center gap-1.5 text-sm">
                  <HelpCircle className="w-4 h-4 text-[#1D6CE0] shrink-0" />
                  Instant Dashboard Access
                </div>
                <p className="leading-relaxed">
                  Subscribed digital notes and study modules unlock in your{" "}
                  <Link
                    href="/student"
                    className="font-bold text-[#1D6CE0] hover:underline"
                  >
                    Student Dashboard
                  </Link>{" "}
                  immediately upon activation.
                </p>
              </div>
            </div>

            {/* RIGHT CARD: Send Us an Inquiry */}
            <div className="lg:col-span-7 bg-white border border-[#E2EEFF] rounded-[26px] p-6 sm:p-8 shadow-[0_10px_30px_-18px_rgba(16,35,71,0.12)] flex flex-col justify-center">
              {submitted ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-16 h-16 bg-[#EAF3FF] text-[#1D6CE0] rounded-full flex items-center justify-center mx-auto border border-[#CFE4FF] shadow-xs">
                    <Check className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-[#102347] tracking-tight">
                    Inquiry Received Successfully
                  </h3>
                  <p className="text-sm text-[#4A607D] max-w-md mx-auto leading-relaxed">
                    Our academic coordinator will respond to{" "}
                    <strong className="text-[#102347]">{form.email}</strong>{" "}
                    within 4 business hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        name: "",
                        email: "",
                        phone: "",
                        subject: "CA Foundation (Paper 2) Query",
                        message: "",
                      });
                    }}
                    className="mt-2 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#102347] hover:bg-[#193566] text-white text-sm font-bold transition-all active:scale-[0.98] cursor-pointer min-h-[46px] shadow-sm"
                  >
                    Send Another Message
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="flex items-center justify-between border-b border-[#EAF3FF] pb-3">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#102347] tracking-tight">
                      Send Us an Inquiry
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#102347] mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        placeholder="Enter your full name"
                        className="w-full px-4 py-3 rounded-2xl border border-[#DCEBFF] text-sm text-[#102347] placeholder:text-[#8DA0B8] bg-[#F7FBFF] focus:outline-none focus:border-[#5CA4F8] focus:ring-3 focus:ring-[#5CA4F8]/20 focus:bg-white transition-all min-h-[48px]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#102347] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        placeholder="Enter your email"
                        className="w-full px-4 py-3 rounded-2xl border border-[#DCEBFF] text-sm text-[#102347] placeholder:text-[#8DA0B8] bg-[#F7FBFF] focus:outline-none focus:border-[#5CA4F8] focus:ring-3 focus:ring-[#5CA4F8]/20 focus:bg-white transition-all min-h-[48px]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#102347] mb-1.5">
                        Contact / WhatsApp Number
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                        placeholder="Enter your contact number"
                        className="w-full px-4 py-3 rounded-2xl border border-[#DCEBFF] text-sm text-[#102347] placeholder:text-[#8DA0B8] bg-[#F7FBFF] focus:outline-none focus:border-[#5CA4F8] focus:ring-3 focus:ring-[#5CA4F8]/20 focus:bg-white transition-all min-h-[48px]"
                      />
                    </div>

                    <div className="relative" ref={dropdownRef}>
                      <label className="block text-xs font-bold text-[#102347] mb-1.5">
                        Inquiry Category
                      </label>
                      <button
                        type="button"
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        className="w-full px-4 py-3 rounded-2xl border border-[#DCEBFF] text-sm text-left text-[#102347] bg-[#F7FBFF] hover:bg-white focus:outline-none focus:border-[#5CA4F8] focus:ring-3 focus:ring-[#5CA4F8]/20 focus:bg-white transition-all cursor-pointer flex items-center justify-between gap-2 min-h-[48px]"
                      >
                        <span className="truncate font-semibold">
                          {selectedOption.label}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#5E738E] transition-transform duration-200 shrink-0 ${
                            dropdownOpen ? "rotate-180 text-[#1D6CE0]" : ""
                          }`}
                        />
                      </button>

                      {dropdownOpen && (
                        <div className="absolute z-30 left-0 right-0 mt-1.5 py-1.5 bg-white rounded-2xl border border-[#DCEBFF] shadow-xl overflow-hidden">
                          {INQUIRY_OPTIONS.map((opt) => {
                            const isSelected = form.subject === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  setForm({ ...form, subject: opt.value });
                                  setDropdownOpen(false);
                                }}
                                className={`w-full px-4 py-3 text-xs text-left flex items-center justify-between transition-colors cursor-pointer min-h-[44px] ${
                                  isSelected
                                    ? "bg-[#EAF3FF] text-[#1D6CE0] font-bold"
                                    : "text-[#334155] hover:bg-[#F5FAFF] font-medium"
                                }`}
                              >
                                <span className="truncate">{opt.label}</span>
                                {isSelected && (
                                  <Check className="w-3.5 h-3.5 text-[#1D6CE0] shrink-0 ml-2" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#102347] mb-1.5">
                      Your Message / Query *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      placeholder="Type your message here..."
                      className="w-full px-4 py-3 rounded-2xl border border-[#DCEBFF] text-sm text-[#102347] placeholder:text-[#8DA0B8] bg-[#F7FBFF] focus:outline-none focus:border-[#5CA4F8] focus:ring-3 focus:ring-[#5CA4F8]/20 focus:bg-white transition-all resize-none"
                    />
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#102347] hover:bg-[#193566] text-white font-bold text-sm shadow-sm hover:shadow-md flex items-center justify-center gap-2.5 transition-all cursor-pointer active:scale-[0.98] min-h-[48px]"
                    >
                      <Send className="w-4 h-4" />
                      <span>Submit Query to Academic Desk</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </motion.section>

        {/* Bottom CTA Banner */}
        <section
          className="relative overflow-hidden rounded-[32px] border border-[#D4E7FF] p-7 sm:p-10 lg:px-12 lg:py-10 shadow-[0_20px_50px_-24px_rgba(16,35,71,0.14)]"
          style={{
            background:
              "linear-gradient(135deg, #E8F3FF 0%, #D9ECFF 55%, #EFF7FF 100%)",
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3 text-center lg:text-left">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#102347] tracking-tight">
                Keep Learning. Keep Growing.
              </h2>
              <p className="text-sm sm:text-base text-[#4A607D] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Explore more courses and strengthen your legal understanding
                with The Law Kaksha.
              </p>
              <div className="pt-2">
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#102347] hover:bg-[#193566] text-white font-bold text-sm shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[300px] sm:max-w-[340px] rounded-2xl overflow-hidden shadow-md border border-white/80 bg-white/70">
                <Image
                  src="/images/hero/cta-gavel-books.jpg"
                  alt="Judge gavel, law books, and golden balance scale"
                  width={680}
                  height={420}
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingWhatsAppSupport />
    </div>
  );
}
