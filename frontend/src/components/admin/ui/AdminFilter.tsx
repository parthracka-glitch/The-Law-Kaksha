"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface AdminFilterOption {
  id: string;
  label: string;
  count?: number;
}

export interface AdminFilterProps {
  options: AdminFilterOption[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}

export function AdminFilter({
  options,
  value,
  onChange,
  className,
}: AdminFilterProps) {
  return (
    <div
      role="tablist"
      className={cn(
        "flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 max-w-full",
        className
      )}
    >
      {options.map((opt) => {
        const isActive = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.id)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 border",
              isActive
                ? "bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] border-[var(--lk-admin-light-blue)] shadow-2xs"
                : "bg-[var(--lk-admin-surface)] text-[var(--lk-admin-text-secondary)] border-[var(--lk-admin-border)] hover:text-[var(--lk-admin-text)] hover:bg-[var(--lk-admin-bg)]"
            )}
          >
            <span>{opt.label}</span>
            {typeof opt.count === "number" && (
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                  isActive
                    ? "bg-white text-[var(--lk-admin-primary)]"
                    : "bg-[var(--lk-admin-bg)] text-[var(--lk-admin-text-secondary)]"
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
