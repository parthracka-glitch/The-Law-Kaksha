"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Download, RefreshCw, CreditCard } from "lucide-react";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminEmptyState,
  AdminLoadingState,
  AdminPageHeader,
  AdminSearchBar,
} from "./ui";

interface PaymentRecord {
  id: string;
  order_id: string;
  gateway: string;
  gateway_payment_id?: string;
  gateway_order_id?: string;
  amount: number;
  currency: string;
  status: string;
  created_at: string;
}

export function AdminPaymentsTab({
  adminFetch,
  showToast,
}: {
  adminFetch: (url: string, init?: RequestInit) => Promise<Response>;
  showToast: (msg: string) => void;
}) {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminFetch("/api/admin/payments");
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setPayments(data.data);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleExport = async (entity: "orders" | "payments" | "students" | "expenses") => {
    try {
      const res = await adminFetch(`/api/admin/export/${entity}`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${entity}-export-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      showToast(`${entity.toUpperCase()} CSV exported.`);
    } catch {
      alert("Failed to export: " + entity);
    }
  };

  const filtered = payments.filter((p) => {
    const term = search.toLowerCase();
    const pid = (p.gateway_payment_id || p.id || "").toLowerCase();
    const oid = (p.order_id || "").toLowerCase();
    return pid.includes(term) || oid.includes(term);
  });

  const getStatusVariant = (status: string) => {
    const s = status.toLowerCase();
    if (s === "captured" || s === "paid" || s === "completed" || s === "success") {
      return "success" as const;
    }
    if (s === "pending" || s === "created") {
      return "warning" as const;
    }
    if (s === "failed" || s === "refunded") {
      return "danger" as const;
    }
    return "info" as const;
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Payments Ledger & Data Exports"
        subtitle="Inspect all payment gateway transactions and download statutory reconciliation CSV files."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <AdminButton
              variant="secondary"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={() => handleExport("orders")}
            >
              Orders CSV
            </AdminButton>
            <AdminButton
              variant="secondary"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={() => handleExport("payments")}
            >
              Payments CSV
            </AdminButton>
            <AdminButton
              variant="secondary"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={() => handleExport("expenses")}
            >
              Expenses CSV
            </AdminButton>
            <AdminButton
              variant="navy"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={() => handleExport("students")}
            >
              Students CSV
            </AdminButton>
          </div>
        }
      />

      {/* Search & Refresh */}
      <AdminCard padding="sm" className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <AdminSearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search Payment ID or Order ID..."
          className="w-full sm:w-80"
        />

        <AdminButton
          variant="secondary"
          size="sm"
          onClick={loadPayments}
          leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />}
        >
          Refresh
        </AdminButton>
      </AdminCard>

      {/* Ledger */}
      <AdminCard padding="none" className="overflow-hidden">
        {loading && payments.length === 0 ? (
          <AdminLoadingState variant="table" label="Loading payment transactions..." />
        ) : filtered.length === 0 ? (
          <AdminEmptyState
            icon={<CreditCard className="w-6 h-6" />}
            title="No payment transactions found"
            description={
              search
                ? "Try clearing your search query to view all payment records."
                : "No payment gateway transactions recorded yet."
            }
          />
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[var(--lk-admin-border)]">
              {filtered.map((pay) => (
                <div key={pay.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-[var(--lk-admin-text)] truncate">
                        {pay.gateway_payment_id || pay.id}
                      </p>
                      <p className="font-mono text-[11px] text-[var(--lk-admin-text-secondary)] truncate">
                        Order: {pay.order_id}
                      </p>
                    </div>
                    <AdminBadge variant={getStatusVariant(pay.status)} dot>
                      {pay.status}
                    </AdminBadge>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="font-bold text-[var(--lk-admin-text)]">
                      ₹{pay.amount} {pay.currency}
                    </span>
                    <span className="text-[11px] text-[var(--lk-admin-text-secondary)]">
                      {pay.gateway?.toUpperCase()} • {new Date(pay.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[680px]">
                <thead className="bg-[var(--lk-admin-bg)] text-[var(--lk-admin-text-secondary)] font-bold uppercase tracking-wider border-b border-[var(--lk-admin-border)]">
                  <tr>
                    <th className="p-4">Payment Ref</th>
                    <th className="p-4">Order Ref</th>
                    <th className="p-4">Gateway</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--lk-admin-border)]">
                  {filtered.map((pay) => (
                    <tr key={pay.id} className="hover:bg-[var(--lk-admin-bg)]/60 transition-colors">
                      <td className="p-4 font-mono font-bold text-[var(--lk-admin-text)]">
                        {pay.gateway_payment_id || pay.id}
                      </td>
                      <td className="p-4 font-mono text-[var(--lk-admin-text-secondary)]">
                        {pay.order_id}
                      </td>
                      <td className="p-4 uppercase text-[11px] font-semibold text-[var(--lk-admin-text)]">
                        {pay.gateway}
                      </td>
                      <td className="p-4 font-bold text-[var(--lk-admin-text)]">
                        ₹{pay.amount} {pay.currency}
                      </td>
                      <td className="p-4">
                        <AdminBadge variant={getStatusVariant(pay.status)} dot>
                          {pay.status}
                        </AdminBadge>
                      </td>
                      <td className="p-4 text-[var(--lk-admin-text-secondary)]">
                        {new Date(pay.created_at).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </AdminCard>
    </div>
  );
}
