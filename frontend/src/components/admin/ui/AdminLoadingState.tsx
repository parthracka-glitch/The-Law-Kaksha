"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { AdminCard } from "./AdminCard";

export interface AdminLoadingStateProps {
  label?: string;
  variant?: "spinner" | "cards" | "table";
  className?: string;
}

export function AdminLoadingState({
  label = "Loading data...",
  variant = "spinner",
  className,
}: AdminLoadingStateProps) {
  if (variant === "cards") {
    return (
      <div className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4", className)}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <AdminCard key={idx} padding="sm" className="animate-pulse space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[var(--lk-admin-soft-blue)]" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-20 rounded bg-slate-200" />
                <div className="h-5 w-24 rounded bg-slate-200" />
              </div>
            </div>
          </AdminCard>
        ))}
      </div>
    );
  }

  if (variant === "table") {
    return (
      <AdminCard padding="md" className={cn("animate-pulse space-y-3", className)}>
        <div className="h-8 w-full rounded-xl bg-[var(--lk-admin-bg)]" />
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="h-11 w-full rounded-xl bg-slate-100" />
        ))}
      </AdminCard>
    );
  }

  return (
    <AdminCard
      padding="lg"
      className={cn("flex flex-col items-center justify-center gap-2.5 text-center", className)}
    >
      <Loader2 className="w-7 h-7 animate-spin text-[var(--lk-admin-primary)]" />
      <p className="text-xs font-medium text-[var(--lk-admin-text-secondary)]">
        {label}
      </p>
    </AdminCard>
  );
}
