"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type AdminBadgeVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "lavender"
  | "neutral";

export interface AdminBadgeProps {
  variant?: AdminBadgeVariant;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}

const BADGE_CLASSES: Record<AdminBadgeVariant, string> = {
  success: "bg-[var(--lk-admin-soft-green)] text-[#157347] border-[#BDEBD1]",
  warning: "bg-[var(--lk-admin-soft-yellow)] text-[#996515] border-[#F4DFB0]",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  info: "bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] border-[var(--lk-admin-light-blue)]",
  lavender: "bg-[var(--lk-admin-lavender)] text-[#5B3CE0] border-[#DDD6FE]",
  neutral: "bg-slate-100 text-[var(--lk-admin-text-secondary)] border-[var(--lk-admin-border)]",
};

const DOT_CLASSES: Record<AdminBadgeVariant, string> = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
  info: "bg-[var(--lk-admin-primary)]",
  lavender: "bg-[#6D4AE8]",
  neutral: "bg-slate-400",
};

export function AdminBadge({
  variant = "neutral",
  dot = false,
  className,
  children,
}: AdminBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap",
        BADGE_CLASSES[variant],
        className
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn("w-1.5 h-1.5 rounded-full shrink-0", DOT_CLASSES[variant])}
        />
      )}
      {children}
    </span>
  );
}
