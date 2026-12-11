"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface AdminCardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
  hoverable?: boolean;
}

const PADDING_MAP = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export function AdminCard({
  padding = "md",
  hoverable = false,
  className,
  children,
  ...props
}: AdminCardProps) {
  return (
    <div
      className={cn(
        "bg-[var(--lk-admin-surface)] border border-[var(--lk-admin-border)] rounded-[22px] shadow-[var(--lk-admin-shadow-card)]",
        PADDING_MAP[padding],
        hoverable &&
          "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-12px_rgba(20,35,63,0.14)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
