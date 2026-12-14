"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bell, Menu, UploadCloud, ArrowRight } from "lucide-react";
import { AdminSearchBar } from "./AdminSearchBar";
import { cn } from "@/lib/utils";

export interface AdminQuickSearchResult {
  id: string;
  label: string;
  sublabel: string;
  category: string;
  targetTab: string;
}

export interface AdminTopbarProps {
  title: string;
  subtitle?: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  searchResults?: AdminQuickSearchResult[];
  onSelectSearchResult?: (result: AdminQuickSearchResult) => void;
  onOpenMobileMenu: () => void;
  onUploadPdf: () => void;
  isAtlasConnected: boolean;
  announcementLive?: boolean;
  onNavigateTab?: (tab: string) => void;
  adminName?: string;
  adminAvatarUrl?: string;
}

function getAdminInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminTopbar({
  title,
  searchQuery,
  onSearchChange,
  searchResults = [],
  onSelectSearchResult,
  onOpenMobileMenu,
  onUploadPdf,
  isAtlasConnected,
  announcementLive = false,
  onNavigateTab,
  adminName = "Admin",
  adminAvatarUrl,
}: AdminTopbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showSearchDropdown =
    searchFocused && searchQuery.trim().length > 0 && searchResults.length > 0;

  return (
    <header className="sticky top-0 z-20 bg-[var(--lk-admin-surface)]/95 backdrop-blur-md border-b border-[var(--lk-admin-border)] px-3 sm:px-6 py-3 flex items-center justify-between gap-3">
      {/* Left: Mobile Menu + Global Search */}
      <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden min-w-[44px] min-h-[44px] rounded-xl bg-[var(--lk-admin-bg)] border border-[var(--lk-admin-border)] text-[var(--lk-admin-text)] hover:bg-[var(--lk-admin-soft-blue)] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div
          ref={searchRef}
          onFocus={() => setSearchFocused(true)}
          className="relative flex-1 max-w-md min-w-0"
        >
          <AdminSearchBar
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={`Search anything in ${title}...`}
            ariaLabel="Global Admin Search"
          />

          {showSearchDropdown && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-[var(--lk-admin-border)] shadow-[var(--lk-admin-shadow-modal)] p-1.5 z-50 max-h-72 overflow-y-auto">
              {searchResults.slice(0, 6).map((res) => (
                <button
                  key={`${res.category}-${res.id}`}
                  type="button"
                  onClick={() => {
                    onSelectSearchResult?.(res);
                    setSearchFocused(false);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-[var(--lk-admin-bg)] text-left transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--lk-admin-text)] truncate">
                      {res.label}
                    </p>
                    <p className="text-[11px] text-[var(--lk-admin-text-secondary)] truncate">
                      {res.sublabel}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] text-[10px] font-bold shrink-0">
                    {res.category}
                    <ArrowRight className="w-2.5 h-2.5" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Upload PDF + Live DB Status + Notification Bell + Avatar */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onUploadPdf}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-all cursor-pointer min-h-[38px]"
          title="Upload PDF Study Material from Phone or Computer"
        >
          <UploadCloud className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Upload PDF</span>
        </button>

        <div
          className={cn(
            "hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border",
            isAtlasConnected
              ? "bg-[var(--lk-admin-soft-green)] text-[#157347] border-[#BDEBD1]"
              : "bg-[var(--lk-admin-soft-yellow)] text-[#996515] border-[#F4DFB0]"
          )}
        >
          <span
            className={cn(
              "w-2 h-2 rounded-full shrink-0",
              isAtlasConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
            )}
          />
          <span>{isAtlasConnected ? "Database Connected" : "Local Sync Active"}</span>
        </div>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Platform Notifications"
            className="relative w-10 h-10 rounded-full bg-[var(--lk-admin-bg)] hover:bg-[var(--lk-admin-soft-blue)] border border-[var(--lk-admin-border)] text-[var(--lk-admin-text)] flex items-center justify-center cursor-pointer transition-colors"
          >
            <Bell className="w-4 h-4" />
            {announcementLive && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[var(--lk-admin-primary)]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-[var(--lk-admin-border)] shadow-[var(--lk-admin-shadow-modal)] p-3 z-50 space-y-2 text-xs">
              <p className="font-bold text-[var(--lk-admin-text)] px-1">
                System Status
              </p>
              <div className="p-2.5 rounded-xl bg-[var(--lk-admin-bg)] border border-[var(--lk-admin-border)]">
                <p className="font-semibold text-[var(--lk-admin-text)]">
                  {isAtlasConnected ? "MongoDB Atlas Connected" : "Local Cache Sync Active"}
                </p>
                <p className="text-[11px] text-[var(--lk-admin-text-secondary)] mt-0.5">
                  {announcementLive
                    ? "Top announcement marquee is currently LIVE."
                    : "Announcement bar is currently paused."}
                </p>
              </div>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab("broadcast");
                    setNotifOpen(false);
                  }}
                  className="w-full py-2 rounded-xl bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] font-semibold hover:bg-[var(--lk-admin-light-blue)] transition-colors cursor-pointer"
                >
                  Manage Broadcasts &rarr;
                </button>
              )}
            </div>
          )}
        </div>

        {/* Admin Avatar */}
        {adminAvatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={adminAvatarUrl}
            alt={adminName}
            title={adminName}
            className="hidden sm:block w-10 h-10 rounded-full object-cover border border-[var(--lk-admin-light-blue)] shrink-0"
          />
        ) : (
          <div
            className="hidden sm:flex w-10 h-10 rounded-full bg-[var(--lk-admin-soft-blue)] text-[var(--lk-admin-primary)] border border-[var(--lk-admin-light-blue)] items-center justify-center text-xs font-bold shrink-0"
            title={adminName}
          >
            {getAdminInitials(adminName)}
          </div>
        )}
      </div>
    </header>
  );
}
