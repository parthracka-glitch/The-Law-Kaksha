"use client";

import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { AdminCard } from "./AdminCard";

export type AdminStatTone = "blue" | "yellow" | "green" | "lavender";

export interface AdminStatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  tone?: AdminStatTone;
  trend?: string;
  trendDirection?: "up" | "down" | "neutral";
  sparklinePoints?: number[];
  onClick?: () => void;
  className?: string;
}

const TONE_CLASSES: Record<
  AdminStatTone,
  { iconBg: string; iconText: string; stroke: string }
> = {
  blue: {
    iconBg: "bg-[var(--lk-admin-soft-blue)]",
    iconText: "text-[var(--lk-admin-primary)]",
    stroke: "#287BEA",
  },
  yellow: {
    iconBg: "bg-[var(--lk-admin-soft-yellow)]",
    iconText: "text-[#B7791F]",
    stroke: "#E09A2B",
  },
  green: {
    iconBg: "bg-[var(--lk-admin-soft-green)]",
    iconText: "text-[#1E8E5A]",
    stroke: "#22A96B",
  },
  lavender: {
    iconBg: "bg-[var(--lk-admin-lavender)]",
    iconText: "text-[#6D4AE8]",
    stroke: "#7C5CFA",
  },
};

export function AdminStatCard({
  label,
  value,
  icon,
  tone = "blue",
  trend,
  trendDirection = "up",
  sparklinePoints,
  onClick,
  className,
}: AdminStatCardProps) {
  const palette = TONE_CLASSES[tone];
  const hasSparkline = Array.isArray(sparklinePoints) && sparklinePoints.length >= 2;
  const minVal = hasSparkline ? Math.min(...sparklinePoints) : 0;
  const maxVal = hasSparkline ? Math.max(...sparklinePoints) : 1;
  const range = maxVal - minVal || 1;
  const pointsAttr = hasSparkline
    ? sparklinePoints
        .map((pt, idx) => {
          const x = (idx / Math.max(1, sparklinePoints.length - 1)) * 72;
          const y = 26 - ((pt - minVal) / range) * 20;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ")
    : "";

  return (
    <AdminCard
      padding="sm"
      hoverable={Boolean(onClick)}
      onClick={onClick}
      className={cn(
        "h-full min-w-0 flex items-center justify-between gap-3",
        onClick && "cursor-pointer",
        className
      )}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div
          className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
            palette.iconBg,
            palette.iconText
          )}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--lk-admin-text-secondary)] truncate">
            {label}
          </p>
          <p className="text-xl sm:text-[22px] font-bold text-[var(--lk-admin-text)] tracking-tight leading-tight mt-0.5 truncate">
            {value}
          </p>
          {trend && (
            <div
              className={cn(
                "inline-flex items-center gap-1 text-[11px] font-semibold mt-0.5",
                trendDirection === "down"
                  ? "text-rose-600"
                  : trendDirection === "neutral"
                  ? "text-[var(--lk-admin-text-secondary)]"
                  : "text-emerald-600"
              )}
            >
              {trendDirection === "up" && <TrendingUp className="w-3 h-3" />}
              {trendDirection === "down" && <TrendingDown className="w-3 h-3" />}
              <span>{trend}</span>
            </div>
          )}
        </div>
      </div>

      {hasSparkline && (
        <svg
          viewBox="0 0 72 30"
          className="w-16 h-8 shrink-0 hidden sm:block"
          fill="none"
          aria-hidden="true"
        >
          <polyline
            points={pointsAttr}
            stroke={palette.stroke}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </AdminCard>
  );
}
