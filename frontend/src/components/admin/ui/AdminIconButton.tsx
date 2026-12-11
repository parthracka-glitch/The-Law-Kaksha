"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface AdminIconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "subtle" | "danger";
  size?: "sm" | "md";
}

const VARIANT_CLASSES: Record<NonNullable<AdminIconButtonProps["variant"]>, string> = {
  default:
    "bg-[var(--lk-admin-surface)] border border-[var(--lk-admin-border)] text-[var(--lk-admin-text)] hover:bg-[var(--lk-admin-soft-blue)]",
  primary:
    "bg-[var(--lk-admin-soft-blue)] border border-[var(--lk-admin-light-blue)] text-[var(--lk-admin-primary)] hover:bg-[var(--lk-admin-light-blue)]",
  subtle:
    "bg-transparent text-[var(--lk-admin-text-secondary)] hover:text-[var(--lk-admin-text)] hover:bg-[var(--lk-admin-soft-blue)]/60",
  danger:
    "bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100",
};

export function AdminIconButton({
  variant = "default",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: AdminIconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0",
        size === "sm" ? "w-9 h-9" : "w-10 h-10 min-w-[40px] min-h-[40px]",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
