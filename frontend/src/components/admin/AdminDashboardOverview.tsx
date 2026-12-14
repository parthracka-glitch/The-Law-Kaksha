"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Users,
  BookOpen,
  CalendarCheck,
  IndianRupee,
  Calendar,
  ArrowRight,
  UserPlus,
  Upload,
  Percent,
  Layers,
  Megaphone,
  Edit3,
  BarChart3,
  ExternalLink,
} from "lucide-react";
import { AdminCard, AdminStatCard, AdminBadge, AdminEmptyState } from "@/components/admin/ui";
import type { AdminBadgeVariant } from "@/components/admin/ui";

export type DateRangeKey = "7d" | "30d" | "90d" | "year";

export interface DashboardOrderRecord {
  id: string;
  order_no?: string;
  student_name?: string;
  user_email?: string;
  total_amount?: number;
  total?: number;
  status: string;
  created_at: string;
  expiry_status?: string;
  personal_details?: {
    fullName?: string;
    email?: string;
  };
  items?: {
    id?: string;
    title?: string;
    price?: number;
    quantity?: number;
  }[];
}

export interface DashboardOverviewMetrics {
  todayRevenue?: number;
  monthRevenue?: number;
  totalBookings?: number;
  totalStudents?: number;
  activeStudents?: number;
  recentOrders?: DashboardOrderRecord[];
}

export interface DashboardProduct {
  id: string;
  title: string;
  category?: string;
  price: number;
  status?: string;
  cover_image?: string;
}

export interface DashboardStudent {
  id: string;
  name?: string;
  is_active?: boolean;
  joined_date?: string;
  createdAt?: string;
  created_at?: string;
  enrolled_books?: string[];
  unlockedItemIds?: string[];
}

export interface DashboardAnnouncement {
  enabled: boolean;
  text: string;
}

export interface DashboardPromoBanners {
  enabled: boolean;
  caCard: { title: string; price: number };
  comboCard: { title: string; price: number };
}

export interface AdminDashboardOverviewProps {
  adminName: string;
  students: DashboardStudent[];
  products: DashboardProduct[];
  resourcesCount: number;
  orders: DashboardOrderRecord[];
  overviewMetrics: DashboardOverviewMetrics | null;
  subscriptionRevenueFallback: number;
  activeStudentsCount: number;
  announcement: DashboardAnnouncement;
  promoBanners: DashboardPromoBanners;
  onNavigateTab: (tab: string) => void;
  onAddStudent: () => void;
  onUploadNotes: () => void;
  onNewCoupon: () => void;
  onOpenCarousel: () => void;
}

const DATE_RANGE_OPTIONS: { key: DateRangeKey; label: string; days: number }[] = [
  { key: "7d", label: "Last 7 Days", days: 7 },
  { key: "30d", label: "Last 30 Days", days: 30 },
  { key: "90d", label: "Last 90 Days", days: 90 },
  { key: "year", label: "This Year", days: 365 },
];

