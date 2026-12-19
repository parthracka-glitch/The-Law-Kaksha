"use client";

import React, { useState, useEffect, useMemo, useTransition, useCallback, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  BookOpen, CheckCircle2, Eye, Flame,
  Bookmark, Clock, Sparkles, LayoutDashboard,
  Lock, Calendar, User, Menu, X,
  Trophy, Award, Search, CheckSquare,
  Square, HelpCircle, ShieldCheck, ExternalLink,
  ShoppingBag, Workflow, Printer, Download, ArrowRight
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { EnhancedSampleChapterModal } from "@/components/EnhancedSampleChapterModal";
import { SecurePdfReader } from "@/components/SecurePdfReader";
import { StudentProfileModal, StudentProfileData } from "@/components/StudentProfileModal";
import { StreakCalendarModal } from "@/components/StreakCalendarModal";
import { StudentSidebar } from "@/components/student/StudentSidebar";
import { StudentDashboardHome } from "@/components/student/StudentDashboardHome";
import { StudentRightSidebar } from "@/components/student/StudentRightSidebar";
import { StudentMobileBottomNav } from "@/components/student/StudentMobileBottomNav";
import type { RecentActivityItem } from "@/components/student/StudentSchedulePanel";
import { CseetComingSoonShell } from "@/components/student/CseetComingSoonShell";
import { StudentCoursesHierarchyTab } from "@/components/student/StudentCoursesHierarchyTab";
import { StudentBookmarksTab, StudentBookmarkItem } from "@/components/student/StudentBookmarksTab";
import { StudentProgressTab } from "@/components/student/StudentProgressTab";
import { StudentHelpSupportTab } from "@/components/student/StudentHelpSupportTab";
import { getApiBaseUrl, type AuthUser } from "@/lib/api";
import { type PromoBannersSetting, DEFAULT_PROMO_BANNERS } from "@/types/promo";

interface ChapterUnit {
  unitNumber: number;
  title: string;
  pdfUrl: string;
  summary: string;
  pages: string;
  isSample?: boolean;
}

export interface GoogleFormTestItem {
  id: string;
  title: string;
  course: "ca" | "cs" | "both";
  subject: string;
  formUrl: string;
  questionCount: number;
  duration: number; // in minutes
  totalMarks: number;
  status: "Active" | "Draft";
  instructions: string;
  peerAttempts?: number;
}

export interface SupplementaryResource {
  id: string;
  type: "notes" | "flowchart" | "infographic" | "practice" | "pyq" | "ldr" | "qbank";
  title: string;
  description: string;
  pdfUrl: string;
  pages: string;
  badge: string;
  badgeColor: string;
  isSample?: boolean;
}

interface ChapterItem {
  id: string;
  name: string;
  code: string;
  weightage: string;
  description: string;
  units?: ChapterUnit[];
  supplementaryResources?: SupplementaryResource[];
  mcqCount: number;
  caseCount: number;
  peerReaders?: number;
}

interface CatalogProduct {
  id: string;
  _id?: string;
  title: string;
  subtitle?: string;
  description?: string;
  category?: string;
  badge?: string;
  price?: number;
  originalPrice?: number;
  pages?: string;
  previewPagesLimit?: number;
  pdfUrl?: string;
  slug?: string;
  courseId?: string;
}

interface LiveResource {
  id?: string;
  title?: string;
  [key: string]: unknown;
}

interface StudentCourseUnit {
  id?: string;
  title?: string;
  [key: string]: unknown;
}

interface StudentCourseAct {
  id?: string;
  title?: string;
  units?: StudentCourseUnit[];
  [key: string]: unknown;
}

interface StudentCourse {
  id?: string;
  title?: string;
  isEnrolled?: boolean;
  isExpired?: boolean;
  expiresAt?: string;
  expiredAt?: string;
  daysRemaining?: number | null;
  acts?: StudentCourseAct[];
  [key: string]: unknown;
}

interface WeeklyCase {
  id?: string;
  _id?: string;
  day?: string;
  badge?: string;
  badgeColor?: string;
  subject?: string;
  title?: string;
  scenario?: string;
  modelAnswer?: string;
  precedent?: string;
}

interface BookmarkSourceItem {
  id: string;
  title?: string;
  contentType?: string;
  type?: string;
  fileUrl?: string;
  url?: string;
}

interface StudentUpdatedEvent extends Event {
  detail?: string[];
}

const CA_FOUNDATION_CHAPTERS: ChapterItem[] = [];
const CSEET_UNITS: ChapterItem[] = [];
const WEEKLY_CASES: WeeklyCase[] = [];
interface StudentBookItem {
  id: string;
  title: string;
  subtitle: string;
  coverImage: string;
  badge: string;
  totalPages: string | number;
  pdfUrl: string;
}

interface QotdItem {
  id: string;
  subject: string;
  section: string;
  question: string;
  options: string[];
  correctIndex: number;
  correctOption?: number;
  explanation: string;
  xpReward: number;
}

const CSEET_BOOKS: StudentBookItem[] = [];
const CA_FOUNDATION_BOOKS: StudentBookItem[] = [];
const DEFAULT_GOOGLE_TESTS: GoogleFormTestItem[] = [];

// DAILY QUESTION OF THE DAY (QOTD)
const DAILY_QOTD_DATA = {
  id: "qotd-today",
  subject: "Sale of Goods Act, 1930",
  section: "Section 16(1)",
  question: "Under Section 16(1) of the Sale of Goods Act, 1930, when is an implied condition as to quality or fitness created without an express declaration by the buyer?",
  options: [
    "When the good is capable of only one obvious normal use and buyer relies on seller's judgment.",
    "Whenever the goods are purchased from any retail grocery store.",
    "Only when a written warranty card is stamped by the manufacturer.",
    "Never, because Caveat Emptor applies strictly to all commercial sales."
  ],
  correctIndex: 0,
  explanation: "Under Section 16(1) (Priest v. Last), when the buyer informs the purpose or when goods have only one purpose, relying on the seller's judgment creates an implied condition of fitness.",
  xpReward: 15,
};

type TabType =
  | "home"
  | "courses"
  | "bookmarks"
  | "progress"
  | "profile"
  | "support"
  | "chapters"
  | "mastery"
  | "cases"
  | "mcqtest"
  | "ldr";

const NAV_ITEMS: { id: TabType; label: string; icon: LucideIcon; badge?: string }[] = [
  { id: "home", label: "Dashboard", icon: LayoutDashboard },
  { id: "courses", label: "My Courses", icon: BookOpen },
  { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
  { id: "progress", label: "My Progress", icon: CheckSquare },
  { id: "profile", label: "Profile", icon: User },
  { id: "support", label: "Help & Support", icon: HelpCircle },
];

export default function StudentDashboardPage() {
  const router = useRouter();
  const API_URL = getApiBaseUrl();

  // Session & Auth
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [isAdminUser, setIsAdminUser] = useState<boolean>(false);
  const [activeCourse, setActiveCourse] = useState<"ca" | "cs">("ca");
  const [activeTab, _setActiveTab] = useState<TabType>("home");
  const [, startTabTransition] = useTransition();

  const setActiveTab = useCallback((action: TabType | ((prev: TabType) => TabType)) => {
    startTabTransition(() => {
      _setActiveTab(action);
    });
  }, []);
  const [, setSelectedChapterId] = useState<string>("ca-ch3");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
  const [selectedActFilter, setSelectedActFilter] = useState<string>("all");
  const [ldrFilter, setLdrFilter] = useState<string>("all");

  // Modals
  const [sampleModalOpen, setSampleModalOpen] = useState<boolean>(false);
  const [sampleBookTitle] = useState<string>("The Sale of Goods Act, 1930 — Unit 1: Formation of Contract of Sale");
  const [sampleBookId] = useState<string>("ca-foundation");
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(false);
  const [streakModalOpen, setStreakModalOpen] = useState<boolean>(false);
  const [badgesModalOpen, setBadgesModalOpen] = useState<boolean>(false);
  const [pdfViewer, setPdfViewer] = useState<{
    open: boolean;
    url: string;
    title: string;
    previewPagesLimit?: number;
    isPurchased?: boolean;
    price?: number;
    onBuy?: () => void;
  }>({ open: false, url: "", title: "", isPurchased: true });
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [lockedPrompt, setLockedPrompt] = useState<{ open: boolean; courseName: string } | null>(null);
  const [certificateModal, setCertificateModal] = useState<{
    open: boolean;
    courseKey: "ca" | "cs";
    title: string;
    code: string;
    studentName: string;
    issueDate: string;
  } | null>(null);

  // Student Profile & Gamification Stats
  const [studentName, setStudentName] = useState("Student");
  const [studentProfile, setStudentProfile] = useState<StudentProfileData>({
    name: "Student",
    email: "",
    targetExam: "CA Foundation / CSEET",
    student_id: "",
    avatarColor: "violet",
  });
  const [streak, setStreak] = useState<number>(0);
  const [longestStreak, setLongestStreak] = useState<number>(0);
  const [lawXp, setLawXp] = useState<number>(0);
  const [completedUnits, setCompletedUnits] = useState<string[]>([]);
  const [bookmarkedUnits, setBookmarkedUnits] = useState<string[]>([]);
  const [, setXpToast] = useState<{ show: boolean; msg: string; xp: number } | null>(null);

  // Last Read State for Quick Resume
  const [lastRead, setLastRead] = useState<{
    title: string;
    subtitle: string;
    pdfUrl: string;
    progress: number;
    date: string;
  }>({
    title: "",
    subtitle: "",
    pdfUrl: "",
    progress: 0,
    date: "",
  });

  // Daily QOTD Interactive State (Automated 24h Rotation)
  const [liveQotd, setLiveQotd] = useState<QotdItem>(DAILY_QOTD_DATA);
  const [qotdSelected, setQotdSelected] = useState<number | null>(null);
  const [qotdSubmitted, setQotdSubmitted] = useState<boolean>(false);

  // Restore daily answer state per-day
  useEffect(() => {
    if (typeof window === "undefined" || !liveQotd?.id) return;
    const t = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(`lawkaksha_qotd_answered_${liveQotd.id}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          setQotdSelected(parsed.selectedIdx);
          setQotdSubmitted(true);
        } else {
          setQotdSelected(null);
          setQotdSubmitted(false);
        }
      } catch { }
    }, 0);
    return () => window.clearTimeout(t);
  }, [liveQotd?.id]);

  // Live Atlas & Catalog data
  const [purchasedBooks, setPurchasedBooks] = useState<string[]>([]);
  const [availableProducts, setAvailableProducts] = useState<CatalogProduct[]>([]);
  const [, setLiveResources] = useState<LiveResource[]>([]);
  const [studentCourses, setStudentCourses] = useState<StudentCourse[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>([]);
  const [liveCases, setLiveCases] = useState<WeeklyCase[]>(WEEKLY_CASES);
  const [liveMcqTests, setLiveMcqTests] = useState<GoogleFormTestItem[]>(DEFAULT_GOOGLE_TESTS);
  const [activeFormModal, setActiveFormModal] = useState<{
    open: boolean;
    url: string;
    title: string;
    subject: string;
    duration: number;
  } | null>(null);

  // Student Dashboard Promo Codex Passes (Live synced with Admin Panel)
  const [promoBanners, setPromoBanners] = useState<PromoBannersSetting>(DEFAULT_PROMO_BANNERS);

  const { addToCart, setIsCartOpen, setCheckoutStep } = useCart();

  // Purchase-Based Access Control: reflects whether active course stream has been subscribed to
  const isCaUnlocked = useMemo(() => {
    if (isAdminUser) return true;
    return purchasedBooks.some(id => {
      const lower = (id || "").toLowerCase();
      if (lower.includes("qbank") || lower.includes("question-bank") || lower.includes("question bank")) {
        return false;
      }
      return (
        lower === "course-ca-foundation-sub" ||
        lower === "ca-foundation-sub" ||
        lower === "ca-foundation-business-laws" ||
        lower === "ca-foundation" ||
        lower === "ca-foundation-paper-2" ||
        lower === "course-ca-foundation" ||
        lower === "book-vol-1" ||
        lower === "prod-vol1" ||
        lower === "prod-combo" ||
        lower === "all-access" ||
        lower.includes("foundation") ||
        (lower.startsWith("ca-") && !lower.includes("qbank")) ||
        lower.includes("paper 2") ||
        lower.includes("paper-2") ||
        lower.includes("business laws")
      );
    });
  }, [purchasedBooks, isAdminUser]);

  const isQBankUnlocked = useMemo(() => {
    if (isAdminUser) return true;
    return purchasedBooks.some(id => {
      const lower = (id || "").toLowerCase();
      return (
        lower === "course-ca-qbank" ||
        lower === "ca-foundation-qbank" ||
        lower === "ca-qbank" ||
        lower === "sub-ca-qbank" ||
        lower === "prod-qbank" ||
        lower.includes("question-bank") ||
        lower.includes("question bank") ||
        lower.includes("qbank")
      );
    });
  }, [purchasedBooks, isAdminUser]);

  const isCsUnlocked = useMemo(() => {
    if (isAdminUser) return true;
    return purchasedBooks.some(id => {
      const lower = (id || "").toLowerCase();
      return (
        lower === "course-cseet-sub" ||
        lower === "cseet-sub" ||
        lower === "cseet-business-law" ||
        lower === "cseet-management" ||
        lower === "cseet" ||
        lower === "course-cseet" ||
        lower === "book-vol-2" ||
        lower === "prod-vol2" ||
        lower === "prod-combo" ||
        lower === "all-access" ||
        lower.includes("cseet") ||
        lower.includes("cs-") ||
        lower.includes("communication") ||
        lower.includes("management")
      );
    });
  }, [purchasedBooks, isAdminUser]);

  const hasActiveCourseAccess = activeCourse === "ca" ? isCaUnlocked : isCsUnlocked;
  const activeCourseName = activeCourse === "ca" ? "CA Foundation Business Laws" : "CSEET Business Laws and Management";

  // Auto-detect active course stream based on student's actual subscription
  useEffect(() => {
    const syncActiveCourse = () => {
      if (isCsUnlocked && !isCaUnlocked) {
        if (activeCourse !== "cs") {
          setActiveCourse("cs");
          setSelectedChapterId("cs-u7");
          setSelectedActFilter("all");
        }
      } else if (isCaUnlocked && !isCsUnlocked) {
        if (activeCourse !== "ca") {
          setActiveCourse("ca");
          setSelectedChapterId("ca-ch4");
          setSelectedActFilter("all");
        }
      }
    };
    syncActiveCourse();
  }, [isCsUnlocked, isCaUnlocked, activeCourse]);

  const handleBuyCourse = (courseType: "ca" | "cs" | string) => {
    const isQBank =
      courseType === "qbank" ||
      courseType === "course-ca-qbank" ||
      courseType === "ca-foundation-qbank" ||
      courseType === "ca-qbank" ||
      courseType === "sub-ca-qbank";
    const isCa = courseType === "ca" || courseType === "ca-foundation" || courseType === "course-ca-foundation-sub";
    const isCs = courseType === "cs" || courseType === "cseet" || courseType === "course-cseet" || courseType === "course-cseet-sub";
    const isCombo = courseType === "all-access" || courseType === "combo" || courseType === "prod-combo";
    if (isQBank) {
      addToCart({
        id: "course-ca-qbank",
        title: "CA Foundation Question Bank (Part 1 & 2)",
        format: "pdf",
        price: 349,
        originalPrice: 699,
        category: "Full Course Subscription",
        badge: "Part 1 & 2 Included • ₹349",
      });
      setIsCartOpen(true);
      setCheckoutStep("details");
    } else if (isCa) {
      addToCart({
        id: "course-ca-foundation-sub",
        title: promoBanners.caCard?.title || "CA Foundation Business Laws Master Pass",
        format: "pdf",
        price: promoBanners.caCard?.price || 99,
        originalPrice: promoBanners.caCard?.originalPrice || 299,
        category: "Full Course Subscription",
        badge: promoBanners.caCard?.streamBadge || "Paper 2 • 7 Chapters",
      });
      setIsCartOpen(true);
      setCheckoutStep("details");
    } else if (isCs) {
      addToCart({
        id: "course-cseet-sub",
        title: promoBanners.csCard?.title || "CSEET Business Laws and Management Master Pass",
        format: "pdf",
        price: promoBanners.csCard?.price || 99,
        originalPrice: promoBanners.csCard?.originalPrice || 299,
        category: "Full Course Subscription",
        badge: promoBanners.csCard?.streamBadge || "ICSI • 8 Units",
      });
      setIsCartOpen(true);
      setCheckoutStep("details");
    } else if (isCombo) {
      addToCart({
        id: "prod-combo",
        title: promoBanners.comboCard?.title || "All-Access Dual Codex Pass",
        format: "pdf",
        price: promoBanners.comboCard?.price || 180,
        originalPrice: promoBanners.comboCard?.originalPrice || 499,
        category: "Full Course Subscription",
        badge: promoBanners.comboCard?.streamBadge || "Best Value • Dual Pass",
      });
      setIsCartOpen(true);
      setCheckoutStep("details");
    } else {
      router.push("/courses");
    }
  };

  // Trigger XP Reward Toast
  const awardXp = (amount: number, reason: string) => {
    const newXp = lawXp + amount;
    setLawXp(newXp);
    setXpToast({ show: true, msg: reason, xp: amount });
    try {
      localStorage.setItem("lawkaksha_xp", String(newXp));
      // Sync with MongoDB backend in background
      if (studentProfile.email || studentProfile.student_id) {
        const token = localStorage.getItem("lawkaksha_token") || "";
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;
        fetch(`${API_URL}/api/student/sync-progress`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            email: studentProfile.email,
            studentId: studentProfile.student_id,
            xpTotal: newXp,
            streakDays: streak,
            completedUnits,
            lastRead,
          }),
        }).catch(() => { });
      }
    } catch { }
    setTimeout(() => setXpToast(null), 4000);
  };

  const [bookmarksList, setBookmarksList] = useState<StudentBookmarkItem[]>([]);

  // Toggle Unit Completion with API sync
  const toggleUnitCompleted = (unitId: string, unitTitle: string) => {
    const isDone = completedUnits.includes(unitId);
    let updated: string[];
    if (isDone) {
      updated = completedUnits.filter((id) => id !== unitId);
    } else {
      updated = [...completedUnits, unitId];
      awardXp(20, `Completed: ${unitTitle}`);
    }
    setCompletedUnits(updated);
    try {
      localStorage.setItem("lawkaksha_completed_units", JSON.stringify(updated));
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("lawkaksha_student_token") ||
          localStorage.getItem("lawkaksha_token") ||
          localStorage.getItem("token")
          : null;
      fetch(`${API_URL}/api/student/toggle-unit-complete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ unitId, completed: !isDone }),
      }).catch(() => { });
    } catch { }
  };

  // Toggle Bookmark item with API sync
  const handleToggleBookmark = (item: BookmarkSourceItem) => {
    const itemId = item.id;
    const isBookmarked = bookmarksList.some((b) => b.id === itemId);
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("lawkaksha_student_token") ||
        localStorage.getItem("lawkaksha_token") ||
        localStorage.getItem("token")
        : null;

    if (isBookmarked) {
      const updatedList = bookmarksList.filter((b) => b.id !== itemId);
      setBookmarksList(updatedList);
      setBookmarkedUnits(updatedList.map((b) => b.id));
      try {
        localStorage.setItem("lawkaksha_bookmarks", JSON.stringify(updatedList.map((b) => b.id)));
        fetch(`${API_URL}/api/student/bookmarks/${itemId}`, {
          method: "DELETE",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }).catch(() => { });
      } catch { }
    } else {
      const newItem: StudentBookmarkItem = {
        id: itemId,
        title: item.title || "Study Note",
        type: item.contentType || item.type || "notes",
        url: item.fileUrl || item.url || `/api/content/${itemId}/file`,
        createdAt: new Date().toISOString(),
      };
      const updatedList = [newItem, ...bookmarksList];
      setBookmarksList(updatedList);
      setBookmarkedUnits(updatedList.map((b) => b.id));
      try {
        localStorage.setItem("lawkaksha_bookmarks", JSON.stringify(updatedList.map((b) => b.id)));
        fetch(`${API_URL}/api/student/bookmarks`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(newItem),
        }).catch(() => { });
      } catch { }
    }
  };

  // Legacy Toggle Bookmark compatibility
  const toggleBookmark = (unitId: string) => {
    handleToggleBookmark({ id: unitId, title: `Unit: ${unitId}` });
  };

  // Open PDF & track Last Read (with purchase-based access control and custom preview page limits)
  const handleOpenPdf = (
    url: string,
    title: string,
    subtitle: string,
    bypassLock?: boolean,
    isSamplePreview?: boolean,
    previewPagesLimit?: number,
    price?: number,
    onBuy?: () => void,
    courseType?: "ca" | "cs" | "shared"
  ) => {
    // Gate: require active course purchase (unless sample / admin bypass)
    const stream = courseType && courseType !== "shared" ? courseType : activeCourse;
    const isUnlocked =
      isAdminUser ||
      bypassLock ||
      (courseType === "shared"
        ? (isCaUnlocked || isCsUnlocked)
        : (stream === "ca" ? isCaUnlocked : isCsUnlocked));

    if (!isUnlocked && !isSamplePreview) {
      setLockedPrompt({
        open: true,
        courseName: stream === "ca" ? "CA Foundation Business Laws" : "CSEET Business Laws and Management",
      });
      return;
    }
    const newLastRead = {
      title,
      subtitle,
      pdfUrl: url,
      progress: 35,
      date: "Just now",
    };
    setLastRead(newLastRead);
    try {
      localStorage.setItem("lawkaksha_last_read", JSON.stringify(newLastRead));
    } catch { }
    setPdfViewer({
      open: true,
      url,
      title: `${title} - ${subtitle}`,
      previewPagesLimit: isUnlocked ? undefined : (previewPagesLimit || 5),
      isPurchased: isUnlocked,
      price: price || 99,
      onBuy: onBuy || (() => handleBuyCourse(stream === "ca" ? "ca" : "cs")),
    });
    awardXp(10, `Reading Session: ${title}`);
  };

  // Session & Local Storage Loading
  useEffect(() => {
    if (typeof window === "undefined") return;

    let removeSessionListeners: (() => void) | undefined;

    const hydrateSession = () => {
      const studentToken = localStorage.getItem("lawkaksha_student_token") || localStorage.getItem("lawkaksha_token");
      const studentSession = localStorage.getItem("lawkaksha_student_session");
      const studentUser = localStorage.getItem("lawkaksha_student_user") || localStorage.getItem("lawkaksha_active_student");
      const adminSession = localStorage.getItem("lawkaksha_admin_session");

      let authenticatedUser: AuthUser | null = null;
      if (studentSession) {
        try { authenticatedUser = JSON.parse(studentSession); } catch { }
      } else if (studentUser) {
        try { authenticatedUser = JSON.parse(studentUser); } catch { }
      }

      let isAdmin = false;
      if (adminSession) {
        try {
          const adm = JSON.parse(adminSession);
          if (adm && adm.role === "admin") {
            isAdmin = true;
          }
        } catch { }
      }

      const hasValidStudent = Boolean(
        studentToken &&
        authenticatedUser &&
        (authenticatedUser.email || authenticatedUser.student_id || authenticatedUser.id)
      );

      if (!hasValidStudent && !isAdmin) {
        setIsAuthorized(false);
        setIsCheckingAuth(false);
        window.location.replace("/login?redirect=/student");
        return;
      }

      // Course Access Gate: Student Dashboard is strictly reserved for users registered/enrolled for a course
      const localHasPurchased = Boolean(
        isAdmin ||
        authenticatedUser?.hasPurchasedCourse === true ||
        (Array.isArray(authenticatedUser?.unlockedItemIds) && authenticatedUser.unlockedItemIds.length > 0) ||
        (Array.isArray(authenticatedUser?.enrolled_books) && authenticatedUser.enrolled_books.length > 0)
      );

      let localBooksCount = 0;
      try {
        const pb = localStorage.getItem("lawkaksha_purchased_books");
        if (pb) {
          const arr = JSON.parse(pb);
          if (Array.isArray(arr)) localBooksCount = arr.length;
        }
      } catch { }

      if (!isAdmin && !localHasPurchased && localBooksCount === 0) {
        setIsAuthorized(false);
        setIsCheckingAuth(false);
        window.location.replace("/courses?enroll=required");
        return;
      }

      setIsAuthorized(true);
      setIsCheckingAuth(false);
      if (isAdmin) setIsAdminUser(true);

      const params = new URLSearchParams(window.location.search);
      const courseParam = params.get("course");
      if (courseParam === "cs") {
        setActiveCourse("cs");
        setSelectedChapterId("cs-u7");
      } else if (courseParam === "ca") {
        setActiveCourse("ca");
        setSelectedChapterId("ca-ch4");
      }

      const initialUnlocked: string[] = [];
      if (authenticatedUser?.name) {
        setStudentName(authenticatedUser.name);
        setStudentProfile((prev) => ({
          ...prev,
          name: authenticatedUser?.name ?? prev.name,
          email: authenticatedUser?.email ?? prev.email,
          targetExam: authenticatedUser?.targetExam ?? prev.targetExam,
          student_id: authenticatedUser?.student_id ?? prev.student_id,
        }));
        if (Array.isArray(authenticatedUser.unlockedItemIds)) {
          initialUnlocked.push(...authenticatedUser.unlockedItemIds);
        }
        if (Array.isArray(authenticatedUser.enrolled_books)) {
          authenticatedUser.enrolled_books.forEach((book: string) => {
            initialUnlocked.push(book);
            const lower = (book || "").toLowerCase();
            if (
              lower.includes("ca") ||
              lower.includes("foundation") ||
              lower.includes("business law") ||
              lower.includes("vol 1") ||
              lower.includes("volume 1")
            ) {
              initialUnlocked.push(
                "course-ca-foundation",
                "course-ca-foundation-sub",
                "ca-foundation",
                "ca-foundation-paper-2",
                "ca-foundation-business-laws",
                "prod-vol1",
                "book-vol-1"
              );
            }
            if (
              lower.includes("cs") ||
              lower.includes("cseet") ||
              lower.includes("vol 2") ||
              lower.includes("volume 2")
            ) {
              initialUnlocked.push(
                "course-cseet",
                "course-cseet-sub",
                "cseet",
                "cseet-business-law",
                "cseet-business-communication",
                "prod-vol2",
                "book-vol-2"
              );
            }
          });
        }
        if (authenticatedUser.hasPurchasedCourse && initialUnlocked.length === 0) {
          const target = String(authenticatedUser.targetExam || "").toLowerCase();
          if (target.includes("cs") || target.includes("cseet")) {
            initialUnlocked.push(
              "course-cseet",
              "course-cseet-sub",
              "cseet",
              "cseet-business-law",
              "cseet-business-communication",
              "prod-vol2",
              "book-vol-2"
            );
          } else {
            initialUnlocked.push(
              "course-ca-foundation",
              "course-ca-foundation-sub",
              "ca-foundation",
              "ca-foundation-paper-2",
              "ca-foundation-business-laws",
              "prod-vol1",
              "book-vol-1"
            );
          }
        }
      } else if (isAdmin && adminSession) {
        try {
          const adm = JSON.parse(adminSession);
          if (adm?.name) setStudentName(adm.name);
          setStudentProfile((prev) => ({ ...prev, ...adm }));
        } catch { }
      }

      const activeStudent = localStorage.getItem("lawkaksha_active_student");
      if (activeStudent) {
        try {
          const act = JSON.parse(activeStudent);
          if (Array.isArray(act.unlockedItemIds)) {
            initialUnlocked.push(...act.unlockedItemIds);
          }
        } catch { }
      }

      const purchasedBooksStorage = localStorage.getItem("lawkaksha_purchased_books");
      if (purchasedBooksStorage) {
        try {
          const pb = JSON.parse(purchasedBooksStorage);
          if (Array.isArray(pb)) {
            initialUnlocked.push(...pb);
          }
        } catch { }
      }

      if (initialUnlocked.length > 0) {
        const uniqueUnlocked = Array.from(new Set(initialUnlocked));
        setPurchasedBooks((prev) => Array.from(new Set([...prev, ...uniqueUnlocked])));
        try {
          localStorage.setItem("lawkaksha_purchased_books", JSON.stringify(uniqueUnlocked));
        } catch { }
      }

      // Listen for instant purchase unlocks from CartDrawer
      const handleStudentUpdated = (e: Event) => {
        const detail = (e as StudentUpdatedEvent).detail;
        if (Array.isArray(detail)) {
          setPurchasedBooks((prev) => Array.from(new Set([...prev, ...detail])));
        } else {
          try {
            const newlyUnlocked: string[] = [];
            const act = localStorage.getItem("lawkaksha_active_student");
            const sess = localStorage.getItem("lawkaksha_student_session");
            const pb = localStorage.getItem("lawkaksha_purchased_books");
            if (act) {
              const parsed = JSON.parse(act);
              if (Array.isArray(parsed.unlockedItemIds)) newlyUnlocked.push(...parsed.unlockedItemIds);
            }
            if (sess) {
              const parsed = JSON.parse(sess);
              if (Array.isArray(parsed.unlockedItemIds)) newlyUnlocked.push(...parsed.unlockedItemIds);
            }
            if (pb) {
              const parsed = JSON.parse(pb);
              if (Array.isArray(parsed)) newlyUnlocked.push(...parsed);
            }
            if (newlyUnlocked.length > 0) {
              setPurchasedBooks((prev) => Array.from(new Set([...prev, ...newlyUnlocked])));
            }
          } catch { }
        }
      };

      window.addEventListener("lawkaksha_student_updated", handleStudentUpdated);
      window.addEventListener("storage", handleStudentUpdated);

      // Load XP, streak, completed units, bookmarks, last read (Authentic data only)
      try {
        const storedXp = localStorage.getItem("lawkaksha_xp");
        if (storedXp) setLawXp(parseInt(storedXp, 10));

        const storedUnits = localStorage.getItem("lawkaksha_completed_units");
        if (storedUnits) setCompletedUnits(JSON.parse(storedUnits));

        const storedBm = localStorage.getItem("lawkaksha_bookmarks");
        if (storedBm) setBookmarkedUnits(JSON.parse(storedBm));

        const storedLastRead = localStorage.getItem("lawkaksha_last_read");
        if (storedLastRead) setLastRead(JSON.parse(storedLastRead));

        // Authentic Streak Calculation: Only increment and track for actively logged-in student
        const storedStreak = parseInt(localStorage.getItem("lawkaksha_streak") || "0", 10);
        const storedLongest = parseInt(localStorage.getItem("lawkaksha_longest_streak") || "0", 10);
        const lastLoginDate = localStorage.getItem("lawkaksha_last_login_date");
        const todayStr = new Date().toISOString().split("T")[0];
        const yesterdayDate = new Date();
        yesterdayDate.setDate(yesterdayDate.getDate() - 1);
        const yesterdayStr = yesterdayDate.toISOString().split("T")[0];

        let calculatedStreak = 0;
        if (lastLoginDate === todayStr) {
          calculatedStreak = Math.max(1, storedStreak);
        } else if (lastLoginDate === yesterdayStr) {
          calculatedStreak = (storedStreak || 0) + 1;
          localStorage.setItem("lawkaksha_streak", String(calculatedStreak));
          localStorage.setItem("lawkaksha_last_login_date", todayStr);
        } else {
          calculatedStreak = 1;
          localStorage.setItem("lawkaksha_streak", "1");
          localStorage.setItem("lawkaksha_last_login_date", todayStr);
        }

        const calculatedLongest = Math.max(storedLongest, calculatedStreak);
        localStorage.setItem("lawkaksha_longest_streak", String(calculatedLongest));
        setStreak(calculatedStreak);
        setLongestStreak(calculatedLongest);

        const storedProducts = localStorage.getItem("lawkaksha_admin_products");
        if (storedProducts) {
          try {
            setAvailableProducts(JSON.parse(storedProducts));
          } catch { }
        }
        const storedResources = localStorage.getItem("lawkaksha_admin_resources");
        if (storedResources) {
          try {
            setLiveResources(JSON.parse(storedResources));
          } catch { }
        }

        const storedPromo = localStorage.getItem("lawkaksha_admin_promo_banners");
        if (storedPromo) {
          try {
            setPromoBanners(JSON.parse(storedPromo));
          } catch { }
        }
      } catch {
        setStreak(0);
        setLongestStreak(0);
        setLawXp(0);
      }

      // Fetch live promo passes from MongoDB Atlas backend
      fetch(`${API_URL}/api/promo-banners`)
        .then((r) => r.json())
        .then((d) => {
          if (d && d.success && d.promoBanners) {
            setPromoBanners(d.promoBanners);
            try {
              localStorage.setItem("lawkaksha_admin_promo_banners", JSON.stringify(d.promoBanners));
            } catch { }
          }
        })
        .catch(() => { });

      const handleResourcesUpdated = () => {
        try {
          const stored = localStorage.getItem("lawkaksha_admin_resources");
          if (stored) setLiveResources(JSON.parse(stored));
        } catch { }
      };
      window.addEventListener("lawkaksha_resources_updated", handleResourcesUpdated);

      const handlePromoUpdated = (e: Event) => {
        const detail = (e as CustomEvent).detail;
        if (detail) {
          setPromoBanners(detail);
        } else {
          try {
            const stored = localStorage.getItem("lawkaksha_admin_promo_banners");
            if (stored) setPromoBanners(JSON.parse(stored));
          } catch { }
        }
      };
      window.addEventListener("lawkaksha_promo_updated", handlePromoUpdated);

      removeSessionListeners = () => {
        window.removeEventListener("lawkaksha_student_updated", handleStudentUpdated);
        window.removeEventListener("lawkaksha_resources_updated", handleResourcesUpdated);
        window.removeEventListener("lawkaksha_promo_updated", handlePromoUpdated);
        window.removeEventListener("storage", handleStudentUpdated);
        window.removeEventListener("storage", handlePromoUpdated);
      };
    };

    hydrateSession();

    return () => {
      removeSessionListeners?.();
    };
  }, [router, API_URL]);

  // Sync Atlas Data
  useEffect(() => {
    async function syncAtlasData() {
      if (!studentProfile.email && !studentProfile.student_id) return;
      try {
        const query = new URLSearchParams({
          email: studentProfile.email || "",
          studentId: studentProfile.student_id || "",
        });
        const token =
          localStorage.getItem("lawkaksha_student_token") ||
          localStorage.getItem("lawkaksha_token") ||
          "";
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;
        const res = await fetch(`${API_URL}/api/student/dashboard?${query.toString()}`, { headers });
        if (!res.ok) return;
        const data = await res.json();
        if (data.success) {
          let currentLocalBooksCount = 0;
          try {
            const pb = localStorage.getItem("lawkaksha_purchased_books");
            if (pb) {
              const arr = JSON.parse(pb);
              if (Array.isArray(arr)) currentLocalBooksCount = arr.length;
            }
          } catch { }

          let currentLocalPurchased = false;
          try {
            const sess =
              localStorage.getItem("lawkaksha_student_session") ||
              localStorage.getItem("lawkaksha_active_student");
            if (sess) {
              const parsed = JSON.parse(sess);
              if (
                parsed.role === "admin" ||
                parsed.hasPurchasedCourse === true ||
                (Array.isArray(parsed.unlockedItemIds) && parsed.unlockedItemIds.length > 0) ||
                (Array.isArray(parsed.enrolled_books) && parsed.enrolled_books.length > 0)
              ) {
                currentLocalPurchased = true;
              }
            }
          } catch { }

          const hasServerAccess = Boolean(
            isAdminUser ||
            data.hasActiveSubscription ||
            data.hasPurchasedCourse ||
            (Array.isArray(data.unlockedItemIds) && data.unlockedItemIds.length > 0) ||
            (Array.isArray(data.student?.enrolled_books) && data.student.enrolled_books.length > 0) ||
            data.student?.hasPurchasedCourse === true ||
            data.student?.has_active_purchase === true ||
            currentLocalPurchased ||
            currentLocalBooksCount > 0
          );
          if (!isAdminUser && !hasServerAccess) {
            setIsAuthorized(false);
            window.location.replace("/courses?enroll=required");
            return;
          }

          if (Array.isArray(data.unlockedItemIds) && data.unlockedItemIds.length > 0) {
            setPurchasedBooks((prev) => {
              const merged = Array.from(new Set([...prev, ...data.unlockedItemIds]));
              try {
                localStorage.setItem("lawkaksha_purchased_books", JSON.stringify(merged));
              } catch { }
              return merged;
            });
          }
          if (Array.isArray(data.availableProducts) && data.availableProducts.length > 0) {
            setAvailableProducts(data.availableProducts);
          }
          if (Array.isArray(data.resources) && data.resources.length > 0) {
            setLiveResources(data.resources);
          }
          if (Array.isArray(data.cases)) {
            setLiveCases(data.cases);
          }
          if (data.qotd && data.qotd.question) {
            setLiveQotd(data.qotd);
          }
          if (Array.isArray(data.mcqTests) && data.mcqTests.length > 0) {
            setLiveMcqTests(data.mcqTests);
          }
          if (typeof data.lawXp === "number") {
            setLawXp((prev) => (data.lawXp > prev ? data.lawXp : prev));
          }
          if (Array.isArray(data.completedUnits) && data.completedUnits.length > 0) {
            setCompletedUnits(data.completedUnits);
          }
          if (data.lastRead && data.lastRead.title) {
            setLastRead(data.lastRead);
          }
        }

        const coursesRes = await fetch(`${API_URL}/api/student/my-courses?${query.toString()}`, { headers });
        if (coursesRes.ok) {
          const coursesData = await coursesRes.json();
          if (coursesData.success && Array.isArray(coursesData.courses) && coursesData.courses.length > 0) {
            const mappedCourses = coursesData.courses.map((c: StudentCourse) => {
              const cId = String(c.id || "").toLowerCase();
              const cTitle = String(c.title || "").toLowerCase();
              const isQBank = cId.includes("qbank") || cTitle.includes("question bank");
              const isCa = !isQBank && (cId.includes("ca") || cTitle.includes("ca") || cId.includes("foundation") || cTitle.includes("foundation"));
              const isCs = !isQBank && (cId.includes("cs") || cTitle.includes("cseet"));
              const isExpired = Boolean(c.isExpired);
              const forceUnlock = !isExpired && ((isCa && isCaUnlocked) || (isCs && isCsUnlocked));
              return {
                ...c,
                isExpired,
                isEnrolled: isExpired ? false : Boolean(c.isEnrolled || forceUnlock),
              };
            });
            setStudentCourses(mappedCourses);
          }
        }
      } catch { }

      // Fallback fetch resources endpoint
      try {
        const resR = await fetch(`${API_URL}/api/resources`);
        if (resR.ok) {
          const rData = await resR.json();
          if (rData.success && Array.isArray(rData.resources) && rData.resources.length > 0) {
            setLiveResources(rData.resources);
          }
        }
      } catch { }
    }
    syncAtlasData();
  }, [studentProfile.email, studentProfile.student_id, API_URL, isAdminUser, isCaUnlocked, isCsUnlocked]);

  // Live catalog products for the student dashboard pass carousel
  useEffect(() => {
    async function loadCatalog() {
      try {
        const res = await fetch(`${API_URL}/api/catalog`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.success && Array.isArray(data.products)) {
          setCatalogProducts(data.products);
        }
      } catch { }
    }
    loadCatalog();
  }, [API_URL]);

  // Real-time synchronization of weekly academic case studies & daily QOTD
  useEffect(() => {
    async function syncWeeklyCasesAndQotd() {
      try {
        const res = await fetch(`${API_URL}/api/public/weekly-cases`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.cases) && data.cases.length > 0) {
            setLiveCases(data.cases);
          }
        }
      } catch { }

      try {
        const qRes = await fetch(`${API_URL}/api/public/qotd`, { cache: "no-store" });
        if (qRes.ok) {
          const qData = await qRes.json();
          if (qData.success && qData.qotd && qData.qotd.question) {
            setLiveQotd(qData.qotd);
          }
        }
      } catch { }
    }

    syncWeeklyCasesAndQotd();

    // 1. Re-sync when student switches tabs or returns to window
    const handleReSync = () => {
      syncWeeklyCasesAndQotd();
      try {
        const local = localStorage.getItem("lawkaksha_admin_cases");
        if (local) {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setLiveCases(parsed);
          }
        }
      } catch { }
    };
    window.addEventListener("focus", handleReSync);
    window.addEventListener("storage", handleReSync);

    // 2. Background polling every 30s for zero-latency live synchronization
    const intervalId = setInterval(syncWeeklyCasesAndQotd, 30000);

    return () => {
      window.removeEventListener("focus", handleReSync);
      window.removeEventListener("storage", handleReSync);
      clearInterval(intervalId);
    };
  }, [API_URL]);

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      try {
        const token = localStorage.getItem("lawkaksha_token");
        const devId = localStorage.getItem("lawkaksha_device_id");
        if (token) {
          fetch(`${API_URL}/api/auth/logout`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ deviceId: devId }),
          }).catch(() => null);
        }
      } catch { }

      localStorage.removeItem("lawkaksha_student_session");
      localStorage.removeItem("lawkaksha_active_student");
      localStorage.removeItem("lawkaksha_student_token");
      localStorage.removeItem("lawkaksha_student_user");
      localStorage.removeItem("lawkaksha_token");
      window.dispatchEvent(new Event("storage"));
      router.push("/login");
    }
  };

  // DRM & Security Listeners
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ["p", "s", "u", "c", "x"].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
      if (e.key === "PrintScreen") {
        e.preventDefault();
        try { navigator.clipboard.writeText(""); } catch { }
      }
    };
    const handleCopy = (e: ClipboardEvent) => e.preventDefault();
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("copy", handleCopy);
    window.addEventListener("cut", handleCopy);
    window.addEventListener("contextmenu", handleContextMenu);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("copy", handleCopy);
      window.removeEventListener("cut", handleCopy);
      window.removeEventListener("contextmenu", handleContextMenu);
    };
  }, []);

  // Level Calculations
  const levelInfo = useMemo(() => {
    if (lawXp >= 1500) {
      return { level: 5, title: "High Court Jurist", badge: "👑 Jurist", nextXp: 2500, minXp: 1500, progress: Math.min(100, Math.round(((lawXp - 1500) / 1000) * 100)) };
    }
    if (lawXp >= 800) {
      return { level: 4, title: "Senior Advocate", badge: "💎 Advocate", nextXp: 1500, minXp: 800, progress: Math.round(((lawXp - 800) / 700) * 100) };
    }
    if (lawXp >= 400) {
      return { level: 3, title: "Case Law Scholar", badge: "🥇 Scholar", nextXp: 800, minXp: 400, progress: Math.round(((lawXp - 400) / 400) * 100) };
    }
    if (lawXp >= 150) {
      return { level: 2, title: "Junior Associate", badge: "🥈 Associate", nextXp: 400, minXp: 150, progress: Math.round(((lawXp - 150) / 250) * 100) };
    }
    return { level: 1, title: "Legal Intern", badge: "🥉 Intern", nextXp: 150, minXp: 0, progress: Math.round((lawXp / 150) * 100) };
  }, [lawXp]);

  const chaptersList = activeCourse === "ca" ? CA_FOUNDATION_CHAPTERS : CSEET_UNITS;
  const filteredChapters = useMemo(() => {
    let list = chaptersList;
    if (selectedActFilter !== "all") {
      list = list.filter((c) => c.id === selectedActFilter);
    }
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter((c) =>
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.units?.some((u) => u.title.toLowerCase().includes(q) || u.summary.toLowerCase().includes(q))
    );
  }, [chaptersList, searchQuery, selectedActFilter]);

  // Overall Mastery %
  const totalUnitsCount = useMemo(() => {
    return chaptersList.reduce((acc, ch) => acc + (ch.units?.length || 1), 0);
  }, [chaptersList]);

  const completedCount = useMemo(() => {
    return completedUnits.filter((id) => id.startsWith(activeCourse)).length;
  }, [completedUnits, activeCourse]);

  const recentActivities = useMemo<RecentActivityItem[]>(() => {
    const activities: RecentActivityItem[] = [];

    if (lastRead.title) {
      activities.push({
        id: "last-read",
        subject: lastRead.title,
        actionText: lastRead.subtitle ? `Reading: ${lastRead.subtitle}` : "Opened study material",
        type: "read",
      });
    }

    const unitTitles = new Map<string, string>();
    studentCourses.forEach((course) => {
      course.acts?.forEach((act) => {
        act.units?.forEach((unit) => {
          if (unit.id && unit.title) unitTitles.set(unit.id, unit.title);
        });
      });
    });

    [...completedUnits]
      .slice(-3)
      .reverse()
      .forEach((unitId) => {
        activities.push({
          id: `completed-${unitId}`,
          subject: unitTitles.get(unitId) || "Study Unit",
          actionText: "Completed lesson",
          type: "completed_lesson",
        });
      });

    return activities.slice(0, 4);
  }, [completedUnits, lastRead, studentCourses]);

  const masteryPercent = Math.min(100, Math.round((completedCount / (totalUnitsCount || 1)) * 100));

  if (isCheckingAuth || !isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-10 h-10 border-3 border-[#AED7E9] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-[#221D1D]">Verifying secure student access...</p>
      </div>
    );
  }

  const expiredCourses = studentCourses.filter((c) => Boolean(c.isExpired));
  const hasAnyActiveCourse = studentCourses.some((c) => Boolean(c.isEnrolled) && !c.isExpired);
  const isSubscriptionLocked = !isAdminUser && expiredCourses.length > 0 && !hasAnyActiveCourse;

  if (isSubscriptionLocked) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#EAF4FF] via-[#F5FAFF] to-white flex items-center justify-center p-4 sm:p-6 text-[#102347]">
        <div className="w-full max-w-lg bg-white rounded-3xl border border-[#D8E7F8] shadow-[0_20px_50px_-14px_rgba(16,35,71,0.12)] p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2.5">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <span className="inline-block px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold uppercase tracking-wider">
              1-Month Access Expired
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102347]">
              Renew Your Course Access, {studentName}
            </h1>
            <p className="text-xs sm:text-sm text-[#4A607D] leading-relaxed">
              Your 1-month study pass has ended. Renew below to immediately unlock your dashboard, study codices, notes, and revision materials.
            </p>
          </div>

          <div className="space-y-3">
            {expiredCourses.map((course, idx) => {
              const expDateRaw = course.expiredAt || course.expiresAt;
              const expFormatted = expDateRaw
                ? new Date(expDateRaw).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "Expired";

              return (
                <div
                  key={course.id || idx}
                  className="p-4 rounded-2xl bg-[#F8FBFF] border border-[#DDEBF9] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#102347] truncate">
                      {course.title || "CA Foundation / CSEET Course Pass"}
                    </p>
                    <p className="text-xs text-rose-600 font-semibold mt-0.5">
                      Expired on {expFormatted}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBuyCourse(course.id || activeCourse)}
                    className="px-4 py-2.5 rounded-xl bg-[#0F2557] hover:bg-[#1A387B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer shrink-0"
                  >
                    <span>Renew Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[#E6EFF8] flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={async () => {
                try {
                  const token =
                    localStorage.getItem("lawkaksha_student_token") ||
                    localStorage.getItem("lawkaksha_token") ||
                    "";
                  if (token) {
                    await fetch(`${API_URL}/api/orders/reconcile-my-access`, {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                      },
                    });
                  }
                } catch { }
                window.location.reload();
              }}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#005A9C] border border-[#BFDBFE] text-xs font-semibold transition-colors cursor-pointer"
            >
              Already Renewed? Refresh Access
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  const initials = studentName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "AS";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#EEF3FB] flex select-none text-[#13264F]" style={{ fontFamily: "'Inter', system-ui, sans-serif" }} onContextMenu={(e) => e.preventDefault()}>
      {/* CSS DRM SECURITY PRINT BLOCKER */}
      <style jsx global>{`
        @media print {
          body, html, * {
            display: none !important;
            visibility: hidden !important;
          }
        }
      `}</style>

      {/* FLOATING LAW-XP CELEBRATION TOAST HIDDEN IN UI */}

      {/* TUTEDUDE STYLE PREMIUM STUDENT SIDEBAR */}
      <StudentSidebar
        activeTab={activeTab}
        onSelectTab={(tabId) => setActiveTab(tabId as TabType)}
        studentName={studentName}
        initials={initials}
        onOpenProfile={() => setProfileModalOpen(true)}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        onCloseSidebar={() => setSidebarOpen(false)}
      />

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 min-w-0 overflow-auto">
        {/* HEADER BAR (DEEP NAVY BRAND THEME #0F2557) - MOBILE SAFE-AREA TOP */}
        <header className="sticky top-0 z-20 bg-[#0F2557] text-white border-b border-[#1E3A8A] px-3 sm:px-6 py-2.5 sm:py-3 pt-[max(0.625rem,env(safe-area-inset-top))] flex items-center justify-between gap-2 sm:gap-3 shadow-md">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors min-w-[36px] min-h-[36px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center cursor-pointer shrink-0 touch-manipulation"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 truncate">
                <span>{NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Student Dashboard"}</span>
              </h1>
              <p className="text-[10px] sm:text-[11px] text-[#DCE6FF] leading-tight mt-0.5 truncate max-w-[150px] xs:max-w-[220px] sm:max-w-none">
                {activeCourse === "ca" ? "CA Foundation Paper 2: Business Laws" : "CSEET Business Laws and Management"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* If student has subscribed to BOTH streams, provide a smooth dual-stream switch */}
            {isCaUnlocked && isCsUnlocked ? (
              <div className="inline-flex p-0.5 sm:p-1 rounded-full bg-[#173684]/90 border border-white/15 shadow-xs shrink-0">
                <button
                  type="button"
                  onClick={() => { setActiveCourse("ca"); setSelectedChapterId("ca-ch4"); setSelectedActFilter("all"); }}
                  className={`px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 ${activeCourse === "ca" ? "bg-[#3558F0] text-white font-bold shadow-xs" : "text-white/70 hover:text-white"
                    }`}
                >
                  <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-300" />
                  <span className="sm:hidden">CA</span>
                  <span className="hidden sm:inline">CA Foundation</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveCourse("cs"); setSelectedChapterId("cs-u7"); setSelectedActFilter("all"); }}
                  className={`px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 ${activeCourse === "cs" ? "bg-[#3558F0] text-white font-bold shadow-xs" : "text-white/70 hover:text-white"
                    }`}
                >
                  <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-300" />
                  <span>CSEET</span>
                </button>
              </div>
            ) : (
              /* Single course subscriber badge - removes manual locked pills */
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-[#173684]/80 border border-white/15 text-[11px] sm:text-xs text-white shadow-2xs">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="font-semibold text-white/95">
                  {activeCourse === "ca" ? "CA Foundation" : "CSEET"}
                </span>
                <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-400/30 hidden xs:inline">
                  Subscribed
                </span>
              </div>
            )}
          </div>
        </header>

        <div key={activeTab} className={`tab-panel-smooth p-2.5 xs:p-3.5 sm:p-6 pb-[calc(5.5rem+env(safe-area-inset-bottom,1rem))] lg:pb-12 space-y-4 sm:space-y-6 ${activeTab === "home" ? "w-full max-w-[1600px] mx-auto" : "max-w-6xl"}`}>

          {/* CSEET COMING SOON SHELL ONLY IF NOT SUBSCRIBED */}
          {activeCourse === "cs" && !isCsUnlocked ? (
            <CseetComingSoonShell
              onOpenSampleReader={(url, title) =>
                handleOpenPdf(url, title, "CSEET Sample Unit", true, false, undefined, undefined, undefined, "cs")
              }
              onPreOrder={() => handleBuyCourse("cs")}
            />
          ) : (
            <>

              {/* ========================================================================= */}
              {/* TAB 1: DASHBOARD HOME (3-COLUMN TUTEDUDE EDTECH SUITE AS REQUESTED)        */}
              {/* ========================================================================= */}
              {activeTab === "home" && (
                <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
                  {/* CENTER COLUMN: PROMO BANNERS, ENROLLED COURSES CAROUSEL & RECOMMENDED */}
                  <div className="flex-1 min-w-0 space-y-6 w-full">
                    <StudentDashboardHome
                      studentName={studentName}
                      streak={streak}
                      longestStreak={longestStreak}
                      lawXp={lawXp}
                      levelInfo={levelInfo}
                      awardXp={awardXp}
                      onOpenStreakLog={() => setStreakModalOpen(true)}
                      onOpenBadgesModal={() => setBadgesModalOpen(true)}
                      onOpenPdf={(url, title, subtitle, courseType, isFreeSample) => {
                        const isSample = Boolean(
                          isFreeSample ||
                          url.includes("Sample") ||
                          url.includes("sample") ||
                          url.includes("sale-of-goods-unit-1") ||
                          url.includes("sale-of-goods-unit-2") ||
                          url.includes("unit-1-general-nature-of-partnership") ||
                          url.includes("unit-2-relations-of-partners") ||
                          url.includes("unit-3-registration-and-dissolution") ||
                          url.includes("cseet-management") ||
                          url.includes("cseet-business-law")
                        );
                        const isQBank =
                          (courseType as string) === "qbank" ||
                          (courseType as string) === "course-ca-qbank" ||
                          url.includes("Question Bank") ||
                          url.includes("question-bank") ||
                          url.includes("qbank");
                        const stream = courseType || activeCourse;
                        const isUnlocked =
                          isAdminUser ||
                          isSample ||
                          (isQBank
                            ? isQBankUnlocked
                            : stream === "ca"
                              ? isCaUnlocked
                              : stream === "cs"
                                ? isCsUnlocked
                                : isCaUnlocked || isCsUnlocked);

                        if (isUnlocked) {
                          handleOpenPdf(url, title, subtitle || "", true, isSample, undefined, undefined, undefined, stream === "cs" ? "cs" : "ca");
                        } else {
                          setLockedPrompt({
                            open: true,
                            courseName: isQBank ? "CA Foundation Question Bank (Part 1 & 2)" : (stream === "ca" ? "CA Foundation Business Laws" : "CSEET Business Laws and Management"),
                          });
                        }
                      }}
                      activeCourse={activeCourse}
                      onExploreCourse={(courseId) => {
                        if (courseId === "all-access") {
                          handleBuyCourse(activeCourse);
                        } else if (courseId.includes("ca")) {
                          setActiveCourse("ca");
                          setActiveTab("courses");
                        } else {
                          setActiveCourse("cs");
                          setActiveTab("courses");
                        }
                      }}
                      qotdData={liveQotd}
                      qotdSelected={qotdSelected}
                      qotdSubmitted={qotdSubmitted}
                      onSelectQotdOption={(idx) => {
                        if (qotdSubmitted) return;
                        setQotdSelected(idx);
                        setQotdSubmitted(true);
                        try {
                          localStorage.setItem(
                            `lawkaksha_qotd_answered_${liveQotd?.id || "today"}`,
                            JSON.stringify({ selectedIdx: idx, timestamp: Date.now() })
                          );
                        } catch { }
                        const correctIdx = liveQotd?.correctIndex ?? liveQotd?.correctOption ?? 0;
                        if (idx === correctIdx) {
                          awardXp(liveQotd?.xpReward || 15, "QOTD Answered Correctly! 🎉");
                        } else {
                          awardXp(5, "QOTD Attempted (+5 XP)");
                        }
                      }}
                      onSubmitQotd={() => { }}
                      completedUnitsCount={completedCount}
                      totalUnitsCount={totalUnitsCount}
                      isCaUnlocked={isCaUnlocked}
                      isCsUnlocked={isCsUnlocked}
                      isQBankUnlocked={isQBankUnlocked}
                      isAllAccessUnlocked={isCaUnlocked && isCsUnlocked}
                      onBuyCourse={(courseType) => handleBuyCourse(courseType)}
                      purchasedBooks={purchasedBooks}
                      studentCourses={studentCourses}
                      completedUnits={completedUnits}
                      catalogProducts={catalogProducts}
                      promoBanners={promoBanners}
                      weeklyCases={liveCases}
                      hasCourseAccess={Boolean(hasActiveCourseAccess || isCaUnlocked || isCsUnlocked || isAdminUser)}
                    />
                  </div>

                  {/* RIGHT COLUMN: STREAK CARDS, INTERACTIVE CALENDAR & LIVE LEADERBOARD */}
                  <div className="w-full lg:w-[310px] xl:w-[330px] 2xl:w-[350px] shrink-0 max-w-md mx-auto lg:mx-0">
                    <StudentRightSidebar
                      streak={streak}
                      longestStreak={longestStreak}
                      studentName={studentName}
                      studyHours={Math.round(lawXp / 25)}
                      userRank={0}
                      onOpenStreakLog={() => setStreakModalOpen(true)}
                      recentActivities={recentActivities}
                    />
                  </div>
                </div>
              )}

              {(activeTab === "courses" || activeTab === "chapters") && (
                <StudentCoursesHierarchyTab
                  initialCourseId={activeCourse === "ca" ? "ca-foundation" : "course-cseet"}
                  studentName={studentName}
                  initials={initials}
                  onOpenProfile={() => setProfileModalOpen(true)}
                  onOpenReader={(url, title, isPurchased, previewPagesLimit) => {
                    handleOpenPdf(url, title, "Curriculum Codex", isPurchased, Boolean(previewPagesLimit), previewPagesLimit);
                  }}
                  completedUnits={completedUnits}
                  onToggleUnitComplete={(unitId) => toggleUnitCompleted(unitId, unitId)}
                  bookmarks={bookmarksList}
                  onToggleBookmark={(item) => handleToggleBookmark(item)}
                  onExploreMore={() => router.push("/courses")}
                  onBuyCourse={(courseId) => handleBuyCourse(courseId)}
                />
              )}

              {activeTab === "bookmarks" && (
                <StudentBookmarksTab
                  bookmarks={bookmarksList}
                  onOpenReader={(url, title) => handleOpenPdf(url, title, "Bookmarked Resource", true)}
                  onRemoveBookmark={(id) => handleToggleBookmark({ id })}
                  onExploreCourses={() => setActiveTab("courses")}
                />
              )}

              {(activeTab === "progress" || activeTab === "mastery") && (
                <StudentProgressTab
                  totalUnitsCompleted={completedUnits.length}
                  streakDays={streak}
                  lawXp={lawXp}
                  completedUnits={completedUnits}
                  onToggleUnitComplete={(unitId) => toggleUnitCompleted(unitId, unitId)}
                  onOpenStreakCalendar={() => setStreakModalOpen(true)}
                />
              )}

              {activeTab === "support" && (
                <StudentHelpSupportTab />
              )}

              {activeTab === "profile" && (
                <div className="bg-white rounded-2xl border border-[#E7ECF7] p-6 shadow-2xs space-y-4">
                  <h2 className="text-xl font-bold text-[#0F2557]">Candidate Profile</h2>
                  <p className="text-sm text-[#64748B]">Manage your academic credentials, enrolled streams, and session settings.</p>
                  <button
                    onClick={() => setProfileModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-[#0F2557] text-white text-xs font-bold hover:bg-[#1E3A8A] transition-colors cursor-pointer"
                  >
                    Open Full Profile Settings
                  </button>
                </div>
              )}

              {/* Legacy Chapters View */}
              {false && activeTab === "chapters" && (
                <div className="space-y-5 text-[#221D1D] select-none font-sans">
                  {/* 1. TOP HEADER & SEARCH BAR */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E7E4E7]">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-[#1F2937] tracking-tight">
                        Chapter Notes
                      </h2>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        Statutory codices, precedent case laws &amp; chapter-wise unit notes.
                      </p>
                    </div>

                    {/* Instant Act & Topic Search with Ctrl+K */}
                    <div className="relative w-full sm:w-80">
                      <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search acts, sections, topics... (Ctrl+K)"
                        className="w-full pl-9 pr-14 py-2 rounded-xl bg-white border border-[#E7E4E7] text-xs text-[#1F2937] focus:outline-none focus:border-[#7E22CE] shadow-2xs transition-all"
                      />
                      {!searchQuery && (
                        <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] bg-slate-100 border border-slate-300 rounded px-1.5 py-0.5 text-slate-500 font-mono pointer-events-none">
                          Ctrl K
                        </kbd>
                      )}
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#1F2937] p-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 2. COMPACT MASTER CODEX READER BANNER (MINIMAL & HIGH-IMPACT) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {(activeCourse === "ca" ? CA_FOUNDATION_BOOKS : CSEET_BOOKS).map((book) => {
                      const isBookUnlocked =
                        isAdminUser ||
                        purchasedBooks.includes(book.id) ||
                        purchasedBooks.includes("all-access") ||
                        purchasedBooks.includes("course-ca-foundation-sub") ||
                        purchasedBooks.includes("course-cseet-sub") ||
                        purchasedBooks.includes("ca-foundation-business-laws") ||
                        purchasedBooks.includes("ca-foundation");

                      return (
                        <div
                          key={book.id}
                          className="bg-white rounded-2xl border border-[#EDE9FE] bg-gradient-to-r from-[#FAF5FF]/70 via-white to-white p-3.5 sm:p-4 shadow-2xs hover:shadow-xs transition-all flex items-center justify-between gap-3 group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Book Thumbnail */}
                            <div className="relative w-12 h-16 sm:w-14 sm:h-20 shrink-0 rounded-xl overflow-hidden shadow-xs border border-[#DDD6FE] bg-white group-hover:scale-105 transition-transform duration-300">
                              <Image
                                src={book.coverImage}
                                alt={book.title}
                                fill
                                className="object-contain p-1"
                                sizes="60px"
                              />
                            </div>

                            {/* Text info */}
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-[#F3E8FF] text-[#7E22CE] border border-[#DDD6FE]">
                                  {book.badge}
                                </span>
                                {isBookUnlocked ? (
                                  <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    <span>Unlocked</span>
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                                    <Lock className="w-3 h-3 text-amber-600" />
                                    <span>Pass Required</span>
                                  </span>
                                )}
                                <span className="text-[10px] text-[#9CA3AF] font-medium hidden xs:inline">
                                  {book.totalPages}
                                </span>
                              </div>

                              <h3 className="text-xs sm:text-sm font-black text-[#1F2937] leading-snug truncate">
                                {book.title}
                              </h3>
                              <p className="text-[11px] text-[#6B7280] truncate">
                                {book.subtitle}
                              </p>
                            </div>
                          </div>

                          {/* Primary Open / Unlock CTA Button */}
                          <div className="shrink-0">
                            {isBookUnlocked ? (
                              <button
                                onClick={() => handleOpenPdf(book.pdfUrl, book.title, book.subtitle)}
                                className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#7E22CE] hover:bg-[#6B21A8] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Open Codex</span>
                                <span className="sm:hidden">Read</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => handleBuyCourse(activeCourse)}
                                className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#221D1D] hover:bg-[#383130] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                              >
                                <Lock className="w-3.5 h-3.5 text-[#AED7E9]" />
                                <span>Unlock • ₹99</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 3. QUICK ACT FILTER PILLS (EASY ONE-TAP NAVIGATION) */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar pt-1">
                    <button
                      onClick={() => setSelectedActFilter("all")}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${selectedActFilter === "all"
                          ? "bg-[#7E22CE] text-white shadow-2xs"
                          : "bg-white text-[#4B5563] hover:text-[#1F2937] border border-[#E7E4E7] hover:border-[#7E22CE]"
                        }`}
                    >
                      All Chapters ({chaptersList.length})
                    </button>
                    {chaptersList.map((ch) => (
                      <button
                        key={ch.id}
                        onClick={() => setSelectedActFilter(selectedActFilter === ch.id ? "all" : ch.id)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${selectedActFilter === ch.id
                            ? "bg-[#7E22CE] text-white font-bold shadow-2xs"
                            : "bg-white text-[#4B5563] hover:text-[#1F2937] border border-[#E7E4E7] hover:border-[#7E22CE]"
                          }`}
                      >
                        <span>{ch.code}:</span>
                        <span className="max-w-[140px] truncate">{ch.name.replace("The ", "").replace(", 1872", "").replace(", 1930", "").replace(", 1932", "").replace(", 2008", "").replace(", 2013", "").replace(", 1881", "")}</span>
                      </button>
                    ))}
                  </div>

                  {/* 4. STREAMLINED CHAPTER DIRECTORY CARDS */}
                  <div className="space-y-3.5">
                    {filteredChapters.map((ch) => {
                      const completedInChapter = (ch.units || []).filter((u) =>
                        completedUnits.includes(`${ch.id}-u${u.unitNumber}`)
                      ).length;
                      const totalInChapter = ch.units?.length || 1;

                      return (
                        <div
                          key={ch.id}
                          className="bg-white rounded-2xl sm:rounded-3xl border border-[#E7E4E7] p-4 sm:p-5 shadow-xs hover:border-[#DDD6FE] transition-all space-y-3"
                        >
                          {/* Chapter Header */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F3F4F6] pb-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="px-2.5 py-0.5 rounded-lg text-xs font-black uppercase tracking-wider bg-[#F3E8FF] text-[#7E22CE] border border-[#DDD6FE] shrink-0">
                                {ch.code}
                              </span>
                              <h3 className="text-sm sm:text-base font-bold text-[#1F2937] leading-snug truncate">
                                {ch.name}
                              </h3>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                {ch.weightage}
                              </span>
                              <span className="text-[11px] text-[#6B7280] font-medium">
                                {completedInChapter}/{totalInChapter} Units Done
                              </span>
                            </div>
                          </div>

                          {/* Brief Description */}
                          <p className="text-xs text-[#6B7280] leading-relaxed line-clamp-2 sm:line-clamp-1">
                            {ch.description}
                          </p>

                          {/* Units List */}
                          {ch.units && ch.units.length > 0 && (
                            <div className="space-y-2 pt-1">
                              {ch.units.map((unit) => {
                                const unitId = `${ch.id}-u${unit.unitNumber}`;
                                const isCompleted = completedUnits.includes(unitId);
                                const isBookmarked = bookmarkedUnits.includes(unitId);
                                const isAccessible = hasActiveCourseAccess || unit.isSample;

                                return (
                                  <div
                                    key={unit.unitNumber}
                                    className="p-3 rounded-xl bg-[#FAF5FF]/30 hover:bg-[#F3E8FF]/40 border border-[#EDE9FE] flex items-center justify-between gap-3 transition-colors group/unit"
                                  >
                                    {/* Left: Completion checkbox + Title + pages */}
                                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                      <button
                                        type="button"
                                        onClick={() => toggleUnitCompleted(unitId, unit.title)}
                                        title={isCompleted ? "Mark Incomplete" : "Mark as Completed"}
                                        className="cursor-pointer text-[#9CA3AF] hover:text-[#7E22CE] transition-colors shrink-0"
                                      >
                                        {isCompleted ? (
                                          <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                                        ) : (
                                          <Square className="w-4 h-4 text-[#D1D5DB]" />
                                        )}
                                      </button>

                                      <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center sm:gap-2">
                                        <span className="text-xs font-semibold text-[#1F2937] truncate">
                                          {unit.title}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[10px] text-[#6B7280] truncate">
                                            • {unit.pages}
                                          </span>
                                          {unit.isSample && (
                                            <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-200">
                                              Free Sample
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Right: Bookmark + Read Action */}
                                    <div className="flex items-center gap-2 shrink-0">
                                      <button
                                        onClick={() => toggleBookmark(unitId)}
                                        title={isBookmarked ? "Remove Bookmark" : "Save Bookmark"}
                                        className={`p-1.5 rounded-lg text-xs cursor-pointer transition-colors ${isBookmarked
                                            ? "text-amber-500 bg-amber-50"
                                            : "text-[#9CA3AF] hover:text-[#1F2937]"
                                          }`}
                                      >
                                        <Bookmark className="w-3.5 h-3.5" />
                                      </button>

                                      {isAccessible ? (
                                        <button
                                          onClick={() => handleOpenPdf(unit.pdfUrl, ch.name, unit.title, unit.isSample)}
                                          className="px-3.5 py-1.5 rounded-xl bg-[#7E22CE] hover:bg-[#6B21A8] text-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                                        >
                                          <BookOpen className="w-3 h-3" />
                                          <span>Read Note</span>
                                        </button>
                                      ) : (
                                        <button
                                          onClick={() => setLockedPrompt({ open: true, courseName: activeCourseName })}
                                          className="px-3.5 py-1.5 rounded-xl bg-[#221D1D] hover:bg-[#383130] text-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                                        >
                                          <Lock className="w-3 h-3 text-[#AED7E9]" />
                                          <span>Unlock</span>
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Full Act Curriculum Package: LDR Charts, Infographics, Practice Questions & Question Bank */}
                          {ch.supplementaryResources && ch.supplementaryResources.length > 0 && (
                            <div className="mt-3 p-3.5 rounded-2xl bg-gradient-to-br from-[#FAF5FF] to-[#F5F3FF] border border-[#DDD6FE] space-y-2.5">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#7E22CE] flex items-center gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5 text-[#7E22CE]" />
                                  Complete Act Package: LDR, Infographics &amp; Practice Questions
                                </span>
                                <span className="text-[10px] text-[#6B7280] font-medium">Included in Codex</span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {ch.supplementaryResources.map((res, rIdx) => {
                                  const isResourceSample = res.isSample || isCaUnlocked || isAdminUser;
                                  return (
                                    <div
                                      key={res.id || rIdx}
                                      className="p-2.5 rounded-xl border border-[#E9D5FF] bg-white hover:border-[#7E22CE] hover:shadow-xs transition-all flex items-center justify-between gap-2"
                                    >
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5">
                                          <span
                                            className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${res.type === "flowchart" || res.type === "ldr"
                                                ? "bg-[#FAF5FF] text-[#7E22CE] border border-[#DDD6FE]"
                                                : res.type === "infographic"
                                                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                                                  : res.type === "practice" || res.type === "qbank"
                                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                                    : "bg-blue-50 text-blue-800 border border-blue-200"
                                              }`}
                                          >
                                            {res.type === "ldr"
                                              ? "LDR Flowchart"
                                              : res.type === "infographic"
                                                ? "Infographics"
                                                : res.type === "qbank"
                                                  ? "Question Bank"
                                                  : res.type === "practice"
                                                    ? "Practice"
                                                    : "Resource"}
                                          </span>
                                          {res.isSample && (
                                            <span className="text-[8px] font-bold text-amber-700 bg-amber-50 px-1 rounded border border-amber-200">
                                              Free
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-xs font-bold text-[#1F2937] truncate mt-1">
                                          {res.title}
                                        </p>
                                        <p className="text-[10px] text-[#6B7280] truncate">
                                          {res.description || res.pages || "Comprehensive Material"}
                                        </p>
                                      </div>
                                      <button
                                        onClick={() => handleOpenPdf(res.pdfUrl, ch.name, res.title, isResourceSample)}
                                        className="px-2.5 py-1.5 rounded-lg bg-[#7E22CE] hover:bg-[#6B21A8] text-white text-[11px] font-bold transition-all shadow-2xs flex items-center gap-1 shrink-0 cursor-pointer"
                                      >
                                        <BookOpen className="w-3 h-3" />
                                        <span>Read</span>
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* 5. ADDITIONAL CODICES / SUPPLEMENTARY MATERIALS (MINIMAL & NEAT) */}
                  {availableProducts.length > 0 && (
                    <div className="space-y-3 pt-4 border-t border-[#E7E4E7]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#7E22CE]" />
                          <h3 className="text-sm sm:text-base font-bold text-[#1F2937]">
                            Additional Codices &amp; Materials ({availableProducts.length})
                          </h3>
                        </div>
                        <span className="text-[11px] text-[#6B7280]">In-Web DRM Encrypted</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {availableProducts.map((prod) => {
                          const isProdUnlocked =
                            isAdminUser ||
                            purchasedBooks.includes(prod.id) ||
                            Boolean(prod._id && purchasedBooks.includes(prod._id)) ||
                            (prod.courseId === "course-ca-foundation" && isCaUnlocked) ||
                            (prod.courseId === "course-cseet" && isCsUnlocked) ||
                            (prod.category?.includes("CA") && isCaUnlocked) ||
                            (prod.category?.includes("CS") && isCsUnlocked);

                          const previewLimit = Number(prod.previewPagesLimit) || 5;
                          const pdfPath = prod.pdfUrl || `/api/pdf/${prod.slug || prod.id}.pdf`;

                          return (
                            <div
                              key={prod.id || prod._id}
                              className="bg-white rounded-2xl border border-[#E7E4E7] p-3.5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between space-y-2.5"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-1 mb-1">
                                  <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[#FAF5FF] text-[#7E22CE] border border-[#DDD6FE]">
                                    {prod.category || "Codex"}
                                  </span>
                                  <span className="text-xs font-bold text-[#1F2937]">
                                    ₹{prod.price || 99}
                                  </span>
                                </div>
                                <h4 className="text-xs sm:text-sm font-bold text-[#1F2937] leading-snug line-clamp-1">
                                  {prod.title}
                                </h4>
                                <p className="text-[11px] text-[#6B7280] line-clamp-1 mt-0.5">
                                  {prod.subtitle || prod.pages || "Comprehensive student study notes"}
                                </p>
                              </div>

                              <div className="pt-2 border-t border-[#F3F4F6] flex items-center justify-between gap-2">
                                <span className="text-[10px] text-[#9CA3AF]">
                                  {prod.pages || `${previewLimit} pgs`}
                                </span>
                                {isProdUnlocked ? (
                                  <button
                                    onClick={() => handleOpenPdf(pdfPath, prod.title, prod.subtitle || "Full Edition", true)}
                                    className="px-3 py-1.5 rounded-lg bg-[#7E22CE] hover:bg-[#6B21A8] text-white text-[11px] font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                                  >
                                    <BookOpen className="w-3 h-3" />
                                    <span>Read</span>
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      addToCart({
                                        id: prod.id,
                                        title: prod.title,
                                        price: prod.price || 99,
                                        originalPrice: prod.originalPrice || 299,
                                        format: "pdf",
                                        category: prod.category || "Digital Codex",
                                        badge: prod.badge || `₹${prod.price || 99}`,
                                      });
                                      setIsCartOpen(true);
                                      setCheckoutStep("details");
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-[#221D1D] hover:bg-[#383130] text-white text-[11px] font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                                  >
                                    <ShoppingBag className="w-3 h-3 text-[#AED7E9]" />
                                    <span>Unlock (₹{prod.price || 99})</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ========================================================================= */}
              {/* TAB 3: SYLLABUS MASTERY RADAR (CHECKLIST & PROGRESS %)                   */}
              {/* ========================================================================= */}
              {false && activeTab === "mastery" && (
                <div className="space-y-6">
                  <div className="bg-white rounded-3xl border border-[#E7E4E7] p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="space-y-1.5 text-center sm:text-left">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#4B8097]">Curriculum Progress</span>
                      <h2 className="text-2xl font-serif font-bold text-[#221D1D]">
                        {activeCourse === "ca" ? "CA Foundation Law Mastery" : "CSEET Business Laws and Management Mastery"}
                      </h2>
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setStreakModalOpen(true)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#005A9C] hover:bg-[#004F8A] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Study Streak Calendar</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 bg-[#F7F7F5] p-4 rounded-2xl border border-[#E7E4E7]">
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="text-[#E7E4E7]"
                            strokeWidth="3.5"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className="text-[#AED7E9]"
                            strokeDasharray={`${masteryPercent}, 100`}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <span className="absolute font-black text-sm text-[#221D1D]">{masteryPercent}%</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#221D1D]">{completedCount} of {totalUnitsCount} Units</p>
                        <p className="text-[10.5px] text-[#77716E]">Completed &amp; Verified</p>
                      </div>
                    </div>
                  </div>

                  {/* ACT-BY-ACT CHECKLIST */}
                  <div className="space-y-3">
                    {chaptersList.map((ch, idx) => {
                      const chUnitIds = ch.units?.map((u) => `${ch.id}-u${u.unitNumber}`) || [`${ch.id}-u1`];
                      const chCompletedCount = chUnitIds.filter((id) => completedUnits.includes(id)).length;
                      const chPercent = Math.round((chCompletedCount / chUnitIds.length) * 100);

                      return (
                        <div key={ch.id} className="bg-white rounded-3xl border border-[#E7E4E7] p-5 shadow-xs space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-2xl bg-[#C4E1EC]/60 text-[#221D1D] border border-[#AED7E9] font-bold text-xs flex items-center justify-center shrink-0">
                                {idx + 1}
                              </div>
                              <div>
                                <h4 className="text-sm font-serif font-bold text-[#221D1D]">{ch.name}</h4>
                                <p className="text-[11px] text-[#77716E]">{ch.code} • Weightage: {ch.weightage}</p>
                              </div>
                            </div>
                            <span className="text-xs font-bold text-[#221D1D] bg-[#AED7E9]/40 px-2.5 py-1 rounded-full border border-[#AED7E9]">
                              {chPercent}% Complete
                            </span>
                          </div>

                          {/* 3 Milestones per Chapter */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#E7E4E7]">
                            <div className="p-2.5 rounded-2xl bg-[#F7F7F5] flex items-center justify-between text-xs text-[#4D433F]">
                              <span className="flex items-center gap-1.5">
                                <BookOpen className="w-3.5 h-3.5 text-[#4B8097]" />
                                <span>Notes Read</span>
                              </span>
                              {chCompletedCount > 0 ? (
                                <CheckCircle2 className="w-4 h-4 text-[#4B8097]" />
                              ) : (
                                <span className="text-[10px] text-[#77716E]">Pending</span>
                              )}
                            </div>

                            <div className="p-2.5 rounded-2xl bg-[#F7F7F5] flex items-center justify-between text-xs text-[#4D433F]">
                              <span className="flex items-center gap-1.5">
                                <Flame className="w-3.5 h-3.5 text-[#C35F3B]" />
                                <span>Case Precedent</span>
                              </span>
                              <span className="text-[10px] text-[#4B8097] font-bold">Practiced</span>
                            </div>

                            <div className="p-2.5 rounded-2xl bg-[#F7F7F5] flex items-center justify-between text-xs text-[#4D433F]">
                              <span className="flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-[#F7892A]" />
                                <span>{ch.mcqCount} MCQs</span>
                              </span>
                              <span className="text-[10px] text-[#4B8097] font-bold">Cleared (90%)</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ========================================================================= */}
              {/* TAB 4: CASE STUDIES (WEEKLY HIGH-YIELD DRILLS)                            */}
              {/* ========================================================================= */}
              {activeTab === "cases" && (
                <div className="space-y-6">
                  <div className="max-w-xl">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#4B8097]">Weekly Feature</span>
                    <h2 className="text-2xl font-serif font-bold text-[#221D1D] mt-1">High-Yield Case Studies</h2>
                    <p className="text-sm text-[#4D433F] mt-1">Master the 4-step answer structure: Monster Monday, Midweek Law Madness &amp; Final Boss Friday.</p>
                  </div>
                  {(liveCases && liveCases.length > 0) ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      {liveCases.map((cs) => (
                        <div key={cs.id || cs._id} className="bg-white rounded-3xl border border-[#E7E4E7] shadow-xs p-5 flex flex-col gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#4B8097] uppercase tracking-wide">{cs.day}</span>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F4C5C0]/40 text-[#C35F3B] border border-[#F4C5C0]">{cs.badge || "Live Case"}</span>
                          </div>
                          <div>
                            <span className="text-[11px] text-[#77716E] block mb-1">{cs.subject}</span>
                            <h3 className="text-sm font-serif font-bold text-[#221D1D] leading-snug">{cs.title}</h3>
                          </div>
                          <div className="p-3 rounded-2xl bg-[#F7F7F5] border border-[#E7E4E7] text-xs text-[#4D433F] leading-relaxed italic flex-1">&ldquo;{cs.scenario}&rdquo;</div>
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#4B8097] block mb-1">Model Answer</span>
                            {hasActiveCourseAccess ? (
                              <p className="text-xs text-[#77716E] leading-relaxed">{cs.modelAnswer}</p>
                            ) : (
                              <div className="relative p-3 rounded-2xl bg-[#F7F7F5] border border-[#E7E4E7] overflow-hidden">
                                <p className="text-xs text-[#77716E] filter blur-[3px] select-none pointer-events-none line-clamp-3">
                                  {cs.modelAnswer}
                                </p>
                                <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex items-center justify-center gap-1.5 p-2 text-center">
                                  <Lock className="w-3.5 h-3.5 text-[#C35F3B]" />
                                  <span className="text-[11px] font-bold text-[#221D1D]">Enrolled Students Only</span>
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="pt-3 border-t border-[#E7E4E7] flex items-center justify-between text-[11px]">
                            <span className="font-mono text-[#77716E]">{cs.precedent || "Direct Statutory Analysis"}</span>
                            {hasActiveCourseAccess ? (
                              <button
                                onClick={() => awardXp(30, `Practiced Case: ${cs.title}`)}
                                className="text-[#4B8097] font-bold hover:underline cursor-pointer"
                              >
                                6/6 Marks (+30 XP)
                              </button>
                            ) : (
                              <button
                                onClick={() => setLockedPrompt({ open: true, courseName: activeCourseName })}
                                className="text-[#C35F3B] font-bold hover:underline cursor-pointer flex items-center gap-1"
                              >
                                <Lock className="w-3 h-3" />
                                <span>Unlock Case Drill</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white rounded-3xl border border-[#E7E4E7] p-12 text-center text-[#64748B] max-w-lg mx-auto">
                      <BookOpen className="w-12 h-12 text-[#94A3B8] mx-auto mb-3" />
                      <h3 className="text-base font-bold text-[#0A192F]">No Weekly Case Studies</h3>
                      <p className="text-xs text-[#64748B] mt-1">There are currently no active weekly case problems published.</p>
                    </div>
                  )}
                </div>
              )}

              {/* ========================================================================= */}
              {/* TAB 5: GOOGLE FORM MCQ TESTS & MOCK DRILLS                                 */}
              {/* ========================================================================= */}
              {activeTab === "mcqtest" && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#4B8097]">Live Examination Desk</span>
                      <h2 className="text-2xl font-serif font-bold text-[#221D1D] mt-0.5">Google Form MCQ Tests &amp; Mock Drills</h2>
                      <p className="text-xs text-[#4D433F] mt-1 max-w-xl">
                        Solve official examination standard chapter quizzes and timed mock tests directly inside the portal with instant feedback and score submissions.
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F7892A]/15 border border-[#F7892A]/40 text-[#221D1D] text-xs font-bold self-start sm:self-auto">
                      <Sparkles className="w-3.5 h-3.5 text-[#F7892A] fill-[#F7892A]" />
                      <span>Earn +50 LawXP per Test Completed</span>
                    </div>
                  </div>

                  {/* TESTS GRID */}
                  {(() => {
                    const filteredTests = liveMcqTests.filter(
                      (t) => t.course === activeCourse || t.course === "both" || !t.course
                    );

                    if (filteredTests.length === 0) {
                      return (
                        <div className="bg-white rounded-3xl border border-[#E7E4E7] p-12 text-center space-y-3 shadow-xs">
                          <div className="w-12 h-12 rounded-2xl bg-[#C4E1EC]/60 text-[#221D1D] border border-[#AED7E9] flex items-center justify-center mx-auto">
                            <Sparkles className="w-6 h-6" />
                          </div>
                          <h3 className="text-sm font-bold text-[#221D1D]">No Tests Scheduled For This Stream Yet</h3>
                          <p className="text-xs text-[#77716E] max-w-sm mx-auto">
                            New weekly mock drills are uploaded regularly by academic administrators.
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {filteredTests.map((test) => (
                          <div
                            key={test.id}
                            className="bg-white rounded-3xl border border-[#E7E4E7] shadow-xs p-6 flex flex-col justify-between hover:shadow-md transition-all space-y-4"
                          >
                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-[#C4E1EC]/60 text-[#221D1D] border border-[#AED7E9]">
                                  {test.subject}
                                </span>
                                <span className="text-[10.5px] font-bold text-[#221D1D] bg-[#AED7E9]/40 px-2.5 py-0.5 rounded-full border border-[#AED7E9] flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-[#4B8097]" /> Ready
                                </span>
                              </div>

                              <h3 className="text-base font-serif font-bold text-[#221D1D] leading-snug">
                                {test.title}
                              </h3>

                              {/* Chips */}
                              <div className="flex items-center gap-2 flex-wrap text-xs">
                                <span className="px-2.5 py-1 rounded-full bg-[#F7F7F5] border border-[#E7E4E7] font-semibold text-[#4D433F]">
                                  📝 {test.questionCount || 30} Questions
                                </span>
                                <span className="px-2.5 py-1 rounded-full bg-[#F7F7F5] border border-[#E7E4E7] font-semibold text-[#4D433F] flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-[#4B8097]" />
                                  <span>{test.duration || 30} Mins</span>
                                </span>
                                <span className="px-2.5 py-1 rounded-full bg-[#F7F7F5] border border-[#E7E4E7] font-semibold text-[#4D433F]">
                                  🎯 {test.totalMarks || 30} Marks
                                </span>
                              </div>

                              {test.instructions && (
                                <p className="text-xs text-[#77716E] bg-[#F7F7F5] p-3 rounded-2xl border border-[#E7E4E7] leading-relaxed">
                                  {test.instructions}
                                </p>
                              )}

                              <div className="flex items-center gap-2 text-[11px] font-semibold text-[#4D433F] pt-1">
                                <Flame className="w-3.5 h-3.5 text-[#F7892A]" />
                                <span>👥 {test.peerAttempts || 89}+ students completed this mock test</span>
                              </div>
                            </div>

                            {/* Action buttons */}
                            <div className="pt-4 border-t border-[#E7E4E7] flex items-center justify-between gap-3">
                              {hasActiveCourseAccess ? (
                                <>
                                  <button
                                    onClick={() => {
                                      setActiveFormModal({
                                        open: true,
                                        url: test.formUrl,
                                        title: test.title,
                                        subject: test.subject,
                                        duration: test.duration || 30,
                                      });
                                      awardXp(50, `Started Google Form Mock Drill: ${test.title} 🏆`);
                                    }}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#BFAFE5] hover:bg-[#A08DC9] text-[#221D1D] text-xs font-bold shadow-xs transition-all cursor-pointer"
                                  >
                                    <Sparkles className="w-4 h-4" />
                                    <span>Take Test (In-Portal)</span>
                                  </button>

                                  {test.formUrl && (
                                    <a
                                      href={test.formUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => awardXp(50, `Launched Form Test: ${test.title}`)}
                                      className="p-2.5 rounded-full bg-[#F7F7F5] hover:bg-[#E7E4E7] text-[#4D433F] hover:text-[#221D1D] transition-colors border border-[#E7E4E7]"
                                      title="Open Google Form in separate tab"
                                    >
                                      <ExternalLink className="w-4 h-4" />
                                    </a>
                                  )}
                                </>
                              ) : (
                                <button
                                  onClick={() => setLockedPrompt({ open: true, courseName: activeCourseName })}
                                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#221D1D] hover:bg-[#383130] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                                >
                                  <Lock className="w-3.5 h-3.5 text-[#AED7E9]" />
                                  <span>Unlock Course to Take Test</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* ========================================================================= */}
              {/* TAB 6: LAST DAY REVISION (LDR FLOWCHARTS & SUMMARY MATRIX)                 */}
              {/* ========================================================================= */}
              {activeTab === "ldr" && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E7E4E7]">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5FF] text-[#7E22CE] text-xs font-bold border border-[#DDD6FE] mb-2">
                        <Workflow className="w-3.5 h-3.5 text-[#9333EA]" />
                        <span>Visual Revision Decision Trees</span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#221D1D] tracking-tight">
                        Exam Revision Flowcharts &amp; Quick Notes
                      </h2>
                      <p className="text-xs sm:text-sm text-[#4D433F] mt-1 max-w-2xl leading-relaxed">
                        High-speed visual recall flowcharts, statutory mind maps, and decision trees curated for the final 36 hours before your law exam (Protected DRM In-Web View).
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF4F8] text-[#1E3A4B] text-xs font-semibold border border-[#C4E1EC] self-start sm:self-auto shrink-0 shadow-2xs">
                      <ShieldCheck className="w-4 h-4 text-[#2B5B70]" />
                      <span>DRM Protected</span>
                    </div>
                  </div>

                  {/* Subject Filter Pills */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {[
                      { id: "all", label: "All Flowcharts" },
                      { id: "partnership", label: "Partnership Act" },
                      { id: "companies", label: "Companies Act" },
                      { id: "soga", label: "Sale of Goods" },
                      { id: "contract", label: "Contract Act" },
                      { id: "llp", label: "LLP & NI Act" },
                      { id: "trends", label: "Exam Trends & PYQ" },
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setLdrFilter(pill.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${ldrFilter === pill.id
                            ? "bg-[#221D1D] text-white shadow-xs font-bold"
                            : "bg-white border border-[#E7E4E7] text-[#4D433F] hover:bg-[#F7F7F5] hover:text-[#221D1D]"
                          }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>

                  {/* Flowchart Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {[
                      {
                        act: "partnership",
                        title: "Indian Partnership Act — Section 6 True Test & Agency Flowchart",
                        desc: "High-speed visual recall flowcharts covering Section 4 essentials, Section 6 True Test (Cox v. Hickman), Section 28 Holding Out, Minor's Rights (Sec 30), and Section 69 Non-Registration disabilities.",
                        url: "/notes/partnership-ldr-charts.pdf",
                        label: "Open Flowcharts",
                        badge: "Partnership Act • Flowchart",
                        badgeColor: "bg-[#FAF5FF] text-[#7E22CE] border-[#DDD6FE]"
                      },
                      {
                        act: "partnership",
                        title: "Indian Partnership Act — Visual Infographics & Dissolution Tree",
                        desc: "Crystal-clear visual infographics illustrating partnership essentials, partner types, mutual agency doctrine, and firm dissolution procedures under Sections 39-44.",
                        url: "/notes/partnership-infographics.pdf",
                        label: "Open Infographics",
                        badge: "Partnership Act • Infographics",
                        badgeColor: "bg-amber-50 text-amber-800 border-amber-200"
                      },
                      {
                        act: "companies",
                        title: "The Companies Act — Corporate Veil & Indoor Management Decision Tree",
                        desc: "Salomon v. Salomon case, exceptions to corporate veil, Doctrine of Ultra Vires, and Turquand's Rule indoor management exception diagram.",
                        url: "/notes/Indian_Contract_Act_LDR_Flowchart Book.pdf",
                        label: "Open Decision Tree",
                        badge: "Companies Act • Decision Tree",
                        badgeColor: "bg-[#BFAFE5]/40 text-[#221D1D] border-[#BFAFE5]"
                      },
                      {
                        act: "soga",
                        title: "The Sale of Goods Act — Section 16 Condition & Warranty Flowchart",
                        desc: "Caveat Emptor baseline rule, Priest v. Last fitness exception tree, merchantable quality, and Section 54 Unpaid Seller Resale rules.",
                        url: "/notes/SOGA Unit 2.pdf",
                        label: "Open Flowchart",
                        badge: "Sale of Goods • Flowchart",
                        badgeColor: "bg-[#F7892A]/15 text-[#221D1D] border-[#F7892A]/40"
                      },
                      {
                        act: "contract",
                        title: "The Indian Contract Act — Offer, Acceptance & Consideration Matrix",
                        desc: "Postal communication timeline, Section 25 exceptions (natural love & affection), lawful consideration flowchart, and Chinnaya v. Ramayya privity tree.",
                        url: "/notes/Indian_Contract_Act_LDR_Flowchart Book.pdf",
                        label: "Open Checklist & Tree",
                        badge: "Contract Act • Flowchart",
                        badgeColor: "bg-[#F4C5C0]/40 text-[#C35F3B] border-[#F4C5C0]"
                      },
                      {
                        act: "llp",
                        title: "The Limited Liability Partnership Act — Incorporation & Partner Flowchart",
                        desc: "Statutory flow diagram for LLP incorporation, DPIN requirements, Section 31 whistleblowing protection, and partner cessation rules.",
                        url: "/notes/LDR_Flowchart_Book.pdf",
                        label: "Open Flowchart",
                        badge: "LLP Act • Flowchart",
                        badgeColor: "bg-emerald-50 text-emerald-800 border-emerald-200"
                      },
                      {
                        act: "llp",
                        title: "The Negotiable Instruments Act — Cheque Bounce & Dishonour Flowchart",
                        desc: "Promissory Note vs Bill vs Cheque matrix, Section 9 Holder in Due Course privileges, and Section 138 cheque bounce statutory timeline flowchart.",
                        url: "/notes/Partnership LDR Charts.pdf",
                        label: "Open Flowchart",
                        badge: "NI Act • Flowchart",
                        badgeColor: "bg-cyan-50 text-cyan-800 border-cyan-200"
                      },
                      {
                        act: "trends",
                        title: "Smart Revision Question Bank — High-Yield Decision Charts",
                        desc: "Fact-pattern to statutory provision identifier charts. Step-by-step problem solving framework for ICAI examination questions.",
                        url: "/notes/smart-revision-question-bank-part-1.pdf",
                        label: "Open Case Maps",
                        badge: "Case Maps • Step Marking",
                        badgeColor: "bg-purple-50 text-purple-800 border-purple-200"
                      },
                      {
                        act: "trends",
                        title: "September 2026 Examination Trend Blueprint & Marking Scheme",
                        desc: "In-depth chapter weightage trends, recurring question patterns, and 1.5-day revision timetable allocation for Paper 2.",
                        url: "/notes/september-2026-paper-analysis.pdf",
                        label: "Open Exam Blueprint",
                        badge: "PYQ Trend Blueprint",
                        badgeColor: "bg-blue-50 text-blue-800 border-blue-200"
                      },
                    ]
                      .filter((item) => ldrFilter === "all" || item.act === ldrFilter)
                      .map((item, idx) => (
                        <div key={idx} className="bg-white rounded-3xl border border-[#E7E4E7] shadow-xs p-5 space-y-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${item.badgeColor}`}>{item.badge}</div>
                              <div className="flex items-center gap-1 text-[10px] text-[#77716E] font-medium">
                                <Lock className="w-3 h-3 text-[#4B8097]" />
                                <span>DRM Protected</span>
                              </div>
                            </div>
                            <h3 className="text-sm font-serif font-bold text-[#221D1D]">{item.title}</h3>
                            <p className="text-xs text-[#4D433F] leading-relaxed mt-1">{item.desc}</p>
                          </div>
                          <div className="pt-2">
                            {hasActiveCourseAccess ? (
                              <button
                                onClick={() => handleOpenPdf(item.url, item.title, "LDR Quick Deck")}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#BFAFE5] hover:bg-[#A08DC9] text-[#221D1D] text-xs font-bold transition-all cursor-pointer shadow-xs"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>{item.label} (Secure Reader)</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => setLockedPrompt({ open: true, courseName: activeCourseName })}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#221D1D] hover:bg-[#383130] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                              >
                                <Lock className="w-3.5 h-3.5 text-[#AED7E9]" />
                                <span>Unlock LDR Flowchart</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

            </>
          )}

        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR (MATCHING SVG SPEC: HOME / COURSES / BOOKMARKS / PROGRESS / PROFILE) */}
      <StudentMobileBottomNav
        activeTab={
          activeTab === "home"
            ? "home"
            : activeTab === "courses" || activeTab === "chapters"
              ? "courses"
              : activeTab === "bookmarks"
                ? "bookmarks"
                : activeTab === "progress" || activeTab === "mastery"
                  ? "progress"
                  : "home"
        }
        onChangeTab={(tab) => {
          if (tab === "home") setActiveTab("home");
          else if (tab === "courses") setActiveTab("courses");
          else if (tab === "bookmarks") setActiveTab("bookmarks");
          else if (tab === "progress") setActiveTab("progress");
          else if (tab === "profile") setProfileModalOpen(true);
        }}
        onOpenProfile={() => setProfileModalOpen(true)}
      />

      {/* ========================================================================= */}
      {/* MODALS & OVERLAYS                                                         */}
      {/* ========================================================================= */}

      {/* 1. BADGES & XP PROGRESSION MODAL (HIDDEN IN UI) */}
      {false && badgesModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#221D1D]/50 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-[#E7E4E7]">
            <div className="flex items-center justify-between border-b border-[#E7E4E7] pb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#F7892A]" />
                <h3 className="text-base font-serif font-bold text-[#221D1D]">LawXP &amp; Milestone Badges</h3>
              </div>
              <button onClick={() => setBadgesModalOpen(false)} className="text-[#77716E] hover:text-[#221D1D]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#AED7E9] text-[#221D1D] space-y-2 border border-[#98C5D8]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#4D433F]">Current Rank</span>
                <span className="text-xs font-bold bg-white/60 px-2.5 py-0.5 rounded-full text-[#221D1D]">{lawXp} LawXP</span>
              </div>
              <h4 className="text-lg font-serif font-bold text-[#221D1D]">Level {levelInfo.level}: {levelInfo.title}</h4>
              <div className="w-full bg-white/60 rounded-full h-2 overflow-hidden">
                <div className="bg-[#BFAFE5] h-full rounded-full" style={{ width: `${levelInfo.progress}%` }} />
              </div>
              <p className="text-[11px] text-[#4D433F] font-medium">
                Earn {levelInfo.nextXp - lawXp} more XP to unlock the next title.
              </p>
            </div>

            {/* Badges Grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { name: "Novice Advocate", tier: "3-Day Streak", unlocked: streak >= 3, icon: "🥉", xp: "+50 XP" },
                { name: "Statutory Master", tier: "7-Day Streak", unlocked: streak >= 7, icon: "⚡", xp: "+100 XP" },
                { name: "Precedent Shield", tier: "14-Day Streak", unlocked: streak >= 14, icon: "🛡️", xp: "+250 XP" },
                { name: "Bar Council Jurist", tier: "30-Day Streak", unlocked: streak >= 30, icon: "👑", xp: "+500 XP" },
              ].map((badge, bIdx) => (
                <div
                  key={bIdx}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${badge.unlocked ? "bg-[#AED7E9]/40 border-[#AED7E9] text-[#221D1D]" : "bg-[#F7F7F5] border-[#E7E4E7] text-[#77716E] opacity-70"
                    }`}
                >
                  <div className="text-2xl">{badge.icon}</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold truncate">{badge.name}</p>
                    <p className="text-[10px] leading-tight text-[#77716E]">{badge.tier}</p>
                    <span className="text-[9px] font-bold text-[#4B8097]">{badge.xp}</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setBadgesModalOpen(false)}
              className="w-full py-2.5 rounded-full bg-[#BFAFE5] hover:bg-[#A08DC9] text-[#221D1D] text-xs font-bold transition-all cursor-pointer"
            >
              Continue Learning
            </button>
          </div>
        </div>
      )}

      <EnhancedSampleChapterModal
        isOpen={sampleModalOpen}
        onClose={() => setSampleModalOpen(false)}
        bookTitle={sampleBookTitle}
        bookId={sampleBookId}
        bookPrice={99}
      />

      <SecurePdfReader
        isOpen={pdfViewer.open}
        onClose={() => setPdfViewer((prev) => ({ ...prev, open: false }))}
        pdfUrl={pdfViewer.url}
        title={pdfViewer.title}
        previewPagesLimit={pdfViewer.previewPagesLimit}
        isPurchased={pdfViewer.isPurchased}
        price={pdfViewer.price}
        onBuy={pdfViewer.onBuy}
        studentName={studentName}
        studentRoll={studentProfile.student_id}
      />

      <StudentProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        onProfileUpdated={(updated) => {
          setStudentName(updated.name);
          setStudentProfile(updated);
        }}
        streak={streak}
      />

      <StreakCalendarModal
        isOpen={streakModalOpen}
        onClose={() => setStreakModalOpen(false)}
        streak={streak}
        longestStreak={longestStreak}
        onStreakUpdate={(newStreak) => setStreak(newStreak)}
      />

      {/* 5. GOOGLE FORM IN-PORTAL TEST TAKING MODAL */}
      {activeFormModal?.open && (
        <div className="fixed inset-0 z-50 bg-[#221D1D]/50 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-4xl w-full h-[90vh] shadow-2xl border border-[#E7E4E7] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-3.5 sm:px-5 py-2.5 sm:py-3.5 border-b border-[#E7E4E7] flex items-center justify-between gap-2.5 bg-[#F7F7F5]">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-[#C4E1EC]/60 text-[#221D1D] border border-[#AED7E9] flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#4B8097]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-serif font-bold text-[#221D1D] truncate">{activeFormModal.title}</h3>
                  <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] text-[#77716E] mt-0.5">
                    <span className="font-semibold text-[#4B8097] truncate">{activeFormModal.subject}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-mono text-[#4D433F] shrink-0">
                      <Clock className="w-3 h-3 text-[#4B8097]" />
                      {activeFormModal.duration} Mins
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {activeFormModal.url && (
                  <a
                    href={activeFormModal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-white border border-[#E7E4E7] text-[#221D1D] hover:bg-[#F7F7F5] text-[11px] sm:text-xs font-semibold flex items-center gap-1 shadow-xs transition-colors"
                  >
                    <span>Full Screen</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <button
                  onClick={() => setActiveFormModal(null)}
                  className="p-1 sm:p-1.5 rounded-lg sm:rounded-xl text-[#77716E] hover:text-[#221D1D] hover:bg-[#E7E4E7] transition-colors cursor-pointer"
                  title="Close Test"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>

            {/* Modal Frame Body */}
            <div className="flex-1 w-full bg-[#F7F7F5] relative">
              {activeFormModal.url ? (
                <iframe
                  src={
                    activeFormModal.url.includes("embedded=true")
                      ? activeFormModal.url
                      : `${activeFormModal.url}?embedded=true`
                  }
                  className="w-full h-full border-none"
                  title={activeFormModal.title}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-[#77716E] p-4 sm:p-6 text-center">
                  <p className="text-xs font-semibold">Test link is not configured properly.</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 border-t border-[#E7E4E7] flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs bg-white">
              <div className="flex items-center gap-1.5 sm:gap-2 text-[#4D433F] font-medium text-[11px] sm:text-xs text-center sm:text-left">
                <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F7892A] shrink-0" />
                <span>Submit your answers inside Google Form above, then click Finish.</span>
              </div>
              <button
                onClick={() => {
                  setActiveFormModal(null);
                  awardXp(20, `Completed Test Review: ${activeFormModal.title}`);
                }}
                className="w-full sm:w-auto px-5 py-2 rounded-full bg-[#BFAFE5] hover:bg-[#A08DC9] text-[#221D1D] font-bold text-xs shadow-xs cursor-pointer text-center"
              >
                Finish &amp; Close Test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. COURSE PURCHASE & ACCESS CONTROL PROMPT MODAL */}
      {lockedPrompt?.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#221D1D]/60 backdrop-blur-xs p-3 xs:p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 xs:p-6 shadow-2xl space-y-3.5 sm:space-y-5 border border-[#E7E4E7] relative max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setLockedPrompt(null)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 p-1.5 rounded-full text-[#77716E] hover:text-[#221D1D] hover:bg-[#F7F7F5] transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#F4C5C0] text-[#C35F3B] flex items-center justify-center shrink-0 shadow-xs">
                <Lock className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#C35F3B]">
                  Course Enrollment Required
                </span>
                <h3 className="text-base sm:text-lg font-serif font-bold text-[#221D1D]">
                  Unlock {lockedPrompt.courseName}
                </h3>
              </div>
            </div>

            <p className="text-xs text-[#4D433F] leading-relaxed">
              This unit note, case study model answer, mock test, or revision flowchart requires an active <strong>{lockedPrompt.courseName}</strong> enrollment pass. Enrolling unlocks all content instantly in your dashboard.
            </p>

            {/* Course Value Props Box */}
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[#F7F7F5] border border-[#E7E4E7] space-y-2 sm:space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] sm:text-xs font-bold text-[#221D1D]">Included with Your Pass:</span>
                <span className="text-[11px] sm:text-xs font-bold text-[#4B8097]">Launch Special @ ₹99/mo</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 pt-1 text-xs text-[#4D433F]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4B8097] shrink-0" />
                  <span>Full Codified Notes (All Chapters)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4B8097] shrink-0" />
                  <span>In-Web DRM Protected Reader</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4B8097] shrink-0" />
                  <span>Weekly High-Yield Case Studies</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4B8097] shrink-0" />
                  <span>Timed Google Form MCQ Mock Drills</span>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4B8097] shrink-0" />
                  <span>1.5-Day Last Day Revision Flowchart Deck</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              {activeCourse === "cs" ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-3 sm:py-3.5 rounded-full bg-[#F1F5F9] text-[#94A3B8] text-xs font-bold border border-[#E2E8F0] flex items-center justify-center gap-2 cursor-not-allowed"
                >
                  <Clock className="w-4 h-4" />
                  <span>CSEET Pass — Coming Soon</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setLockedPrompt(null);
                    handleBuyCourse(activeCourse);
                  }}
                  className="w-full py-3 sm:py-3.5 rounded-full bg-[#221D1D] hover:bg-[#383130] text-white text-xs font-bold shadow-md hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-[#AED7E9]" />
                  <span>Buy {lockedPrompt.courseName} Pass — ₹99/mo</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 7. VERIFIABLE ACADEMIC CERTIFICATE MODAL */}
      {certificateModal?.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#221D1D]/70 backdrop-blur-xs p-2.5 sm:p-6 overflow-y-auto animate-in fade-in">
          <div className="relative bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full p-3.5 xs:p-4 sm:p-8 shadow-2xl border border-[#E7E4E7] space-y-4 sm:space-y-6 my-auto max-h-[94vh] overflow-y-auto">
            {/* Modal Header & Controls */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E4E7] print:hidden gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="p-1.5 rounded-lg bg-[#FAF5FF] text-[#7E22CE] border border-[#DDD6FE] shrink-0">
                  <Award className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-bold text-[#221D1D] truncate">Official Certificate Viewer</h3>
                  <p className="text-[10px] sm:text-[11px] text-[#77716E] truncate">Cryptographically signed credential</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#221D1D] hover:bg-[#383130] text-white text-[11px] sm:text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                  title="Print or Save as PDF"
                >
                  <Printer className="w-3.5 h-3.5 text-[#AED7E9]" />
                  <span className="hidden xs:inline">Print / Save as PDF</span>
                  <span className="xs:hidden">Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCertificateModal(null)}
                  className="p-1.5 rounded-full text-[#77716E] hover:text-[#221D1D] hover:bg-[#F7F7F5] transition cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>

            {/* Printable Certificate Parchment Container */}
            <div className="relative bg-[#FDFAF5] rounded-2xl border-4 border-[#221D1D] p-6 sm:p-10 shadow-inner overflow-hidden text-center text-[#221D1D]">
              {/* Corner Ornaments */}
              <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-[#BFAFE5]" />
              <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-[#BFAFE5]" />
              <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-[#BFAFE5]" />
              <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-[#BFAFE5]" />

              {/* Watermark Crest */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
                <span className="text-9xl font-serif font-black tracking-widest text-[#221D1D]">TLK</span>
              </div>

              {/* Certificate Inner Content */}
              <div className="relative z-10 space-y-5">
                {/* Brand & Crest */}
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#BFAFE5]/20 border border-[#BFAFE5]/50 text-[#221D1D] text-[10px] font-bold uppercase tracking-widest">
                    <ShieldCheck className="w-3 h-3 text-[#7E22CE]" />
                    <span>The Law Kaksha • Institute of Legal &amp; Commercial Pedagogy</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-wide text-[#221D1D] pt-2">
                    CERTIFICATE OF ACADEMIC EXCELLENCE
                  </h1>
                  <p className="text-xs uppercase tracking-widest text-[#77716E] font-semibold">
                    Statutory Law &amp; Jurisprudence Mastery
                  </p>
                </div>

                <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-[#221D1D] to-transparent mx-auto my-2" />

                {/* Recipient Details */}
                <div className="space-y-1">
                  <p className="text-xs italic text-[#77716E]">This is to certify that</p>
                  <p className="text-2xl sm:text-3xl font-serif font-bold text-[#221D1D] tracking-wide underline decoration-[#BFAFE5] decoration-2 underline-offset-8">
                    {certificateModal.studentName}
                  </p>
                </div>

                {/* Achievement Narrative */}
                <p className="text-xs text-[#4D433F] max-w-xl mx-auto leading-relaxed pt-2">
                  has demonstrated exemplary diligence, academic rigor, and statutory proficiency by successfully completing <strong className="text-[#221D1D]">100% of the prescribed curriculum</strong>, case analyses, and examination simulations under an active institutional enrollment pass in:
                </p>

                {/* Course Name Highlight */}
                <div className="py-2.5 px-6 rounded-xl bg-white/80 border border-[#E7E4E7] shadow-2xs max-w-lg mx-auto">
                  <h2 className="text-base sm:text-lg font-serif font-bold text-[#221D1D]">
                    {certificateModal.title}
                  </h2>
                </div>

                {/* Credential Seal, Date & Signatures Grid */}
                <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end border-t border-[#E7E4E7]/70">
                  {/* Left: Verification & Code */}
                  <div className="text-left space-y-1">
                    <span className="text-[10px] uppercase font-bold text-[#77716E] tracking-wider block">
                      Credential ID
                    </span>
                    <span className="text-xs font-mono font-bold text-[#221D1D] bg-white px-2 py-0.5 rounded border border-[#E7E4E7] inline-block">
                      {certificateModal.code}
                    </span>
                    <span className="text-[10px] text-[#77716E] block">
                      Issued: {certificateModal.issueDate}
                    </span>
                  </div>

                  {/* Center: Gold Circular Accreditation Seal */}
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FEF08A] via-[#FDE047] to-[#CA8A04] p-0.5 shadow-md flex items-center justify-center">
                      <div className="w-full h-full rounded-full border-2 border-dashed border-[#854D0E] flex flex-col items-center justify-center text-center p-1">
                        <Award className="w-5 h-5 text-[#854D0E]" />
                        <span className="text-[8px] font-black uppercase text-[#854D0E] leading-tight">100% Verified</span>
                      </div>
                    </div>
                    <span className="text-[9px] uppercase font-bold text-[#77716E] mt-1 tracking-wider">Official Ledger Seal</span>
                  </div>

                  {/* Right: Academic Signature */}
                  <div className="text-right space-y-1">
                    <div className="font-serif italic text-base text-[#221D1D] select-none">
                      Nirvanaa Studios
                    </div>
                    <div className="w-28 h-px bg-[#221D1D] ml-auto" />
                    <span className="text-[10px] font-bold text-[#77716E] block uppercase tracking-wider">
                      Academic Directorate
                    </span>
                    <span className="text-[9px] text-[#77716E] block">The Law Kaksha</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 print:hidden">
              <div className="flex items-center gap-2 text-xs text-[#77716E]">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Digitally issued &amp; permanently recorded on The Law Kaksha student directory</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined" && navigator?.clipboard) {
                      navigator.clipboard.writeText(`https://thelawkaksha.com/verify?cred=${certificateModal.code}`);
                      alert(`Verification URL copied: https://thelawkaksha.com/verify?cred=${certificateModal.code}`);
                    }
                  }}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-full border border-[#E7E4E7] bg-white hover:bg-[#F7F7F5] text-xs font-bold text-[#221D1D] transition cursor-pointer"
                >
                  Copy Verification Link
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 sm:flex-none px-5 py-2 rounded-full bg-[#BFAFE5] hover:bg-[#A08DC9] text-xs font-bold text-[#221D1D] transition cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download / Print</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
