"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface AdminInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function AdminInput({
  label,
  error,
  helperText,
  required,
  id,
  className,
  ...props
}: AdminInputProps) {
  const inputId = id || (label ? `admin-input-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : undefined);

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-[var(--lk-admin-text)]"
        >
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}
      <input
        id={inputId}
        required={required}
        className={cn(
          "w-full min-w-0 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--lk-admin-surface)] border text-sm sm:text-xs font-medium text-[var(--lk-admin-text)] placeholder:text-[var(--lk-admin-text-secondary)]/75 focus:outline-none transition-all",
          error
            ? "border-rose-400 focus:border-rose-500 focus:ring-3 focus:ring-rose-500/15"
            : "border-[var(--lk-admin-border)] focus:border-[var(--lk-admin-primary)] focus:ring-3 focus:ring-[var(--lk-admin-primary)]/15",
          props.disabled && "bg-slate-50 text-[var(--lk-admin-text-secondary)] cursor-not-allowed",
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-[11px] font-semibold text-rose-600">{error}</p>
      ) : helperText ? (
        <p className="text-[11px] text-[var(--lk-admin-text-secondary)]">{helperText}</p>
      ) : null}
    </div>
  );
}
