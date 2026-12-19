"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  Download,
  UserPlus,
  Search,
  Eye,
  RotateCcw,
  Edit3,
  Trash2,
  Smartphone,
  BookOpen,
  Lock,
  Unlock,
  Mail,
  Phone,
  Calendar,
  GraduationCap,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from "lucide-react";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminCard,
  AdminSearchBar,
  AdminBadge,
  AdminButton,
  AdminIconButton,
  AdminEmptyState,
  AdminModal,
} from "@/components/admin/ui";
import type { DashboardOrderRecord } from "./AdminDashboardOverview";

export interface StudentRecordItem {
  id: string;
  student_id: string;
  name: string;
  email: string;
  phone: string;
  target_exam: string;
  is_active: boolean;
  drm_access: boolean;
  enrolled_books: string[];
  joined_date: string;
  has_active_purchase?: boolean;
  latest_purchase_date?: string;
  course_access_status?: "active" | "expired" | "none";
  expires_at?: string | null;
  course_expiry_date?: string;
  days_remaining?: number | null;
  has_renewed?: boolean;
  renewal_count?: number;
  last_renewed_at?: string;
  updatedAt?: string;
  createdAt?: string;
  created_at?: string;
  lastActiveAt?: string;
  unlockedItemIds?: string[];
  activeDeviceId?: string;
  activeDeviceName?: string;
}

export interface StudentSubscriptionItem {
  id: string;
  studentName: string;
  studentRoll: string;
  email: string;
  phone: string;
  item: string;
  targetExam: string;
  amount: string;
  date: string;
  paymentMode: string;
  accessStatus: "Active" | "Pending" | "Revoked" | "Expired";
  expires_at?: string;
  expiryDate?: string;
  daysRemaining?: number;
  is_renewal?: boolean;
  renewal_count?: number;
  last_renewed_at?: string;
}

export interface AdminStudentsTabProps {
  students: StudentRecordItem[];
  subscriptions: StudentSubscriptionItem[];
  orders: DashboardOrderRecord[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  accessFilter: "all" | "active" | "blocked";
  onAccessFilterChange: (f: "all" | "active" | "blocked") => void;
  onAddStudent: () => void;
  onEditStudent: (std: StudentRecordItem) => void;
  onToggleDrm: (std: StudentRecordItem) => Promise<void> | void;
  onResetDevice: (std: StudentRecordItem) => Promise<boolean>;
  onDeleteStudent: (std: StudentRecordItem) => Promise<void>;
  onRefreshStudents: () => Promise<void>;
  onExportCsv: () => void;
  onNavigateTab: (tab: string) => void;
}

type SortOption = "priority" | "newest" | "oldest";
type AccountFilter = "all" | "active" | "inactive";
type PassFilter = "all" | "active_pass" | "expired" | "renewed" | "not_renewed";

const PAGE_SIZE = 10;

function getInitials(name?: string): string {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getStudentTimestamp(std: StudentRecordItem, sub?: StudentSubscriptionItem): number {
  const candidates = [std.createdAt, std.created_at, std.updatedAt, std.lastActiveAt, std.joined_date];
  for (const raw of candidates) {
    if (!raw) continue;
    const t = Date.parse(String(raw));
    if (!Number.isNaN(t)) return t;
  }
  if (sub?.date) {
    const t = Date.parse(sub.date);
    if (!Number.isNaN(t)) return t;
  }
  return 0;
}

function formatRegistrationDate(std: StudentRecordItem): string {
  const raw = std.createdAt || std.created_at || std.joined_date;
  if (!raw) return "—";
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }
  return String(raw);
}

export function AdminStudentsTab({
  students,
  subscriptions,
  orders,
  searchQuery,
  onSearchChange,
  accessFilter,
  onAccessFilterChange,
  onAddStudent,
  onEditStudent,
  onToggleDrm,
  onResetDevice,
  onDeleteStudent,
  onRefreshStudents,
  onExportCsv,
  onNavigateTab,
}: AdminStudentsTabProps) {
  const [accountFilter, setAccountFilter] = useState<AccountFilter>("all");
  const [passFilter, setPassFilter] = useState<PassFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("priority");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [confirmResetStudent, setConfirmResetStudent] = useState<StudentRecordItem | null>(null);
  const [confirmDeleteStudent, setConfirmDeleteStudent] = useState<StudentRecordItem | null>(null);
  const [isActionLoading, setIsActionLoading] = useState<boolean>(false);

  // Keep selected student synced if students array updates (e.g. DRM toggle or device reset)
  const selectedStudent = useMemo(
    () => (selectedStudentId ? students.find((s) => s.id === selectedStudentId) || null : null),
    [selectedStudentId, students]
  );

  // Compute authoritative course pass, expiry, and renewal metadata for a student
  const getStudentPassInfo = (std: StudentRecordItem) => {
    const email = std.email?.toLowerCase() || "";
    const matchingSub = email
      ? subscriptions.find((s) => s.email?.toLowerCase() === email)
      : undefined;
    const stdOrders = email
      ? orders.filter((o) => {
          const ordEmail = (o.personal_details?.email || o.user_email || "").toLowerCase();
          return ordEmail === email && (o.status === "paid" || o.status === "COMPLETED");
        })
      : [];

    const courses =
      std.enrolled_books && std.enrolled_books.length > 0
        ? std.enrolled_books
        : matchingSub?.item
        ? [matchingSub.item]
        : std.unlockedItemIds && std.unlockedItemIds.length > 0
        ? ["CA Foundation Paper 2: Business Laws"]
        : [];

    const hasCourse = Boolean(
      courses.length > 0 || matchingSub || stdOrders.length > 0 || std.course_access_status === "expired" || std.course_access_status === "active"
    );

    const rawExpiry = std.expires_at || matchingSub?.expires_at || null;
    let expiryLabel = std.course_expiry_date || matchingSub?.expiryDate || "";
    let daysRemaining: number | null =
      typeof std.days_remaining === "number"
        ? std.days_remaining
        : typeof matchingSub?.daysRemaining === "number"
        ? matchingSub.daysRemaining
        : null;

    let passStatus: "active" | "expiring" | "expired" | "none" = "none";
    if (hasCourse) {
      if (std.course_access_status === "expired" || matchingSub?.accessStatus === "Expired") {
        passStatus = "expired";
      } else if (rawExpiry) {
        const expMs = Date.parse(String(rawExpiry));
        if (!Number.isNaN(expMs)) {
          const diff = expMs - Date.now();
          daysRemaining = diff <= 0 ? 0 : Math.ceil(diff / 86400000);
          expiryLabel =
            expiryLabel ||
            new Date(expMs).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });
          passStatus = diff <= 0 ? "expired" : daysRemaining <= 5 ? "expiring" : "active";
        } else {
          passStatus = "active";
        }
      } else {
        passStatus = matchingSub?.accessStatus === "Revoked" ? "expired" : "active";
      }
    }

