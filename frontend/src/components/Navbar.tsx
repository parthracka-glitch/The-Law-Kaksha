"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  X,
  BookOpen,
  Scale,
  GraduationCap,
  Search,
  ShoppingBag,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/context/CartContext";

const COURSE_LINKS = [
  {
    title: "CA Foundation — Business Laws",
    subtitle: "Business Laws Codex, Mindmaps & Bare Acts",
    href: "/product/course-ca-foundation",
    icon: Scale,
    bgClass: "bg-[#D8EDFF] text-[#102347]",
  },
  {
    title: "CSEET Business Laws and Management",
    subtitle: "Legal Aptitude & Business Management",
    href: "/product/course-cseet",
    icon: GraduationCap,
    bgClass: "bg-[#FFF0C9] text-[#102347]",
  },
  {
    title: "CA Foundation — Smart Revision Question Bank",
    subtitle: "RTP, MTP & PYP Practice Sets (Part 1 & 2)",
    href: "/product/course-ca-qbank",
    icon: BookOpen,
    bgClass: "bg-[#DDF4DF] text-[#102347]",
  },
];

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/courses", hasDropdown: true },
  { label: "About", href: "/about" },
  { label: "Reviews", href: "/reviews" },
  { label: "Case Studies", href: "/case-studies" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItemCount, setIsCartOpen } = useCart();

  const [coursesOpen, setCoursesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [activeStudent, setActiveStudent] = useState<{
    name: string;
    email?: string;
    avatarInitials: string;
    hasPurchasedCourse?: boolean;
  } | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCoursesOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);

    const checkSession = () => {
      if (typeof window === "undefined") return;
      const saved =
        localStorage.getItem("lawkaksha_active_student") ||
        localStorage.getItem("lawkaksha_student_session");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const email = typeof parsed.email === "string" ? parsed.email.toLowerCase() : "";
          const name = typeof parsed.name === "string" ? parsed.name.toLowerCase() : "";
          if (
            email.includes("admin@thelawkaksha.com") ||
            email.startsWith("admin@") ||
            email === "thelawkaksha@gmail.com" ||
            parsed.role === "admin" ||
            name.includes("admin")
          ) {
            localStorage.removeItem("lawkaksha_active_student");
            localStorage.removeItem("lawkaksha_student_session");
            setActiveStudent(null);
            return;
          }

          if (parsed && parsed.name) {
            const initials =
              parsed.avatarInitials ||
              parsed.name
                .split(" ")
                .map((n: string) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2) ||
              "LK";

            let hasPurchased = Boolean(
              parsed.hasPurchasedCourse === true ||
                (Array.isArray(parsed.unlockedItemIds) && parsed.unlockedItemIds.length > 0) ||
                (Array.isArray(parsed.enrolled_books) && parsed.enrolled_books.length > 0)
            );
            if (!hasPurchased) {
              try {
                const pb = localStorage.getItem("lawkaksha_purchased_books");
                if (pb) {
                  const arr = JSON.parse(pb);
                  if (Array.isArray(arr) && arr.length > 0) hasPurchased = true;
                }
              } catch {}
            }

            setActiveStudent({
              name: parsed.name,
              email: parsed.email || "",
              avatarInitials: initials,
              hasPurchasedCourse: hasPurchased,
            });
            return;
          }
        } catch {}
      }
      setActiveStudent(null);
    };

    checkSession();
    window.addEventListener("storage", checkSession);
    window.addEventListener("lawkaksha_student_updated", checkSession);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("storage", checkSession);
      window.removeEventListener("lawkaksha_student_updated", checkSession);
    };
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setMobileOpen(false);
      setCoursesOpen(false);
      setProfileDropdownOpen(false);
    }, 0);
    return () => window.clearTimeout(t);
  }, [pathname]);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("lawkaksha_admin_session");
      localStorage.removeItem("lawkaksha_student_session");
      localStorage.removeItem("lawkaksha_active_student");
      localStorage.removeItem("lawkaksha_token");
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new Event("lawkaksha_student_updated"));
    }
    setActiveStudent(null);
    setProfileDropdownOpen(false);
    router.push("/");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/student?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <header className="relative z-40 w-full px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
      <div className="max-w-[1200px] mx-auto">
        <nav
          aria-label="Primary Navigation"
          className="relative flex items-center justify-between bg-white/95 backdrop-blur-md rounded-full px-4 sm:px-6 py-2.5 sm:py-3 shadow-[var(--lk-shadow-nav)] border border-white"
        >
          {/* Left: Law Kaksha Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#102347]/30 rounded-full pr-2"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#EAF7FF] border border-[#D8EDFF] flex items-center justify-center shadow-xs transition-transform duration-200 group-hover:scale-105">
              <svg viewBox="0 0 40 40" className="w-6 h-6 text-[#1E56A0]" fill="none" aria-hidden="true">
                <path d="M20 6V33M13 33H27M9 13H31" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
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
              <span className="font-heading text-[11px] font-bold tracking-wide text-[#536A83]">The</span>
              <span className="font-heading text-[16px] sm:text-[17px] font-extrabold tracking-tight text-[#102347]">
                Law Kaksha
              </span>
            </div>
          </Link>

          {/* Center: Navigation Links (Desktop) */}
          <div className="hidden lg:flex items-center gap-1.5">
            {NAV_ITEMS.map((item) =>
              item.hasDropdown ? (
                <div
                  key={item.label}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => setCoursesOpen(true)}
                  onMouseLeave={() => setCoursesOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setCoursesOpen((prev) => !prev)}
                    aria-expanded={coursesOpen}
                    className={`inline-flex items-center gap-1 px-4 py-2 rounded-full text-[14.5px] font-semibold transition-colors cursor-pointer ${
                      pathname.startsWith("/courses") || pathname.startsWith("/product")
                        ? "bg-[#D8EDFF] text-[#102347] font-bold"
                        : "text-[#102347]/85 hover:text-[#102347] hover:bg-[#EAF7FF]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${coursesOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  <AnimatePresence>
                    {coursesOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[320px] z-50"
                      >
                        <div className="bg-white rounded-[22px] p-2.5 shadow-[var(--lk-shadow-panel)] border border-[#E5F1FC]">
                          {COURSE_LINKS.map((course) => {
                            const Icon = course.icon;
                            return (
                              <Link
                                key={course.title}
                                href={course.href}
                                onClick={() => setCoursesOpen(false)}
                                className="flex items-start gap-3 p-3 rounded-2xl hover:bg-[#F3F9FF] transition-colors group"
                              >
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${course.bgClass}`}>
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div>
                                  <div className="font-heading text-sm font-bold text-[#102347] group-hover:text-[#1E56A0]">
                                    {course.title}
                                  </div>
                                  <div className="text-xs text-[#536A83] leading-snug mt-0.5">{course.subtitle}</div>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`px-4 py-2 rounded-full text-[14.5px] font-semibold transition-colors ${
                    (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href))
                      ? "bg-[#D8EDFF] text-[#102347] font-bold"
                      : "text-[#102347]/85 hover:text-[#102347] hover:bg-[#EAF7FF]"
                  }`}
                >
                  {item.label}
                </Link>
              )
            )}
          </div>

          {/* Right: Search, Cart Badge, Session Dropdown or Login/CTA */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Search Toggle */}
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search Chapters & Notes"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#EAF7FF]/80 hover:bg-[#D8EDFF] text-[#102347] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Cart Badge */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="View Cart"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#EAF7FF]/80 hover:bg-[#D8EDFF] text-[#102347] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalItemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#102347] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-xs">
                  {totalItemCount}
                </span>
              )}
            </button>

            {/* Desktop Session or Login + CTA */}
            <div className="hidden lg:flex items-center gap-2.5">
              {activeStudent ? (
                <div className="relative" ref={profileDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setProfileDropdownOpen((prev) => !prev)}
                    aria-expanded={profileDropdownOpen}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EAF7FF] hover:bg-[#D8EDFF] text-[#102347] text-xs font-bold border border-[#D8EDFF] transition-colors cursor-pointer"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#102347] text-white flex items-center justify-center text-[10px] font-bold">
                      {activeStudent.avatarInitials}
                    </span>
                    <span className="max-w-[90px] truncate">{activeStudent.name.split(" ")[0]}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${profileDropdownOpen ? "rotate-180" : ""}`} />
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-white border border-[#E5F1FC] shadow-[var(--lk-shadow-panel)] p-2 z-50">
                      <div className="px-3 py-2 bg-[#F3F9FF] rounded-xl mb-1.5">
                        <p className="font-heading text-xs font-bold text-[#102347] truncate">{activeStudent.name}</p>
                        <p className="text-[11px] text-[#536A83] truncate">{activeStudent.email || "Student Account"}</p>
                      </div>
                      <Link
                        href="/student"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-[#102347] hover:bg-[#EAF7FF]"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#1E56A0]" />
                        <span>Student Dashboard</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="px-3.5 py-2 rounded-full text-[14px] font-bold text-[#102347] hover:bg-[#EAF7FF] transition-colors"
                  >
                    Login
                  </Link>
                  <Button href="/courses" variant="primary" size="md" className="px-5">
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="lg:hidden w-10 h-10 rounded-full bg-[#EAF7FF] text-[#102347] flex items-center justify-center hover:bg-[#D8EDFF] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>

        {/* Search Modal / Dropdown Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              className="mt-3 bg-white/95 backdrop-blur-md rounded-[22px] p-3 shadow-[var(--lk-shadow-panel)] border border-white"
            >
              <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
                <Search className="w-4 h-4 text-[#536A83] ml-2 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ICAI / ICSI Chapters, Acts, Case Studies & MCQs..."
                  className="flex-1 min-w-0 bg-transparent py-2 text-base sm:text-sm text-[#102347] placeholder-[#536A83] focus:outline-none"
                  autoFocus
                />
                <Button type="submit" variant="primary" size="md" className="px-4 py-2 text-xs min-h-[38px]">
                  <span>Search</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
              className="lg:hidden mt-3 bg-white/95 backdrop-blur-md rounded-[24px] p-4 shadow-[var(--lk-shadow-panel)] border border-white"
            >
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`min-h-[44px] flex items-center px-4 py-2.5 rounded-2xl text-sm font-semibold transition-colors ${
                      (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href))
                        ? "bg-[#D8EDFF] text-[#102347] font-bold"
                        : "text-[#102347]/85 hover:bg-[#EAF7FF]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-[#E5F1FC] flex items-center gap-2.5">
                {activeStudent ? (
                  <>
                    <Button href="/student" variant="primary" size="md" className="flex-1">
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Dashboard</span>
                    </Button>
                    <Button onClick={handleLogout} variant="secondary" size="md" className="flex-1">
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button href="/login" variant="secondary" size="md" className="flex-1">
                      Login
                    </Button>
                    <Button href="/courses" variant="primary" size="md" className="flex-1">
                      <span>Get Started</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
