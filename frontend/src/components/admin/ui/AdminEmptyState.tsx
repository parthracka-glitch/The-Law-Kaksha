"use client";

import React from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { AdminCard } from "./AdminCard";

export interface AdminEmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function AdminEmptyState({
  icon,
  title,
  description,
  action,
  className,
}: AdminEmptyStateProps) {
  return (
    <AdminCard
      padding="lg"
      className={cn("text-center flex flex-col items-center justify-center space-y-3", className)}
    >
      <div className="w-12 h-12 rounded-2xl bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] flex items-center justify-center">
        {icon || <Inbox className="w-6 h-6" />}
      </div>
      <div className="space-y-1 max-w-sm">
        <h3 className="text-sm sm:text-base font-semibold text-[var(--lk-admin-text)]">
          {title}
        </h3>
        {description && (
          <p className="text-xs text-[var(--lk-admin-text-secondary)] leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action && <div className="pt-1">{action}</div>}
    </AdminCard>
  );
}