function parseValidDate(raw?: string | null): Date | null {
  if (!raw) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;
  const direct = new Date(trimmed);
  if (!Number.isNaN(direct.getTime())) return direct;
  // Support DD/MM/YYYY or DD-MM-YYYY
  const dmy = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const parsed = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function getBookingStatusBadge(order: DashboardOrderRecord): {
  label: string;
  variant: AdminBadgeVariant;
} {
  const status = String(order.status || "").toLowerCase();
  if (status === "refunded") {
    return { label: "Refunded", variant: "neutral" };
  }
  if (status === "failed") {
    return { label: "Failed", variant: "danger" };
  }
  if (order.expiry_status === "expired") {
    return { label: "Expired", variant: "danger" };
  }
  if (status === "paid" || status === "completed") {
    return { label: "Confirmed", variant: "success" };
  }
  if (status === "pending") {
    return { label: "Pending", variant: "warning" };
  }
  return { label: order.status || "Pending", variant: "neutral" };
}

function formatShortDate(raw?: string): string {
  const d = parseValidDate(raw);
  if (!d) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminDashboardOverview({
  adminName,
  students,
  products,
  resourcesCount,
  orders,
  overviewMetrics,
  subscriptionRevenueFallback,
  activeStudentsCount,
  announcement,
  promoBanners,
  onNavigateTab,
  onAddStudent,
  onUploadNotes,
  onNewCoupon,
  onOpenCarousel,
}: AdminDashboardOverviewProps) {
  const [dateRange, setDateRange] = useState<DateRangeKey>("30d");
  const [userSelectedRange, setUserSelectedRange] = useState<boolean>(false);
  const [hoveredBucketIdx, setHoveredBucketIdx] = useState<number | null>(null);

  const rangeConfig =
    DATE_RANGE_OPTIONS.find((r) => r.key === dateRange) || DATE_RANGE_OPTIONS[1];

  // Use orders if loaded, otherwise fallback to overviewMetrics.recentOrders
  const effectiveOrders = useMemo(() => {
    if (orders.length > 0) return orders;
    return overviewMetrics?.recentOrders || [];
  }, [orders, overviewMetrics]);

  // If user hasn't manually chosen a range yet and 30d has no dated records while 90d/year does, auto-select the shortest range with real data
  React.useEffect(() => {
    if (userSelectedRange) return;
    const now = new Date();
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const allDates = [
      ...students.map((s) => parseValidDate(s.createdAt || s.created_at || s.joined_date)),
      ...effectiveOrders.map((o) => parseValidDate(o.created_at)),
    ].filter((d): d is Date => d !== null);

    if (allDates.length === 0) return;

    const hasInDays = (days: number) => {
      const start = new Date(startOfToday.getTime() - (days - 1) * 86400000);
      return allDates.some((d) => d >= start && d <= endOfToday);
    };

    if (hasInDays(30)) {
      if (dateRange !== "30d") setDateRange("30d");
    } else if (hasInDays(90)) {
      if (dateRange !== "90d") setDateRange("90d");
    } else {
      const yearStart = new Date(now.getFullYear(), 0, 1);
      if (allDates.some((d) => d >= yearStart && d <= endOfToday) && dateRange !== "year") {
        setDateRange("year");
      }
    }
  }, [students, effectiveOrders, userSelectedRange, dateRange]);

  // Real KPI Calculations
  const totalStudentsCount = students.length || overviewMetrics?.totalStudents || 0;
  const totalCoursesCount = products.length;
  const activeCoursesCount = useMemo(
    () => products.filter((p) => p.status !== "Draft").length,
    [products]
  );

  const paidOrders = useMemo(
    () =>
      effectiveOrders.filter((o) => {
        const s = String(o.status || "").toLowerCase();
        return s === "paid" || s === "completed";
      }),
    [effectiveOrders]
  );

  const totalBookingsCount =
    orders.length > 0 ? orders.length : overviewMetrics?.totalBookings ?? effectiveOrders.length;

  const totalRevenueAmount = useMemo(() => {
    if (orders.length > 0) {
      return paidOrders.reduce((sum, o) => sum + Number(o.total_amount ?? o.total ?? 0), 0);
    }
    if (typeof overviewMetrics?.monthRevenue === "number" && overviewMetrics.monthRevenue > 0) {
      return overviewMetrics.monthRevenue;
    }
    return subscriptionRevenueFallback;
  }, [orders.length, paidOrders, overviewMetrics, subscriptionRevenueFallback]);

  // Period filtering + time-series buckets for Overview Analytics & real sparklines
  const analyticsData = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const periodStart =
      dateRange === "year"
        ? new Date(now.getFullYear(), 0, 1)
        : new Date(startOfToday.getTime() - (rangeConfig.days - 1) * 86400000);

    const prevPeriodStart =
      dateRange === "year"
        ? new Date(now.getFullYear() - 1, 0, 1)
        : new Date(periodStart.getTime() - rangeConfig.days * 86400000);

    const studentDates = students
      .map((s) => parseValidDate(s.createdAt || s.created_at || s.joined_date))
      .filter((d): d is Date => d !== null);

    const orderItems = effectiveOrders
      .map((o) => ({ order: o, date: parseValidDate(o.created_at) }))
      .filter((x): x is { order: DashboardOrderRecord; date: Date } => x.date !== null);

    const currentStudentsInPeriod = studentDates.filter(
      (d) => d >= periodStart && d <= endOfToday
    ).length;
    const prevStudentsInPeriod = studentDates.filter(
      (d) => d >= prevPeriodStart && d < periodStart
    ).length;

    const currentBookingsInPeriod = orderItems.filter(
      (x) => x.date >= periodStart && x.date <= endOfToday
    ).length;
    const prevBookingsInPeriod = orderItems.filter(
      (x) => x.date >= prevPeriodStart && x.date < periodStart
    ).length;

    const studentGrowthPct =
      prevStudentsInPeriod > 0
        ? Math.round(((currentStudentsInPeriod - prevStudentsInPeriod) / prevStudentsInPeriod) * 100)
        : null;
    const bookingGrowthPct =
      prevBookingsInPeriod > 0
        ? Math.round(((currentBookingsInPeriod - prevBookingsInPeriod) / prevBookingsInPeriod) * 100)
        : null;

    // Build real time buckets (7 buckets for 7d, 6 buckets for 30d/90d, monthly up to current month for year)
    type Bucket = {
      label: string;
      start: Date;
      end: Date;
      students: number;
      bookings: number;
      revenue: number;
    };

    const buckets: Bucket[] = [];
    if (dateRange === "year") {
      for (let m = 0; m <= now.getMonth(); m++) {
        const start = new Date(now.getFullYear(), m, 1);
        const end = new Date(now.getFullYear(), m + 1, 0, 23, 59, 59, 999);
        buckets.push({
          label: start.toLocaleDateString("en-IN", { month: "short" }),
          start,
          end,
          students: 0,
          bookings: 0,
          revenue: 0,
        });
      }
    } else {
      const bucketCount = dateRange === "7d" ? 7 : 6;
      const totalMs = endOfToday.getTime() - periodStart.getTime() + 1;
      const stepMs = totalMs / bucketCount;
      for (let i = 0; i < bucketCount; i++) {
        const start = new Date(periodStart.getTime() + i * stepMs);
        const end = new Date(periodStart.getTime() + (i + 1) * stepMs - 1);
        buckets.push({
          label: start.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
          start,
          end,
          students: 0,
          bookings: 0,
          revenue: 0,
        });
      }
    }

    for (const d of studentDates) {
      const idx = buckets.findIndex((b) => d >= b.start && d <= b.end);
      if (idx !== -1) buckets[idx].students += 1;
    }

    for (const item of orderItems) {
      const idx = buckets.findIndex((b) => item.date >= b.start && item.date <= b.end);
      if (idx !== -1) {
        buckets[idx].bookings += 1;
        const s = String(item.order.status || "").toLowerCase();
        if (s === "paid" || s === "completed") {
          buckets[idx].revenue += Number(item.order.total_amount ?? item.order.total ?? 0);
        }
      }
    }

    const hasStudentSeries = buckets.some((b) => b.students > 0);
    const hasBookingSeries = buckets.some((b) => b.bookings > 0);
    const hasRevenueSeries = buckets.some((b) => b.revenue > 0);

    return {
      buckets,
      hasAnyChartData: hasStudentSeries || hasBookingSeries,
      studentSparkline: hasStudentSeries ? buckets.map((b) => b.students) : undefined,
      bookingSparkline: hasBookingSeries ? buckets.map((b) => b.bookings) : undefined,
      revenueSparkline: hasRevenueSeries ? buckets.map((b) => b.revenue) : undefined,
      studentGrowthPct,
      bookingGrowthPct,
      currentStudentsInPeriod,
      currentBookingsInPeriod,
    };
  }, [dateRange, rangeConfig.days, students, effectiveOrders]);

  // Recent Bookings (latest 5 sorted descending)
  const recentBookings = useMemo(() => {
    return [...effectiveOrders]
      .sort((a, b) => {
        const da = parseValidDate(a.created_at)?.getTime() || 0;
        const db = parseValidDate(b.created_at)?.getTime() || 0;
        return db - da;
      })
      .slice(0, 5);
  }, [effectiveOrders]);

  // Top Courses ranked by actual paid order enrollments
  const topCoursesData = useMemo(() => {
    const countsById = new Map<string, number>();
    const countsByTitle = new Map<string, number>();

    for (const ord of paidOrders) {
      for (const item of ord.items || []) {
        const qty = Number(item.quantity || 1);
        if (item.id) {
          countsById.set(item.id, (countsById.get(item.id) || 0) + qty);
        }
        if (item.title) {
          const norm = item.title.trim().toLowerCase();
          countsByTitle.set(norm, (countsByTitle.get(norm) || 0) + qty);
        }
      }
    }

    const mapped = products.map((p) => {
      const byId = countsById.get(p.id) || 0;
      const byTitle = countsByTitle.get(p.title.trim().toLowerCase()) || 0;
      const enrollments = Math.max(byId, byTitle);
      return {
        ...p,
        enrollments,
      };
    });

    const totalEnrollments = mapped.reduce((sum, c) => sum + c.enrollments, 0);
    const sorted =
      totalEnrollments > 0
        ? [...mapped].sort((a, b) => b.enrollments - a.enrollments).slice(0, 4)
        : mapped.slice(0, 4);

    return {
      courses: sorted,
      totalEnrollments,
    };
  }, [products, paidOrders]);

  // SVG Chart Geometry
  const chartGeometry = useMemo(() => {
    const W = 560;
    const H = 200;
    const padL = 32;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const buckets = analyticsData.buckets;
    const maxVal = Math.max(
      4,
      ...buckets.map((b) => Math.max(b.students, b.bookings))
    );
    const niceMax = Math.ceil(maxVal / 4) * 4;

    const stepX = buckets.length > 1 ? plotW / (buckets.length - 1) : 0;
    const studentPts = buckets.map((b, i) => ({
      x: padL + (buckets.length > 1 ? i * stepX : plotW / 2),
      y: padT + plotH - (b.students / niceMax) * plotH,
    }));
    const bookingPts = buckets.map((b, i) => ({
      x: padL + (buckets.length > 1 ? i * stepX : plotW / 2),
      y: padT + plotH - (b.bookings / niceMax) * plotH,
    }));

    const studentLine = buildSmoothPath(studentPts);
    const bookingLine = buildSmoothPath(bookingPts);
    const baselineY = padT + plotH;

    const studentArea =
      studentPts.length > 1
        ? `${studentLine} L ${studentPts[studentPts.length - 1].x.toFixed(1)} ${baselineY} L ${studentPts[0].x.toFixed(1)} ${baselineY} Z`
        : "";
    const bookingArea =
      bookingPts.length > 1
        ? `${bookingLine} L ${bookingPts[bookingPts.length - 1].x.toFixed(1)} ${baselineY} L ${bookingPts[0].x.toFixed(1)} ${baselineY} Z`
        : "";

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      val: Math.round(niceMax * t),
      y: padT + plotH - t * plotH,
    }));

    return {
      W,
      H,
      padL,
      padR,
      padT,
      baselineY,
      studentPts,
      bookingPts,
      studentLine,
      bookingLine,
      studentArea,
      bookingArea,
      yTicks,
    };
  }, [analyticsData.buckets]);

  return (
    <div className="space-y-6">
      {/* 1. DASHBOARD HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[var(--lk-admin-text)] tracking-tight">
            Good Morning, {adminName}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-[var(--lk-admin-text-secondary)] mt-1">
            Here&apos;s what&apos;s happening with The Law Kaksha today.
          </p>
        </div>

        {/* Functional Date Range Selector */}
        <div className="inline-flex items-center gap-2 bg-[var(--lk-admin-surface)] border border-[var(--lk-admin-border)] rounded-xl px-3 py-2 shadow-2xs self-start sm:self-auto">
          <Calendar className="w-4 h-4 text-[var(--lk-admin-primary)] shrink-0" />
          <label htmlFor="overview-date-range" className="sr-only">
            Select date range
          </label>
          <select
            id="overview-date-range"
            value={dateRange}
            onChange={(e) => {
              setUserSelectedRange(true);
              setDateRange(e.target.value as DateRangeKey);
            }}
            className="text-xs font-semibold text-[var(--lk-admin-text)] bg-transparent focus:outline-none cursor-pointer pr-1"
          >
            {DATE_RANGE_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. FOUR LIVE KPI CARDS */}
      <div className="lk-admin-kpi-grid">
        <AdminStatCard
          label="Total Students"
          value={totalStudentsCount.toLocaleString("en-IN")}
          icon={<Users className="w-5 h-5" />}
          tone="blue"
          trend={
            analyticsData.studentGrowthPct !== null
              ? `${analyticsData.studentGrowthPct >= 0 ? "+" : ""}${analyticsData.studentGrowthPct}% vs prev`
              : `${activeStudentsCount} active access`
          }
          trendDirection={
            analyticsData.studentGrowthPct !== null
              ? analyticsData.studentGrowthPct >= 0
                ? "up"
                : "down"
              : "neutral"
          }
          sparklinePoints={analyticsData.studentSparkline}
          onClick={() => onNavigateTab("students")}
        />

        <AdminStatCard
          label="Total Courses"
          value={totalCoursesCount.toLocaleString("en-IN")}
          icon={<BookOpen className="w-5 h-5" />}
          tone="yellow"
          trend={`${activeCoursesCount} active • ${resourcesCount} notes`}
          trendDirection="neutral"
          onClick={() => onNavigateTab("books_and_notes")}
        />

        <AdminStatCard
          label="Total Bookings"
          value={totalBookingsCount.toLocaleString("en-IN")}
          icon={<CalendarCheck className="w-5 h-5" />}
          tone="green"
          trend={
            analyticsData.bookingGrowthPct !== null
              ? `${analyticsData.bookingGrowthPct >= 0 ? "+" : ""}${analyticsData.bookingGrowthPct}% vs prev`
              : `${paidOrders.length} confirmed`
          }
          trendDirection={
            analyticsData.bookingGrowthPct !== null
              ? analyticsData.bookingGrowthPct >= 0
                ? "up"
                : "down"
              : "neutral"
          }
          sparklinePoints={analyticsData.bookingSparkline}
          onClick={() => onNavigateTab("orders")}
        />

        <AdminStatCard
          label="Total Revenue"
          value={`₹${totalRevenueAmount.toLocaleString("en-IN")}`}
          icon={<IndianRupee className="w-5 h-5" />}
          tone="lavender"
          trend={
            typeof overviewMetrics?.todayRevenue === "number" && overviewMetrics.todayRevenue > 0
              ? `₹${overviewMetrics.todayRevenue.toLocaleString("en-IN")} today`
              : `${paidOrders.length} paid orders`
          }
          trendDirection="neutral"
          sparklinePoints={analyticsData.revenueSparkline}
          onClick={() => onNavigateTab("payments")}
        />
      </div>

      {/* 3. ANALYTICS + QUICK ACTIONS + BRAND PROMO CARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5 items-stretch">
        {/* Overview Analytics Chart */}
        <AdminCard className="md:col-span-2 xl:col-span-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[var(--lk-admin-primary)]" />
              <h2 className="text-base font-semibold text-[var(--lk-admin-text)]">
                Overview Analytics
              </h2>
            </div>

            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-[var(--lk-admin-text)]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#287BEA]" />
                Students ({analyticsData.currentStudentsInPeriod})
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--lk-admin-text)]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7C5CFA]" />
                Bookings ({analyticsData.currentBookingsInPeriod})
              </span>
            </div>
          </div>

          {!analyticsData.hasAnyChartData ? (
            <AdminEmptyState
              icon={<BarChart3 className="w-6 h-6" />}
              title="No activity in selected range"
              description={`No dated student registrations or bookings were recorded in ${rangeConfig.label.toLowerCase()}.`}
              action={
                dateRange !== "year" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setUserSelectedRange(true);
                      setDateRange("year");
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] text-xs font-semibold hover:bg-[var(--lk-admin-light-blue)] transition-colors cursor-pointer"
                  >
                    View This Year&apos;s Activity
                  </button>
                ) : undefined
              }
              className="py-10"
            />
          ) : (
            <div className="relative w-full">
              <svg
                viewBox={`0 0 ${chartGeometry.W} ${chartGeometry.H}`}
                className="w-full h-52 overflow-visible select-none"
                role="img"
                aria-label="Students and Bookings Analytics Chart"
              >
                <defs>
                  <linearGradient id="lkStudentsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#287BEA" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#287BEA" stopOpacity="0.01" />
                  </linearGradient>
                  <linearGradient id="lkBookingsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C5CFA" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#7C5CFA" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines & Y Labels */}
                {chartGeometry.yTicks.map((tick) => (
                  <g key={tick.val}>
                    <line
                      x1={chartGeometry.padL}
                      x2={chartGeometry.W - chartGeometry.padR}
                      y1={tick.y}
                      y2={tick.y}
                      stroke="#E5EDF6"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={chartGeometry.padL - 8}
                      y={tick.y + 3}
                      textAnchor="end"
                      className="fill-[#718096] text-[10px]"
                    >
                      {tick.val}
                    </text>
                  </g>
                ))}

                {/* Area Fills */}
                {chartGeometry.studentArea && (
                  <path d={chartGeometry.studentArea} fill="url(#lkStudentsFill)" />
                )}
                {chartGeometry.bookingArea && (
                  <path d={chartGeometry.bookingArea} fill="url(#lkBookingsFill)" />
                )}

                {/* Smooth Curves */}
                {chartGeometry.studentLine && (
                  <path
                    d={chartGeometry.studentLine}
                    fill="none"
                    stroke="#287BEA"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                )}
                {chartGeometry.bookingLine && (
                  <path
                    d={chartGeometry.bookingLine}
                    fill="none"
                    stroke="#7C5CFA"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                )}

                {/* Data Points & X-Axis Labels */}
                {analyticsData.buckets.map((bucket, idx) => {
                  const sPt = chartGeometry.studentPts[idx];
                  const bPt = chartGeometry.bookingPts[idx];
                  const isHovered = hoveredBucketIdx === idx;
                  return (
                    <g
                      key={bucket.label}
                      onMouseEnter={() => setHoveredBucketIdx(idx)}
                      onMouseLeave={() => setHoveredBucketIdx(null)}
                      className="cursor-pointer"
                    >
                      {isHovered && (
                        <line
                          x1={sPt.x}
                          x2={sPt.x}
                          y1={chartGeometry.padT}
                          y2={chartGeometry.baselineY}
                          stroke="#CBD5E1"
                          strokeDasharray="3 3"
                        />
                      )}
                      <circle
                        cx={sPt.x}
                        cy={sPt.y}
                        r={isHovered ? 5 : 3.2}
                        fill="#287BEA"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                      <circle
                        cx={bPt.x}
                        cy={bPt.y}
                        r={isHovered ? 5 : 3.2}
                        fill="#7C5CFA"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                      <text
                        x={sPt.x}
                        y={chartGeometry.H - 6}
                        textAnchor="middle"
                        className="fill-[#718096] text-[10px]"
                      >
                        {bucket.label}
                      </text>
                      {/* Invisible wide hit target for smooth hovering */}
                      <rect
                        x={sPt.x - 18}
                        y={chartGeometry.padT}
                        width={36}
                        height={chartGeometry.baselineY - chartGeometry.padT}
                        fill="transparent"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Hover Tooltip */}
              {hoveredBucketIdx !== null && analyticsData.buckets[hoveredBucketIdx] && (
                <div className="mt-2 flex items-center justify-between px-3 py-1.5 rounded-xl bg-[var(--lk-admin-bg)] border border-[var(--lk-admin-border)] text-xs">
                  <span className="font-semibold text-[var(--lk-admin-text)]">
                    {analyticsData.buckets[hoveredBucketIdx].label}
                  </span>
                  <div className="flex items-center gap-4">
                    <span className="text-[#287BEA] font-semibold">
                      Students: {analyticsData.buckets[hoveredBucketIdx].students}
                    </span>
                    <span className="text-[#7C5CFA] font-semibold">
                      Bookings: {analyticsData.buckets[hoveredBucketIdx].bookings}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </AdminCard>

        {/* Quick Actions 2x2 Grid */}
        <AdminCard className="md:col-span-1 xl:col-span-3 flex flex-col">
          <h2 className="text-base font-semibold text-[var(--lk-admin-text)] mb-3.5">
            Quick Actions
          </h2>

          <div className="grid grid-cols-2 gap-3 flex-1">
            <button
              type="button"
              onClick={onAddStudent}
              className="rounded-2xl bg-[var(--lk-admin-soft-blue)]/65 hover:bg-[var(--lk-admin-soft-blue)] border border-[var(--lk-admin-light-blue)] p-3.5 text-left transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-xl bg-[var(--lk-admin-primary)] text-white flex items-center justify-center shadow-2xs">
                  <UserPlus className="w-4 h-4" />
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--lk-admin-text-secondary)] group-hover:translate-x-0.5 transition-transform" />
              </div>
              <div className="mt-3">
                <p className="text-xs font-bold text-[var(--lk-admin-text)]">Add Student</p>
                <p className="text-[10px] text-[var(--lk-admin-text-secondary)] mt-0.5 leading-tight">
                  Register new learner
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onUploadNotes}
              className="rounded-2xl bg-[var(--lk-admin-soft-yellow)]/70 hover:bg-[var(--lk-admin-soft-yellow)] border border-[#F4DFB0] p-3.5 text-left transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-xl bg-[#E09A2B] text-white flex items-center justify-center shadow-2xs">
                  <Upload className="w-4 h-4" />
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--lk-admin-text-secondary)] group-hover:translate-x-0.5 transition-transform" />
              </div>
              <div className="mt-3">
                <p className="text-xs font-bold text-[var(--lk-admin-text)]">Upload Notes</p>
                <p className="text-[10px] text-[var(--lk-admin-text-secondary)] mt-0.5 leading-tight">
                  Add books &amp; PDFs
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onNewCoupon}
              className="rounded-2xl bg-[var(--lk-admin-soft-green)]/75 hover:bg-[var(--lk-admin-soft-green)] border border-[#BDEBD1] p-3.5 text-left transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-xl bg-[#22A96B] text-white flex items-center justify-center shadow-2xs">
                  <Percent className="w-4 h-4" />
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--lk-admin-text-secondary)] group-hover:translate-x-0.5 transition-transform" />
              </div>
              <div className="mt-3">
                <p className="text-xs font-bold text-[var(--lk-admin-text)]">New Coupon</p>
                <p className="text-[10px] text-[var(--lk-admin-text-secondary)] mt-0.5 leading-tight">
                  Create discount code
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenCarousel}
              className="rounded-2xl bg-[var(--lk-admin-lavender)]/80 hover:bg-[var(--lk-admin-lavender)] border border-[#DDD6FE] p-3.5 text-left transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-xl bg-[#6D4AE8] text-white flex items-center justify-center shadow-2xs">
                  <Layers className="w-4 h-4" />
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--lk-admin-text-secondary)] group-hover:translate-x-0.5 transition-transform" />
              </div>
              <div className="mt-3">
                <p className="text-xs font-bold text-[var(--lk-admin-text)]">Carousel</p>
                <p className="text-[10px] text-[var(--lk-admin-text-secondary)] mt-0.5 leading-tight">
                  Homepage banners
                </p>
              </div>
            </button>
          </div>
        </AdminCard>

        {/* Brand Promo Card */}
        <AdminCard
          padding="none"
          className="md:col-span-1 xl:col-span-3 overflow-hidden bg-gradient-to-br from-[#F0F7FF] via-[#E5F1FF] to-[#D6E9FF] border-[#CBE2FF] flex flex-col justify-between p-5"
        >
          <div>
            <h3 className="text-lg font-bold text-[var(--lk-admin-text)] leading-snug">
              Better Learning,
              <br />
              Brighter Future.
            </h3>
            <p className="text-xs text-[var(--lk-admin-text-secondary)] mt-1.5">
              Together with The Law Kaksha.
            </p>
          </div>

          <div className="relative w-full h-32 my-3 rounded-2xl bg-white/80 border border-white flex items-center justify-center p-2 overflow-hidden">
            <Image
              src="/images/hero/why-choose-student.jpg"
              alt="The Law Kaksha Student"
              fill
              sizes="240px"
              className="object-contain object-center"
            />
          </div>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[var(--lk-admin-text)] hover:bg-[#1E335A] text-white text-xs font-semibold transition-colors shadow-xs w-full"
          >
            <span>Visit Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </AdminCard>
      </div>

      {/* 4. RECENT BOOKINGS & TOP COURSES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Bookings Table */}
        <AdminCard className="lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-[var(--lk-admin-primary)]" />
              <h2 className="text-base font-semibold text-[var(--lk-admin-text)]">
                Recent Bookings
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("orders")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--lk-admin-primary)] hover:underline cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentBookings.length === 0 ? (
            <AdminEmptyState
              icon={<CalendarCheck className="w-6 h-6" />}
              title="No bookings recorded yet"
              description="Student orders and renewals will appear here automatically."
              className="py-10"
            />
          ) : (
            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full text-left border-collapse min-w-[540px]">
                <thead>
                  <tr className="border-b border-[var(--lk-admin-border)] text-[11px] font-semibold uppercase tracking-wider text-[var(--lk-admin-text-secondary)]">
                    <th className="py-2.5 pr-3">Student</th>
                    <th className="py-2.5 px-3">Course / Product</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 pl-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--lk-admin-border)]/70 text-xs">
                  {recentBookings.map((order) => {
                    const studentName =
                      order.personal_details?.fullName ||
                      order.student_name ||
                      order.personal_details?.email ||
                      order.user_email ||
                      "Student";
                    const productTitle =
                      order.items && order.items.length > 0
                        ? order.items[0].title || "Course Pass"
                        : "Study Pass";
                    const amount = Number(order.total_amount ?? order.total ?? 0);
                    const badge = getBookingStatusBadge(order);

                    return (
                      <tr
                        key={order.id || order.order_no}
                        className="hover:bg-[var(--lk-admin-bg)]/60 transition-colors"
                      >
                        <td className="py-3 pr-3 font-semibold text-[var(--lk-admin-text)] max-w-[140px] truncate">
                          {studentName}
                        </td>
                        <td className="py-3 px-3 text-[var(--lk-admin-text-secondary)] max-w-[160px] truncate">
                          {productTitle}
                        </td>
                        <td className="py-3 px-3 text-[var(--lk-admin-text-secondary)] whitespace-nowrap">
                          {formatShortDate(order.created_at)}
                        </td>
                        <td className="py-3 px-3 font-semibold text-[var(--lk-admin-text)] whitespace-nowrap">
                          ₹{amount.toLocaleString("en-IN")}
                        </td>
                        <td className="py-3 px-3">
                          <AdminBadge variant={badge.variant} dot>
                            {badge.label}
                          </AdminBadge>
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <button
                            type="button"
                            onClick={() => onNavigateTab("orders")}
                            className="text-xs font-semibold text-[var(--lk-admin-primary)] hover:underline cursor-pointer"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>

        {/* Top Courses */}
        <AdminCard className="lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#E09A2B]" />
              <h2 className="text-base font-semibold text-[var(--lk-admin-text)]">
                Top Courses
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("books_and_notes")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--lk-admin-primary)] hover:underline cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {topCoursesData.courses.length === 0 ? (
            <AdminEmptyState
              icon={<BookOpen className="w-6 h-6" />}
              title="No courses published yet"
              description="Add study codices or passes in Study Materials to track them here."
              className="py-10"
            />
          ) : (
            <div className="space-y-3.5">
              {topCoursesData.courses.map((course, idx) => {
                const sharePct =
                  topCoursesData.totalEnrollments > 0
                    ? Math.round((course.enrollments / topCoursesData.totalEnrollments) * 100)
                    : 0;

                return (
                  <div
                    key={course.id}
                    className="flex items-center gap-3 p-2.5 rounded-2xl bg-[var(--lk-admin-bg)]/60 border border-[var(--lk-admin-border)]/70"
                  >
                    <span className="w-5 text-xs font-bold text-[var(--lk-admin-text-secondary)] text-center shrink-0">
                      {idx + 1}
                    </span>

                    {course.cover_image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={course.cover_image}
                        alt={course.title}
                        className="w-10 h-10 rounded-xl object-cover border border-[var(--lk-admin-border)] shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] flex items-center justify-center shrink-0 border border-[var(--lk-admin-light-blue)]">
                        <BookOpen className="w-4 h-4" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[var(--lk-admin-text)] truncate">
                          {course.title}
                        </p>
                        {topCoursesData.totalEnrollments > 0 ? (
                          <span className="text-[11px] font-bold text-[var(--lk-admin-text)] shrink-0">
                            {sharePct}%
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-[var(--lk-admin-text-secondary)] shrink-0">
                            ₹{Number(course.price || 0).toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>

                      {topCoursesData.totalEnrollments > 0 ? (
                        <>
                          <p className="text-[11px] text-[var(--lk-admin-text-secondary)] mt-0.5">
                            {course.enrollments}{" "}
                            {course.enrollments === 1 ? "enrollment" : "enrollments"}
                          </p>
                          <div className="w-full h-1.5 rounded-full bg-white border border-[var(--lk-admin-border)] mt-1.5 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[var(--lk-admin-primary)] transition-all duration-300"
                              style={{ width: `${Math.max(4, sharePct)}%` }}
                            />
                          </div>
                        </>
                      ) : (
                        <p className="text-[11px] text-[var(--lk-admin-text-secondary)] mt-0.5">
                          {course.category || "Course"} • No paid enrollments recorded yet
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </AdminCard>
      </div>

      {/* 5. LIVE WEBSITE ANNOUNCEMENT & STUDENT CODEX PASSES SHORTCUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Live Website Announcement Bar */}
        <AdminCard className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
                announcement.enabled
                  ? "bg-[var(--lk-admin-soft-green)] border-[#BDEBD1] text-[#157347]"
                  : "bg-[var(--lk-admin-bg)] border-[var(--lk-admin-border)] text-[var(--lk-admin-text-secondary)]"
              }`}
            >
              <Megaphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-[var(--lk-admin-text)]">
                  Live Website Announcement Bar
                </h3>
                <AdminBadge variant={announcement.enabled ? "success" : "neutral"} dot>
                  {announcement.enabled ? "Active & Visible" : "Currently Hidden"}
                </AdminBadge>
              </div>
              <p className="text-xs text-[var(--lk-admin-text-secondary)] mt-1 line-clamp-2">
                {announcement.enabled
                  ? announcement.text || "Your marquee announcement is broadcasting across the site."
                  : "Announcement bar is turned off. Turn it on to show broadcast ticker to students."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab("broadcast")}
            className="px-4 py-2 rounded-full bg-[var(--lk-admin-soft-blue)] border border-[var(--lk-admin-light-blue)] hover:bg-[var(--lk-admin-light-blue)] text-[var(--lk-admin-primary)] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer self-start sm:self-center"
          >
            <span>Configure Broadcast</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </AdminCard>

        {/* Student Dashboard Codex Passes Banner */}
        <AdminCard className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[var(--lk-admin-lavender)] text-[#6D4AE8] flex items-center justify-center shrink-0 border border-[#DDD6FE]">
              <Megaphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-[var(--lk-admin-text)]">
                  Student Dashboard Codex Passes
                </h3>
                <AdminBadge variant={promoBanners.enabled ? "success" : "danger"} dot>
                  {promoBanners.enabled ? "Active on /student" : "Hidden"}
                </AdminBadge>
              </div>
              <p className="text-xs text-[var(--lk-admin-text-secondary)] mt-1">
                {promoBanners.caCard.title} (₹{promoBanners.caCard.price}) •{" "}
                {promoBanners.comboCard.title} (₹{promoBanners.comboCard.price})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab("promo_banners")}
            className="px-4 py-2 rounded-full bg-[var(--lk-admin-text)] hover:bg-[#1E335A] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer self-start sm:self-center"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Configure Codex Passes</span>
          </button>
        </AdminCard>
      </div>
    </div>
  );
}
