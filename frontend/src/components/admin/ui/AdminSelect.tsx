"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminSelectOption {
  value: string;
  label: string;
}

export interface AdminSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options?: AdminSelectOption[];
}

export function AdminSelect({
  label,
  error,
  helperText,
  required,
  options,
  id,
  className,
  children,
  ...props
}: AdminSelectProps) {
  const selectId =
    id || (label ? `admin-select-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : undefined);

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold text-[var(--lk-admin-text)]"
        >
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          required={required}
          className={cn(
            "w-full min-w-0 min-h-[44px] pl-3.5 pr-9 py-2.5 rounded-xl bg-[var(--lk-admin-surface)] border text-sm sm:text-xs font-medium text-[var(--lk-admin-text)] appearance-none focus:outline-none transition-all cursor-pointer",
            error
              ? "border-rose-400 focus:border-rose-500 focus:ring-3 focus:ring-rose-500/15"
              : "border-[var(--lk-admin-border)] focus:border-[var(--lk-admin-primary)] focus:ring-3 focus:ring-[var(--lk-admin-primary)]/15",
            props.disabled && "bg-slate-50 text-[var(--lk-admin-text-secondary)] cursor-not-allowed",
            className
          )}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="w-4 h-4 text-[var(--lk-admin-text-secondary)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
        />
      </div>
      {error ? (
        <p className="text-[11px] font-semibold text-rose-600">{error}</p>
      ) : helperText ? (
        <p className="text-[11px] text-[var(--lk-admin-text-secondary)]">{helperText}</p>
      ) : null}
    </div>
  );
}
