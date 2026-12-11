"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface AdminSectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function AdminSectionHeader({
  title,
  subtitle,
  icon,
  action,
  className,
}: AdminSectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3",
        className
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {icon && (
          <span className="w-8 h-8 rounded-xl bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] flex items-center justify-center shrink-0">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-semibold text-[var(--lk-admin-text)] truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-[var(--lk-admin-text-secondary)] truncate mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
