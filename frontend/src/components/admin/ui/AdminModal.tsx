"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: "sm" | "md" | "lg" | "xl";
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AdminModalProps["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export function AdminModal({
  open,
  onClose,
  title,
  subtitle,
  size = "md",
  footer,
  children,
  className,
}: AdminModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F1B33]/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "bg-[var(--lk-admin-surface)] border border-[var(--lk-admin-border)] rounded-t-[26px] sm:rounded-[26px] w-full max-h-[92vh] flex flex-col overflow-hidden shadow-[var(--lk-admin-shadow-modal)]",
          SIZE_CLASSES[size],
          className
        )}
      >
        {/* Header */}
        <div className="px-5 py-4 sm:px-6 border-b border-[var(--lk-admin-border)] bg-[#F9FBFF] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-[var(--lk-admin-text)] truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[var(--lk-admin-text-secondary)] truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-[var(--lk-admin-bg)] hover:bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-text-secondary)] hover:text-[var(--lk-admin-text)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 overscroll-contain">
          {children}
        </div>

        {/* Optional Footer */}
        {footer && (
          <div className="px-5 py-3.5 sm:px-6 border-t border-[var(--lk-admin-border)] bg-[#F9FBFF] flex flex-wrap items-center justify-end gap-2.5 shrink-0 pb-safe">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
