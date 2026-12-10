"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { AdminCard } from "./AdminCard";

export interface AdminTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "center" | "right";
  className?: string;
  render: (row: T, index: number) => React.ReactNode;
}

export interface AdminTableProps<T> {
  columns: AdminTableColumn<T>[];
  data: T[];
  rowKey: (row: T, index: number) => string;
  onRowClick?: (row: T) => void;
  emptyState?: React.ReactNode;
  minWidthClass?: string;
  className?: string;
}

export function AdminTable<T>({
  columns,
  data,
  rowKey,
  onRowClick,
  emptyState,
  minWidthClass = "min-w-[680px]",
  className,
}: AdminTableProps<T>) {
  return (
    <AdminCard padding="none" className={cn("overflow-hidden", className)}>
      <div className="w-full overflow-x-auto">
        <table className={cn("w-full text-left text-xs", minWidthClass)}>
          <thead className="bg-[#F7FAFE] text-[var(--lk-admin-text-secondary)] font-semibold uppercase tracking-wider border-b border-[var(--lk-admin-border)]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    "px-4 py-3.5 text-[11px]",
                    col.align === "right" && "text-right",
                    col.align === "center" && "text-center",
                    col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--lk-admin-border)]">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-8 text-center">
                  {emptyState || (
                    <span className="text-xs text-[var(--lk-admin-text-secondary)]">
                      No records found.
                    </span>
                  )}
                </td>
              </tr>
            ) : (
              data.map((row, index) => (
                <tr
                  key={rowKey(row, index)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    "transition-colors hover:bg-[var(--lk-admin-bg)]/70",
                    onRowClick && "cursor-pointer"
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        "px-4 py-3.5 text-[var(--lk-admin-text)] align-middle",
                        col.align === "right" && "text-right",
                        col.align === "center" && "text-center",
                        col.className
                      )}
                    >
                      {col.render(row, index)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminCard>
  );
}
