"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "navy" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<AdminButtonProps["variant"]>, string> = {
  primary:
    "bg-[var(--lk-admin-primary)] hover:bg-[var(--lk-admin-primary-hover)] text-white shadow-xs",
  secondary:
    "bg-[var(--lk-admin-surface)] hover:bg-[var(--lk-admin-soft-blue)]/50 text-[var(--lk-admin-text)] border border-[var(--lk-admin-border)]",
  navy: "bg-[var(--lk-admin-text)] hover:bg-[#0D192E] text-white shadow-xs",
  ghost:
    "bg-transparent hover:bg-[var(--lk-admin-soft-blue)]/60 text-[var(--lk-admin-text)]",
  danger: "bg-rose-600 hover:bg-rose-700 text-white shadow-xs",
};

const SIZE_CLASSES: Record<NonNullable<AdminButtonProps["size"]>, string> = {
  sm: "px-3.5 py-2 text-xs min-h-[38px] rounded-xl",
  md: "px-4 py-2.5 text-xs sm:text-sm min-h-[42px] rounded-xl",
  lg: "px-5 py-3 text-sm min-h-[46px] rounded-2xl",
};

export function AdminButton({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  leftIcon,
  rightIcon,
  className,
  children,
  type = "button",
  ...props
}: AdminButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 cursor-pointer active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed disabled:active:scale-100 whitespace-nowrap",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
}