    const renewalCount = Math.max(
      Number(std.renewal_count || 0),
      Number(matchingSub?.renewal_count || 0),
      stdOrders.filter((o) => Boolean((o as { is_renewal?: boolean }).is_renewal)).length,
      stdOrders.length > 1 ? stdOrders.length - 1 : 0
    );
    const hasRenewed = Boolean(
      std.has_renewed ||
        matchingSub?.is_renewal ||
        renewalCount > 0 ||
        stdOrders.some((o) => Boolean((o as { is_renewal?: boolean }).is_renewal))
    );
    const isNotRenewed = passStatus === "expired" && !hasRenewed;

    return {
      courses,
      matchingSub,
      passStatus,
      expiryLabel,
      daysRemaining,
      hasRenewed,
      renewalCount,
      isNotRenewed,
    };
  };

  // Real statistics (including expired / renewed / not-renewed pass counts)
  const stats = useMemo(() => {
    const total = students.length;
    const activeAccounts = students.filter((s) => s.is_active !== false).length;
    const activeAccess = students.filter((s) => Boolean(s.drm_access)).length;
    const restrictedAccess = students.filter((s) => !s.drm_access).length;

    let activePass = 0;
    let expiredPass = 0;
    let renewedCount = 0;
    let notRenewedCount = 0;
    for (const std of students) {
      const info = getStudentPassInfo(std);
      if (info.passStatus === "active" || info.passStatus === "expiring") activePass++;
      if (info.passStatus === "expired") expiredPass++;
      if (info.hasRenewed) renewedCount++;
      if (info.isNotRenewed) notRenewedCount++;
    }

    return { total, activeAccounts, activeAccess, restrictedAccess, activePass, expiredPass, renewedCount, notRenewedCount };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [students, subscriptions, orders]);

  // Filtering & sorting
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = students.filter((std) => {
      const matchesSearch =
        !q ||
        std.name?.toLowerCase().includes(q) ||
        std.student_id?.toLowerCase().includes(q) ||
        std.email?.toLowerCase().includes(q) ||
        std.phone?.toLowerCase().includes(q) ||
        std.target_exam?.toLowerCase().includes(q);

      const matchesAccount =
        accountFilter === "all" ||
        (accountFilter === "active" && std.is_active !== false) ||
        (accountFilter === "inactive" && std.is_active === false);

      const matchesAccess =
        accessFilter === "all" ||
        (accessFilter === "active" && Boolean(std.drm_access)) ||
        (accessFilter === "blocked" && !std.drm_access);

      const passInfo = getStudentPassInfo(std);
      const matchesPass =
        passFilter === "all" ||
        (passFilter === "active_pass" && (passInfo.passStatus === "active" || passInfo.passStatus === "expiring")) ||
        (passFilter === "expired" && passInfo.passStatus === "expired") ||
        (passFilter === "renewed" && passInfo.hasRenewed) ||
        (passFilter === "not_renewed" && passInfo.isNotRenewed);

      return matchesSearch && matchesAccount && matchesAccess && matchesPass;
    });

    return [...filtered].sort((a, b) => {
      const subA = subscriptions.find((s) => s.email?.toLowerCase() === a.email?.toLowerCase());
      const subB = subscriptions.find((s) => s.email?.toLowerCase() === b.email?.toLowerCase());

      if (sortBy === "newest") {
        return getStudentTimestamp(b, subB) - getStudentTimestamp(a, subA);
      }
      if (sortBy === "oldest") {
        return getStudentTimestamp(a, subA) - getStudentTimestamp(b, subB);
      }

      // Default priority sort: course buyers on top, then latest activity descending
      const hasCourseA = Boolean(
        (a.enrolled_books && a.enrolled_books.length > 0) ||
          subA ||
          (a.unlockedItemIds && a.unlockedItemIds.length > 0) ||
          a.has_active_purchase
      );
      const hasCourseB = Boolean(
        (b.enrolled_books && b.enrolled_books.length > 0) ||
          subB ||
          (b.unlockedItemIds && b.unlockedItemIds.length > 0) ||
          b.has_active_purchase
      );
      if (hasCourseA && !hasCourseB) return -1;
      if (!hasCourseA && hasCourseB) return 1;

      const timeA = Math.max(
        getStudentTimestamp(a, subA),
        a.updatedAt ? Date.parse(a.updatedAt) || 0 : 0
      );
      const timeB = Math.max(
        getStudentTimestamp(b, subB),
        b.updatedAt ? Date.parse(b.updatedAt) || 0 : 0
      );
      return timeB - timeA;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [students, subscriptions, orders, searchQuery, accountFilter, accessFilter, passFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, accountFilter, accessFilter, passFilter, sortBy]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, currentPage]);

  const getStudentCourses = (std: StudentRecordItem) => {
    const matchingSub = subscriptions.find(
      (s) => s.email?.toLowerCase() === std.email?.toLowerCase()
    );
    const courses =
      std.enrolled_books && std.enrolled_books.length > 0
        ? std.enrolled_books
        : matchingSub?.item
        ? [matchingSub.item]
        : std.unlockedItemIds && std.unlockedItemIds.length > 0
        ? ["CA Foundation Paper 2: Business Laws"]
        : [];
    return { courses, matchingSub };
  };

  const handleRefreshClick = async () => {
    setIsRefreshing(true);
    try {
      await onRefreshStudents();
    } finally {
      setIsRefreshing(false);
    }
  };

  // Matched subscriptions & orders for the selected profile modal
  const selectedStudentSubs = useMemo(() => {
    if (!selectedStudent) return [];
    const email = selectedStudent.email?.toLowerCase();
    return subscriptions.filter((s) => s.email?.toLowerCase() === email);
  }, [selectedStudent, subscriptions]);

  const selectedStudentOrders = useMemo(() => {
    if (!selectedStudent) return [];
    const email = selectedStudent.email?.toLowerCase();
    return orders.filter((o) => {
      const ordEmail = (o.personal_details?.email || o.user_email || "").toLowerCase();
      return Boolean(email && ordEmail === email);
    });
  }, [selectedStudent, orders]);

  return (
    <div className="space-y-6">
      {/* 1. STUDENTS PAGE HEADER */}
      <AdminPageHeader
        title="Students Management"
        subtitle="Manage student profiles, course access and account activity."
        actions={
          <>
            <AdminButton
              variant="secondary"
              size="sm"
              loading={isRefreshing}
              onClick={handleRefreshClick}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh
            </AdminButton>
            <AdminButton
              variant="secondary"
              size="sm"
              onClick={onExportCsv}
              leftIcon={<Download className="w-3.5 h-3.5 text-[var(--lk-admin-primary)]" />}
            >
              Export CSV
            </AdminButton>
            <AdminButton
              variant="primary"
              size="sm"
              onClick={onAddStudent}
              leftIcon={<UserPlus className="w-3.5 h-3.5" />}
            >
              Add New Student
            </AdminButton>
          </>
        }
      />

      {/* 2. FOUR STUDENT STATISTICS CARDS */}
      <div className="lk-admin-kpi-grid">
        <AdminStatCard
          label="Total Students"
          value={stats.total.toLocaleString("en-IN")}
          icon={<Users className="w-5 h-5" />}
          tone="blue"
          trend="Registered learners"
          trendDirection="neutral"
        />
        <AdminStatCard
          label="Active Students"
          value={stats.activeAccounts.toLocaleString("en-IN")}
          icon={<UserCheck className="w-5 h-5" />}
          tone="green"
          trend="Enabled accounts"
          trendDirection="neutral"
        />
        <AdminStatCard
          label="Active DRM Access"
          value={stats.activeAccess.toLocaleString("en-IN")}
          icon={<ShieldCheck className="w-5 h-5" />}
          tone="lavender"
          trend="Permitted readers"
          trendDirection="neutral"
          onClick={() => onAccessFilterChange("active")}
        />
        <AdminStatCard
          label="Restricted Access"
          value={stats.restrictedAccess.toLocaleString("en-IN")}
          icon={<ShieldAlert className="w-5 h-5" />}
          tone="yellow"
          trend="DRM blocked"
          trendDirection="neutral"
          onClick={() => onAccessFilterChange("blocked")}
        />
      </div>

      {/* 3. SEARCH, FILTERS & SORTING */}
      <AdminCard padding="sm" className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex-1 max-w-md min-w-0">
            <AdminSearchBar
              value={searchQuery}
              onChange={onSearchChange}
              placeholder="Search by name, roll no, email, or phone..."
              ariaLabel="Search students"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Access Status Filter */}
            <div className="flex items-center gap-1 p-1 bg-[var(--lk-admin-bg)] rounded-xl border border-[var(--lk-admin-border)]">
              <button
                type="button"
                onClick={() => onAccessFilterChange("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  accessFilter === "all"
                    ? "bg-white text-[var(--lk-admin-text)] shadow-2xs border border-[var(--lk-admin-border)] font-bold"
                    : "text-[var(--lk-admin-text-secondary)] hover:text-[var(--lk-admin-text)]"
                }`}
              >
                All ({stats.total})
              </button>
              <button
                type="button"
                onClick={() => onAccessFilterChange("active")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  accessFilter === "active"
                    ? "bg-[var(--lk-admin-soft-green)] text-[#157347] border border-[#BDEBD1] font-bold"
                    : "text-[var(--lk-admin-text-secondary)] hover:text-[var(--lk-admin-text)]"
                }`}
              >
                DRM Active ({stats.activeAccess})
              </button>
              <button
                type="button"
                onClick={() => onAccessFilterChange("blocked")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  accessFilter === "blocked"
                    ? "bg-rose-50 text-rose-700 border border-rose-200 font-bold"
                    : "text-[var(--lk-admin-text-secondary)] hover:text-[var(--lk-admin-text)]"
                }`}
              >
                Restricted ({stats.restrictedAccess})
              </button>
            </div>

            {/* Account Status Filter */}
            <select
              aria-label="Filter by account status"
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value as AccountFilter)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[var(--lk-admin-border)] text-xs font-semibold text-[var(--lk-admin-text)] focus:outline-none focus:border-[var(--lk-admin-primary)] cursor-pointer"
            >
              <option value="all">Account: All</option>
              <option value="active">Account: Active</option>
              <option value="inactive">Account: Inactive</option>
            </select>

            {/* Sort Selector */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl bg-white border border-[var(--lk-admin-border)]">
              <ArrowUpDown className="w-3.5 h-3.5 text-[var(--lk-admin-primary)] shrink-0" />
              <select
                aria-label="Sort students"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="text-xs font-semibold text-[var(--lk-admin-text)] bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="priority">Sort: Buyers First</option>
                <option value="newest">Sort: Newest First</option>
                <option value="oldest">Sort: Oldest First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Course Expiry & Renewal Quick Filters */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-[var(--lk-admin-border)]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--lk-admin-text-secondary)] mr-1">
            Course &amp; Renewal:
          </span>
          {(
            [
              { id: "all", label: `All Passes (${stats.total})`, activeClass: "bg-white text-[var(--lk-admin-text)] border-[var(--lk-admin-border)] shadow-2xs" },
              { id: "active_pass", label: `Active Pass (${stats.activePass})`, activeClass: "bg-[var(--lk-admin-soft-green)] text-[#157347] border-[#BDEBD1]" },
              { id: "expired", label: `Expired (${stats.expiredPass})`, activeClass: "bg-rose-50 text-rose-700 border-rose-200" },
              { id: "renewed", label: `Renewed (${stats.renewedCount})`, activeClass: "bg-[var(--lk-admin-lavender)] text-[#5B3CE0] border-[#DDD6FE]" },
              { id: "not_renewed", label: `Not Renewed (${stats.notRenewedCount})`, activeClass: "bg-[var(--lk-admin-soft-yellow)] text-[#996515] border-[#F4DFB0]" },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setPassFilter(pill.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                passFilter === pill.id
                  ? pill.activeClass
                  : "bg-[var(--lk-admin-bg)] text-[var(--lk-admin-text-secondary)] border-transparent hover:border-[var(--lk-admin-border)] hover:text-[var(--lk-admin-text)]"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </AdminCard>

      {/* 4. STUDENT DIRECTORY TABLE + MOBILE CARDS */}
      <AdminCard padding="none" className="overflow-hidden">
        {filteredStudents.length === 0 ? (
          <AdminEmptyState
            icon={<Search className="w-6 h-6" />}
            title="No students found"
            description={
              searchQuery
                ? `No students matching "${searchQuery}" under the active filters.`
                : "No students match the selected filters."
            }
            action={
              (searchQuery || accessFilter !== "all" || accountFilter !== "all" || passFilter !== "all") && (
                <AdminButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    onSearchChange("");
                    onAccessFilterChange("all");
                    setAccountFilter("all");
                    setPassFilter("all");
                  }}
                >
                  Clear Filters
                </AdminButton>
              )
            }
            className="py-14"
          />
        ) : (
          <>
            {/* Desktop & Tablet Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead className="bg-[var(--lk-admin-bg)]/70 border-b border-[var(--lk-admin-border)] text-[11px] font-semibold uppercase tracking-wider text-[var(--lk-admin-text-secondary)]">
                  <tr>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Contact &amp; Device</th>
                    <th className="py-3.5 px-4">Registered</th>
                    <th className="py-3.5 px-4">Courses / Access</th>
                    <th className="py-3.5 px-4">Account &amp; DRM</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--lk-admin-border)]/70 text-xs">
                  {paginatedStudents.map((std) => {
                    const { courses, passStatus, expiryLabel, daysRemaining, hasRenewed, renewalCount, isNotRenewed } = getStudentPassInfo(std);
                    const isAccountActive = std.is_active !== false;

                    return (
                      <tr
                        key={std.id}
                        className="hover:bg-[var(--lk-admin-bg)]/50 transition-colors"
                      >
                        {/* Student Avatar + Name + Roll ID */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] border border-[var(--lk-admin-light-blue)] font-bold text-xs flex items-center justify-center shrink-0">
                              {getInitials(std.name)}
                            </div>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => setSelectedStudentId(std.id)}
                                className="font-semibold text-[var(--lk-admin-text)] hover:text-[var(--lk-admin-primary)] text-sm truncate block text-left cursor-pointer"
                              >
                                {std.name || "Unnamed Student"}
                              </button>
                              <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-[var(--lk-admin-soft-blue)]/70 text-[var(--lk-admin-primary)] text-[10px] font-mono font-semibold border border-[var(--lk-admin-light-blue)]">
                                {std.student_id || "—"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Email, Phone & Device */}
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-[var(--lk-admin-text)] truncate max-w-[200px]">
                            {std.email || "—"}
                          </p>
                          <p className="text-[11px] text-[var(--lk-admin-text-secondary)] mt-0.5">
                            {std.phone || "No phone"}
                          </p>
                          {std.activeDeviceName ? (
                            <span
                              className="inline-flex items-center gap-1 mt-1 text-[10px] text-amber-800 bg-[var(--lk-admin-soft-yellow)] px-2 py-0.5 rounded-md border border-[#F4DFB0] font-medium"
                              title={`Locked to: ${std.activeDeviceName}`}
                            >
                              <Smartphone className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate max-w-[130px]">
                                {std.activeDeviceName}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 mt-1 text-[10px] text-[var(--lk-admin-text-secondary)] bg-[var(--lk-admin-bg)] px-2 py-0.5 rounded-md border border-[var(--lk-admin-border)]">
                              Device Unlocked
                            </span>
                          )}
                        </td>

                        {/* Registration Date */}
                        <td className="py-3.5 px-4 whitespace-nowrap text-[var(--lk-admin-text-secondary)]">
                          <p className="font-medium text-[var(--lk-admin-text)]">
                            {formatRegistrationDate(std)}
                          </p>
                          <p className="text-[11px] truncate max-w-[140px] mt-0.5">
                            {std.target_exam || "CA Foundation"}
                          </p>
                        </td>

                        {/* Courses / Access */}
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap items-center gap-1.5 max-w-[260px]">
                            {courses.length > 0 ? (
                              <>
                                {courses.slice(0, 2).map((course, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center gap-1 text-[11px] bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] font-semibold px-2.5 py-0.5 rounded-lg border border-[var(--lk-admin-light-blue)] max-w-full"
                                  >
                                    <BookOpen className="w-3 h-3 shrink-0" />
                                    <span className="truncate">{course}</span>
                                  </span>
                                ))}
                                {courses.length > 2 && (
                                  <span className="text-[10px] font-semibold text-[var(--lk-admin-text-secondary)]">
                                    +{courses.length - 2} more
                                  </span>
                                )}
                                <div className="flex flex-wrap items-center gap-1 w-full pt-0.5">
                                  {passStatus === "expired" && (
                                    <AdminBadge variant="danger" dot>
                                      Expired
                                    </AdminBadge>
                                  )}
                                  {passStatus === "expiring" && (
                                    <AdminBadge variant="warning" dot>
                                      Expiring ({daysRemaining}d)
                                    </AdminBadge>
                                  )}
                                  {passStatus === "active" && (
                                    <AdminBadge variant="success" dot>
                                      Active
                                    </AdminBadge>
                                  )}
                                  {hasRenewed && (
                                    <AdminBadge variant="lavender">
                                      Renewed{renewalCount > 1 ? ` (#${renewalCount})` : ""}
                                    </AdminBadge>
                                  )}
                                  {isNotRenewed && (
                                    <AdminBadge variant="warning">
                                      Not Renewed
                                    </AdminBadge>
                                  )}
                                </div>
                                {expiryLabel && (
                                  <p
                                    className={`text-[10.5px] font-medium w-full ${
                                      passStatus === "expired"
                                        ? "text-rose-600"
                                        : passStatus === "expiring"
                                        ? "text-amber-700"
                                        : "text-[var(--lk-admin-text-secondary)]"
                                    }`}
                                  >
                                    {passStatus === "expired"
                                      ? `Expired on ${expiryLabel}`
                                      : `Exp: ${expiryLabel}${typeof daysRemaining === "number" ? ` (${daysRemaining}d left)` : ""}`}
                                  </p>
                                )}
                              </>
                            ) : (
                              <AdminBadge variant="neutral">Standard Pass</AdminBadge>
                            )}
                          </div>
                        </td>

                        {/* Account & DRM 1-Click Toggle */}
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col items-start gap-1.5">
                            <AdminBadge variant={isAccountActive ? "info" : "neutral"} dot>
                              {isAccountActive ? "Account Active" : "Inactive"}
                            </AdminBadge>
                            <button
                              type="button"
                              onClick={() => onToggleDrm(std)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                                std.drm_access
                                  ? "bg-[var(--lk-admin-soft-green)] hover:bg-[#CBEFD9] text-[#157347] border-[#BDEBD1]"
                                  : "bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200"
                              }`}
                              title={`Click to ${std.drm_access ? "block" : "activate"} DRM access`}
                            >
                              {std.drm_access ? (
                                <>
                                  <Unlock className="w-3 h-3" />
                                  <span>DRM Active</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3 h-3" />
                                  <span>DRM Blocked</span>
                                </>
                              )}
                            </button>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <AdminIconButton
                              size="sm"
                              variant="primary"
                              aria-label="View Student Profile"
                              title="View Student Profile"
                              onClick={() => setSelectedStudentId(std.id)}
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </AdminIconButton>
                            <AdminIconButton
                              size="sm"
                              variant="default"
                              aria-label="Reset Device Session"
                              title="Reset Device Session"
                              className="border-[#F4DFB0] bg-[var(--lk-admin-soft-yellow)]/60 text-[#996515] hover:bg-[var(--lk-admin-soft-yellow)]"
                              onClick={() => setConfirmResetStudent(std)}
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </AdminIconButton>
                            <AdminIconButton
                              size="sm"
                              variant="default"
                              aria-label="Edit Student"
                              title="Edit Student"
                              onClick={() => onEditStudent(std)}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </AdminIconButton>
                            <AdminIconButton
                              size="sm"
                              variant="danger"
                              aria-label="Delete Student"
                              title="Delete Student"
                              onClick={() => setConfirmDeleteStudent(std)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </AdminIconButton>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-[var(--lk-admin-border)]">
              {paginatedStudents.map((std) => {
                const { courses, passStatus, expiryLabel, daysRemaining, hasRenewed, renewalCount, isNotRenewed } = getStudentPassInfo(std);
                return (
                  <div key={std.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] font-bold text-xs flex items-center justify-center shrink-0">
                          {getInitials(std.name)}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedStudentId(std.id)}
                            className="text-sm font-bold text-[var(--lk-admin-text)] truncate block text-left cursor-pointer"
                          >
                            {std.name}
                          </button>
                          <p className="text-[11px] font-mono text-[var(--lk-admin-primary)]">
                            {std.student_id}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleDrm(std)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 cursor-pointer ${
                          std.drm_access
                            ? "bg-[var(--lk-admin-soft-green)] text-[#157347] border-[#BDEBD1]"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {std.drm_access ? "DRM Active" : "Blocked"}
                      </button>
                    </div>

                    <div className="text-xs text-[var(--lk-admin-text-secondary)] space-y-1">
                      <p className="truncate">{std.email}</p>
                      <p>
                        {std.phone || "No phone"} • Joined {formatRegistrationDate(std)}
                      </p>
                      <p className="text-[11px] text-[var(--lk-admin-text)] font-medium">
                        {courses.length > 0 ? courses.join(", ") : "Standard Pass"}
                      </p>
                      {courses.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {passStatus === "expired" && (
                            <AdminBadge variant="danger" dot>
                              Expired{expiryLabel ? ` • ${expiryLabel}` : ""}
                            </AdminBadge>
                          )}
                          {passStatus === "expiring" && (
                            <AdminBadge variant="warning" dot>
                              Expiring ({daysRemaining}d)
                            </AdminBadge>
                          )}
                          {passStatus === "active" && (
                            <AdminBadge variant="success" dot>
                              Active{expiryLabel ? ` • Exp ${expiryLabel}` : ""}
                            </AdminBadge>
                          )}
                          {hasRenewed && (
                            <AdminBadge variant="lavender">
                              Renewed{renewalCount > 1 ? ` (#${renewalCount})` : ""}
                            </AdminBadge>
                          )}
                          {isNotRenewed && (
                            <AdminBadge variant="warning">Not Renewed</AdminBadge>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-1">
                      <AdminIconButton
                        size="sm"
                        variant="primary"
                        aria-label="View Profile"
                        title="View Profile"
                        onClick={() => setSelectedStudentId(std.id)}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </AdminIconButton>
                      <AdminIconButton
                        size="sm"
                        variant="default"
                        aria-label="Reset Device"
                        title="Reset Device"
                        className="border-[#F4DFB0] bg-[var(--lk-admin-soft-yellow)]/60 text-[#996515] hover:bg-[var(--lk-admin-soft-yellow)]"
                        onClick={() => setConfirmResetStudent(std)}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </AdminIconButton>
                      <AdminIconButton
                        size="sm"
                        variant="default"
                        aria-label="Edit Student"
                        title="Edit Student"
                        onClick={() => onEditStudent(std)}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </AdminIconButton>
                      <AdminIconButton
                        size="sm"
                        variant="danger"
                        aria-label="Delete Student"
                        title="Delete Student"
                        onClick={() => setConfirmDeleteStudent(std)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </AdminIconButton>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Footer */}
            <div className="px-4 py-3 border-t border-[var(--lk-admin-border)] bg-[var(--lk-admin-bg)]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <p className="text-[var(--lk-admin-text-secondary)] font-medium">
                Showing{" "}
                <span className="font-bold text-[var(--lk-admin-text)]">
                  {(currentPage - 1) * PAGE_SIZE + 1}
                </span>
                –
                <span className="font-bold text-[var(--lk-admin-text)]">
                  {Math.min(currentPage * PAGE_SIZE, filteredStudents.length)}
                </span>{" "}
                of{" "}
                <span className="font-bold text-[var(--lk-admin-text)]">
                  {filteredStudents.length}
                </span>{" "}
                students
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[var(--lk-admin-border)] text-xs font-semibold text-[var(--lk-admin-text)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-[var(--lk-admin-bg)]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev
                </button>
                <span className="px-2.5 text-xs font-semibold text-[var(--lk-admin-text-secondary)]">
                  Page {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[var(--lk-admin-border)] text-xs font-semibold text-[var(--lk-admin-text)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-[var(--lk-admin-bg)]"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </AdminCard>

      {/* 5. STUDENT PROFILE / DETAILS MODAL */}
      <AdminModal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudentId(null)}
        title={selectedStudent?.name || "Student Profile"}
        subtitle={selectedStudent ? `Roll ID: ${selectedStudent.student_id}` : undefined}
        size="lg"
        footer={
          selectedStudent && (
            <>
              <AdminButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSelectedStudentId(null);
                  onNavigateTab("subscriptions");
                }}
              >
                Manage Subscriptions
              </AdminButton>
              <AdminButton
                variant="primary"
                size="sm"
                leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                onClick={() => {
                  const s = selectedStudent;
                  setSelectedStudentId(null);
                  onEditStudent(s);
                }}
              >
                Edit Student
              </AdminButton>
            </>
          )
        }
      >
        {selectedStudent && (
          <div className="space-y-5 text-xs">
            {/* Personal & Account Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[var(--lk-admin-bg)] border border-[var(--lk-admin-border)] space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--lk-admin-text-secondary)]">
                  Personal Information
                </p>
                <div className="space-y-1.5">
                  <p className="flex items-center gap-2 text-[var(--lk-admin-text)] font-medium">
                    <Mail className="w-3.5 h-3.5 text-[var(--lk-admin-primary)] shrink-0" />
                    <span className="truncate">{selectedStudent.email || "—"}</span>
                  </p>
                  <p className="flex items-center gap-2 text-[var(--lk-admin-text)] font-medium">
                    <Phone className="w-3.5 h-3.5 text-[var(--lk-admin-primary)] shrink-0" />
                    <span>{selectedStudent.phone || "Not provided"}</span>
                  </p>
                  <p className="flex items-center gap-2 text-[var(--lk-admin-text)] font-medium">
                    <GraduationCap className="w-3.5 h-3.5 text-[var(--lk-admin-primary)] shrink-0" />
                    <span>{selectedStudent.target_exam || "CA Foundation Paper 2"}</span>
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[var(--lk-admin-bg)] border border-[var(--lk-admin-border)] space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--lk-admin-text-secondary)]">
                  Account &amp; Registration
                </p>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--lk-admin-text-secondary)]">Account Status</span>
                    <AdminBadge
                      variant={selectedStudent.is_active !== false ? "success" : "neutral"}
                      dot
                    >
                      {selectedStudent.is_active !== false ? "Active" : "Inactive"}
                    </AdminBadge>
                  </div>
                  <p className="flex items-center gap-2 text-[var(--lk-admin-text)] font-medium">
                    <Calendar className="w-3.5 h-3.5 text-[var(--lk-admin-primary)] shrink-0" />
                    <span>Registered: {formatRegistrationDate(selectedStudent)}</span>
                  </p>
                  {selectedStudent.latest_purchase_date && (
                    <p className="text-[11px] text-[var(--lk-admin-text-secondary)]">
                      Latest Purchase: {selectedStudent.latest_purchase_date}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* DRM & Device Protection */}
            <div className="p-4 rounded-2xl bg-[var(--lk-admin-soft-blue)]/40 border border-[var(--lk-admin-light-blue)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[var(--lk-admin-primary)]" />
                  <p className="font-bold text-[var(--lk-admin-text)]">
                    DRM &amp; Device Protection
                  </p>
                  <AdminBadge variant={selectedStudent.drm_access ? "success" : "danger"} dot>
                    {selectedStudent.drm_access ? "Access Active" : "Access Blocked"}
                  </AdminBadge>
                </div>
                <p className="text-[11px] text-[var(--lk-admin-text-secondary)]">
                  {selectedStudent.activeDeviceName
                    ? `Locked to device: ${selectedStudent.activeDeviceName}`
                    : "No device lock currently active — student can sign in on any device."}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <AdminButton
                  variant={selectedStudent.drm_access ? "danger" : "primary"}
                  size="sm"
                  onClick={() => onToggleDrm(selectedStudent)}
                >
                  {selectedStudent.drm_access ? "Block DRM" : "Enable DRM"}
                </AdminButton>
                <AdminButton
                  variant="secondary"
                  size="sm"
                  leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  onClick={() => setConfirmResetStudent(selectedStudent)}
                >
                  Reset Device
                </AdminButton>
              </div>
            </div>

            {/* Enrolled Courses */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--lk-admin-text-secondary)]">
                Enrolled Courses
              </p>
              {(() => {
                const { courses } = getStudentCourses(selectedStudent);
                if (courses.length === 0) {
                  return (
                    <p className="text-xs text-[var(--lk-admin-text-secondary)] bg-[var(--lk-admin-bg)] p-3 rounded-xl border border-[var(--lk-admin-border)]">
                      No specific courses assigned (Standard Pass).
                    </p>
                  );
                }
                return (
                  <div className="flex flex-wrap gap-2">
                    {courses.map((c, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] border border-[var(--lk-admin-light-blue)] font-semibold"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {c}
                      </span>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Active Subscriptions & Orders */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--lk-admin-text-secondary)]">
                Subscriptions &amp; Order Entitlements
              </p>
              {selectedStudentSubs.length === 0 && selectedStudentOrders.length === 0 ? (
                <p className="text-xs text-[var(--lk-admin-text-secondary)] bg-[var(--lk-admin-bg)] p-3 rounded-xl border border-[var(--lk-admin-border)]">
                  No subscription passes or order records found for this email.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedStudentSubs.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-[var(--lk-admin-border)]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CreditCard className="w-4 h-4 text-[var(--lk-admin-primary)] shrink-0" />
                        <div className="min-w-0">
                          <p className="font-semibold text-[var(--lk-admin-text)] truncate">
                            {sub.item}
                          </p>
                          <p className="text-[11px] text-[var(--lk-admin-text-secondary)]">
                            {sub.date} • {sub.paymentMode} • {sub.amount}
                            {sub.expiryDate ? ` • Expires ${sub.expiryDate}` : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <AdminBadge
                          variant={
                            sub.accessStatus === "Active"
                              ? "success"
                              : sub.accessStatus === "Pending"
                              ? "warning"
                              : "danger"
                          }
                          dot
                        >
                          {sub.accessStatus}
                        </AdminBadge>
                        {sub.is_renewal ? (
                          <AdminBadge variant="lavender">
                            Renewed{sub.renewal_count && sub.renewal_count > 1 ? ` (#${sub.renewal_count})` : ""}
                          </AdminBadge>
                        ) : sub.accessStatus === "Expired" ? (
                          <AdminBadge variant="warning">Not Renewed</AdminBadge>
                        ) : null}
                      </div>
                    </div>
                  ))}
                  {selectedStudentOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-[var(--lk-admin-border)]"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--lk-admin-text)] truncate">
                          Order {ord.order_no || ord.id} —{" "}
                          {ord.items?.[0]?.title || "Course Pass"}
                        </p>
                        <p className="text-[11px] text-[var(--lk-admin-text-secondary)]">
                          ₹{Number(ord.total_amount ?? ord.total ?? 0).toLocaleString("en-IN")} •{" "}
                          {new Date(ord.created_at).toLocaleDateString("en-IN")}
                        </p>
                      </div>
                      <AdminBadge
                        variant={
                          String(ord.status).toLowerCase() === "paid" ||
                          String(ord.status).toLowerCase() === "completed"
                            ? "success"
                            : String(ord.status).toLowerCase() === "pending"
                            ? "warning"
                            : "danger"
                        }
                      >
                        {ord.status}
                      </AdminBadge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </AdminModal>

      {/* 6. CONFIRM RESET DEVICE MODAL */}
      <AdminModal
        open={Boolean(confirmResetStudent)}
        onClose={() => !isActionLoading && setConfirmResetStudent(null)}
        title="Reset Device Session"
        size="sm"
        footer={
          confirmResetStudent && (
            <>
              <AdminButton
                variant="secondary"
                size="sm"
                disabled={isActionLoading}
                onClick={() => setConfirmResetStudent(null)}
              >
                Cancel
              </AdminButton>
              <AdminButton
                variant="primary"
                size="sm"
                loading={isActionLoading}
                onClick={async () => {
                  setIsActionLoading(true);
                  try {
                    await onResetDevice(confirmResetStudent);
                    setConfirmResetStudent(null);
                  } finally {
                    setIsActionLoading(false);
                  }
                }}
              >
                Confirm Reset
              </AdminButton>
            </>
          )
        }
      >
        {confirmResetStudent && (
          <p className="text-xs text-[var(--lk-admin-text-secondary)] leading-relaxed">
            Reset active device lock for{" "}
            <strong className="text-[var(--lk-admin-text)]">
              {confirmResetStudent.name}
            </strong>{" "}
            ({confirmResetStudent.email})? This clears their current device binding without
            removing their account or purchased courses.
          </p>
        )}
      </AdminModal>

      {/* 7. CONFIRM DELETE STUDENT MODAL */}
      <AdminModal
        open={Boolean(confirmDeleteStudent)}
        onClose={() => !isActionLoading && setConfirmDeleteStudent(null)}
        title="Delete Student"
        size="sm"
        footer={
          confirmDeleteStudent && (
            <>
              <AdminButton
                variant="secondary"
                size="sm"
                disabled={isActionLoading}
                onClick={() => setConfirmDeleteStudent(null)}
              >
                Cancel
              </AdminButton>
              <AdminButton
                variant="danger"
                size="sm"
                loading={isActionLoading}
                onClick={async () => {
                  setIsActionLoading(true);
                  try {
                    await onDeleteStudent(confirmDeleteStudent);
                    if (selectedStudentId === confirmDeleteStudent.id) {
                      setSelectedStudentId(null);
                    }
                    setConfirmDeleteStudent(null);
                  } finally {
                    setIsActionLoading(false);
                  }
                }}
              >
                Delete Student
              </AdminButton>
            </>
          )
        }
      >
        {confirmDeleteStudent && (
          <p className="text-xs text-[var(--lk-admin-text-secondary)] leading-relaxed">
            Are you sure you want to permanently delete{" "}
            <strong className="text-[var(--lk-admin-text)]">
              {confirmDeleteStudent.name}
            </strong>{" "}
            ({confirmDeleteStudent.student_id})? This action cannot be undone.
          </p>
        )}
      </AdminModal>
    </div>
  );
}
