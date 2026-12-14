"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { LogOut, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminSidebarNavItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  badge?: number | string;
}

export interface AdminSidebarProps {
  navItems: AdminSidebarNavItem[];
  activeHub: string;
  onSelectHub: (hubId: string) => void;
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
  onLogout: () => void;
  adminName?: string;
  adminRole?: string;
  adminEmail?: string;
  adminAvatarUrl?: string;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminSidebar({
  navItems,
  activeHub,
  onSelectHub,
  sidebarOpen,
  onCloseSidebar,
  onLogout,
  adminName = "Admin",
  adminRole = "Administrator",
  adminEmail,
  adminAvatarUrl,
}: AdminSidebarProps) {
  const initials = getInitials(adminName);

  React.useEffect(() => {
    if (!sidebarOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseSidebar();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen, onCloseSidebar]);

  return (
    <>
      {/* Mobile / Tablet Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F1B33]/40 backdrop-blur-xs lg:hidden"
          onClick={onCloseSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Admin Navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[244px] shrink-0 bg-[var(--lk-admin-surface)] border-r border-[var(--lk-admin-border)] flex flex-col h-[100dvh] transition-transform duration-300 lg:sticky lg:top-0 lg:translate-x-0",
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        )}
      >
        {/* Top Official Brand Logo */}
        <div className="px-4 py-3.5 border-b border-[var(--lk-admin-border)] flex items-center justify-between gap-2 shrink-0">
          <Link href="/" className="flex items-center shrink-0">
            <div className="relative h-9 w-36">
              <Image
                src="/assets/logo-transparent.png"
                alt="The Law Kaksha"
                fill
                sizes="144px"
                className="object-contain object-left"
                priority
              />
            </div>
          </Link>

          <button
            type="button"
            onClick={onCloseSidebar}
            aria-label="Close sidebar"
            className="lg:hidden w-8 h-8 rounded-full bg-[var(--lk-admin-bg)] text-[var(--lk-admin-text-secondary)] hover:text-[var(--lk-admin-text)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 6 Main Navigation Hubs (independently scrollable when viewport is short) */}
        <nav className="flex-1 min-h-0 px-3 py-3 space-y-1 overflow-y-auto overscroll-contain">
          {navItems.map((nav) => {
            const Icon = nav.icon;
            const isActive = activeHub === nav.id;
            const hasBadge =
              nav.badge !== undefined &&
              (typeof nav.badge === "number" ? nav.badge > 0 : Boolean(nav.badge));

            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => onSelectHub(nav.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] transition-all duration-150 cursor-pointer text-left min-h-[40px]",
                  isActive
                    ? "bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] font-semibold shadow-2xs"
                    : "text-[var(--lk-admin-text)]/85 hover:bg-[var(--lk-admin-bg)] hover:text-[var(--lk-admin-text)] font-medium"
                )}
              >
                <Icon
                  className={cn(
                    "shrink-0 w-[18px] h-[18px]",
                    isActive
                      ? "text-[var(--lk-admin-primary)]"
                      : "text-[var(--lk-admin-text-secondary)]"
                  )}
                />
                <span className="min-w-0 flex-1 truncate leading-snug">
                  {nav.label}
                </span>
                {hasBadge && (
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0",
                      nav.badge === "LIVE"
                        ? "bg-[var(--lk-admin-soft-green)] text-[#157347] border border-[#BDEBD1]"
                        : isActive
                        ? "bg-white text-[var(--lk-admin-primary)]"
                        : "bg-[var(--lk-admin-bg)] text-[var(--lk-admin-text-secondary)]"
                    )}
                  >
                    {nav.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom 3D Promotional Card + Profile + Logout */}
        <div className="p-3 space-y-2.5 border-t border-[var(--lk-admin-border)] shrink-0 bg-[var(--lk-admin-surface)] shadow-[0_-4px_12px_-6px_rgba(20,35,63,0.06)]">
          {/* Law Kaksha 3D Student Promo Card */}
          <div className="hidden sm:block rounded-2xl bg-gradient-to-b from-[#EAF4FF] to-[#D8ECFF] border border-[#CBE2FF] p-2.5 text-center">
            <div className="relative w-full h-24 rounded-xl bg-white flex items-center justify-center overflow-hidden p-1.5 mb-2">
              <Image
                src="/images/hero/why-choose-student.jpg"
                alt="The Law Kaksha"
                fill
                sizes="196px"
                className="object-contain object-center"
              />
            </div>
            <p className="text-[11px] font-bold text-[var(--lk-admin-text)] leading-tight">
              Learn. Practice. Excel.
            </p>
          </div>

          {/* Admin Identity */}
          <div
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[var(--lk-admin-bg)] border border-[var(--lk-admin-border)]"
            title={adminEmail || adminName}
          >
            {adminAvatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={adminAvatarUrl}
                alt={adminName}
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-[var(--lk-admin-light-blue)]"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] text-xs font-bold flex items-center justify-center shrink-0 border border-[var(--lk-admin-light-blue)]">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[var(--lk-admin-text)] truncate leading-tight">
                {adminName}
              </p>
              <p className="text-[10px] text-[var(--lk-admin-text-secondary)] truncate leading-tight mt-0.5">
                {adminRole}
              </p>
            </div>
          </div>

          {/* Logout Action */}
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 min-h-[38px] rounded-xl border border-[var(--lk-admin-border)] bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 text-[var(--lk-admin-text-secondary)] text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
