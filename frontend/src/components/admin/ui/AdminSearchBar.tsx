"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

export function AdminSearchBar({
  value,
  onChange,
  placeholder = "Search anything...",
  className,
  ariaLabel = "Search",
}: AdminSearchBarProps) {
  return (
    <div className={cn("relative w-full", className)}>
      <Search
        aria-hidden="true"
        className="w-4 h-4 text-[var(--lk-admin-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full min-w-0 min-h-[44px] pl-10 pr-9 py-2.5 rounded-full bg-[var(--lk-admin-surface)] border border-[var(--lk-admin-border)] text-sm sm:text-xs font-medium text-[var(--lk-admin-text)] placeholder:text-[var(--lk-admin-text-secondary)] focus:outline-none focus:border-[var(--lk-admin-primary)] focus:ring-3 focus:ring-[var(--lk-admin-primary)]/15 transition-all"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="w-7 h-7 rounded-full hover:bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-text-secondary)] hover:text-[var(--lk-admin-text)] flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
