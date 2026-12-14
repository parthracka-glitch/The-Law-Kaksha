"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  RefreshCw,
  Download,
  CheckCircle2,
  RotateCcw,
  User,
  Phone,
  Mail,
  MapPin,
  X,
  ShoppingBag,
} from "lucide-react";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminEmptyState,
  AdminFilter,
  AdminPageHeader,
  AdminSearchBar,
} from "./ui";

interface OrderRecord {
  id: string;
  order_no?: string;
  user_id?: string;
  user_email?: string;
  student_name?: string;
  student_phone?: string;
  total_amount?: number;
  subtotal?: number;
  discount_amount?: number;
  status: "paid" | "pending" | "refunded" | "failed" | "COMPLETED" | "PENDING" | "FAILED";
  created_at: string;
  is_renewal?: boolean;
  renewal_count?: number;
  expires_at?: string | null;
  expiry_status?: "active" | "expiring_soon" | "expired" | "revoked" | "pending";
  days_remaining?: number | null;
  personal_details?: {
    fullName?: string;
    email?: string;
    phone?: string;
    city?: string;
    state?: string;
    targetExam?: string;
  };
  items?: {
    id: string;
    title: string;
    price: number;
    quantity: number;
  }[];
  entitlement_id?: string;
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export function AdminOrdersTab({ adminFetch, showToast }: { adminFetch: (url: string, init?: RequestInit) => Promise<Response>; showToast: (msg: string) => void }) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const adminFetchRef = useRef(adminFetch);

  useEffect(() => {
    adminFetchRef.current = adminFetch;
  }, [adminFetch]);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminFetchRef.current("/api/admin/orders");
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setOrders(data.data);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleRefund = async (orderId: string) => {
    if (!confirm("Are you sure you want to issue a full refund for this booking? This will automatically revoke all associated course entitlements.")) {
      return;
    }

    try {
      setActionLoading(true);
      const res = await adminFetch(`/api/admin/orders/${orderId}/refund`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        showToast("Order refunded and access revoked successfully.");
        fetchOrders();
        setSelectedOrder(null);
      } else {
        alert(data.message || "Failed to process refund.");
      }
    } catch (err) {
      alert("Error processing refund: " + errorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRecheckPayment = async (orderId: string) => {
    try {
      setActionLoading(true);
      const res = await adminFetch(`/api/admin/orders/${orderId}/recheck`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        if (data.reconciled || data.status === "COMPLETED") {
          showToast("Payment verified with gateway. Access restored.");
        } else {
          showToast("Order is still marked as pending on gateway.");
        }
        fetchOrders();
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder((prev) => (prev ? { ...prev, status: data.status === "COMPLETED" ? "paid" : prev.status } : null));
        }
      } else {
        alert(data.message || "Failed to recheck payment.");
      }
    } catch (err) {
      alert("Error rechecking payment: " + errorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleGrantManual = async (orderId: string) => {
    if (!confirm("Are you sure you want to manually grant digital course access for this candidate? This action is audited.")) {
      return;
    }

    try {
      setActionLoading(true);
      const res = await adminFetch(`/api/admin/orders/${orderId}/grant-manual`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: "Manual grant by administrator from orders dashboard" }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("Access granted manually. Audit record created.");
        fetchOrders();
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder((prev) => (prev ? { ...prev, status: "paid" } : null));
        }
      } else {
        alert(data.message || "Failed to grant access.");
      }
    } catch (err) {
      alert("Error granting access: " + errorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRenewBooking = async (orderId: string) => {
    try {
      setActionLoading(true);
      const res = await adminFetch(`/api/admin/orders/${orderId}/renew`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days: 30 }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || "Booking renewed for 30 days.");
        fetchOrders();
        setSelectedOrder(null);
      } else {
        alert(data.message || "Failed to renew booking.");
      }
    } catch (err) {
      alert("Error renewing booking: " + errorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const res = await adminFetch("/api/admin/export/orders");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `orders-export-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      showToast("Orders CSV exported successfully.");
    } catch {
      alert("Export failed.");
    }
  };

  const filtered = orders.filter((o) => {
    const term = search.toLowerCase();
    const orderRef = (o.order_no || o.id || "").toLowerCase();
    const name = (o.personal_details?.fullName || o.student_name || "").toLowerCase();
    const email = (o.personal_details?.email || o.user_email || "").toLowerCase();

    const matchesSearch = orderRef.includes(term) || name.includes(term) || email.includes(term);
    const st = (o.status || "").toLowerCase();
    const matchesFilter =
      filter === "all"
        ? true
        : filter === "renewals"
        ? Boolean(o.is_renewal)
        : filter === "expired"
        ? o.expiry_status === "expired"
        : filter === "active"
        ? o.expiry_status === "active" || o.expiry_status === "expiring_soon"
        : filter === "paid"
        ? st === "paid" || st === "completed"
        : st === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header & Export Action */}
      <AdminPageHeader
        title="Subscription Bookings & Orders"
        subtitle="Inspect student personal snapshots, track 30-day expiry & renewals, process refunds, and manage access rights."
        actions={
          <div className="flex items-center gap-2.5">
            <AdminButton
              variant="secondary"
              size="sm"
              onClick={fetchOrders}
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />}
            >
              Refresh
            </AdminButton>
            <AdminButton
              variant="navy"
              size="sm"
              onClick={handleExportCSV}
              leftIcon={<Download className="w-3.5 h-3.5" />}
            >
              Export CSV
            </AdminButton>
          </div>
        }
      />

      {/* Filter & Search Bar */}
      <AdminCard padding="sm" className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <AdminSearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search order ref, student, email..."
          className="w-full lg:w-72 shrink-0"
        />

        <AdminFilter
          value={filter}
          onChange={setFilter}
          options={[
            { id: "all", label: "All" },
            { id: "active", label: "Active Passes" },
            { id: "expired", label: "Expired" },
            { id: "renewals", label: "Renewals" },
            { id: "paid", label: "Paid" },
            { id: "pending", label: "Pending" },
            { id: "refunded", label: "Refunded" },
          ]}
        />
      </AdminCard>

      {/* Orders Table */}
      <AdminCard padding="none" className="overflow-hidden">
        {filtered.length === 0 ? (
          <AdminEmptyState
            icon={<ShoppingBag className="w-6 h-6" />}
            title="No orders found"
            description="No bookings or subscriptions match your current search or filter criteria."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[780px]">
              <thead className="bg-[var(--lk-admin-bg)] text-[var(--lk-admin-text-secondary)] font-bold uppercase tracking-wider border-b border-[var(--lk-admin-border)]">
                <tr>
                  <th className="p-4">Order Ref</th>
                  <th className="p-4">Candidate</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Expiry Date</th>
                  <th className="p-4">Booked On</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--lk-admin-border)]">
                {filtered.map((order) => {
                  const name = order.personal_details?.fullName || order.student_name || "Aspirant";
                  const email = order.personal_details?.email || order.user_email || "N/A";
                  const exam = order.personal_details?.targetExam || "CA Foundation";
                  const dateStr = new Date(order.created_at).toLocaleDateString("en-IN", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  });
                  const expiryStr = order.expires_at
                    ? new Date(order.expires_at).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "—";

                  return (
                    <tr key={order.id} className="hover:bg-[var(--lk-admin-bg)]/60 transition-colors">
                      <td className="p-4 font-mono font-bold text-[var(--lk-admin-text)]">
                        {order.order_no || order.id}
                        <p className="text-[10px] font-sans font-normal text-[var(--lk-admin-text-secondary)] mt-0.5">{exam}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-[var(--lk-admin-text)]">{name}</p>
                        <p className="text-[11px] text-[var(--lk-admin-text-secondary)]">{email}</p>
                      </td>
                      <td className="p-4">
                        {order.is_renewal ? (
                          <AdminBadge variant="lavender">
                            Renewal{order.renewal_count ? ` #${order.renewal_count}` : ""}
                          </AdminBadge>
                        ) : (
                          <AdminBadge variant="info">
                            New Booking
                          </AdminBadge>
                        )}
                      </td>
                      <td className="p-4 font-bold text-[var(--lk-admin-text)]">
                        ₹{order.total_amount || 0}
                      </td>
                      <td className="p-4">
                        <AdminBadge
                          variant={
                            order.status === "paid" || order.status === "COMPLETED"
                              ? "success"
                              : order.status === "refunded"
                              ? "danger"
                              : "warning"
                          }
                          dot
                        >
                          {order.status}
                        </AdminBadge>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-[var(--lk-admin-text)]">{expiryStr}</p>
                        {order.expiry_status === "expired" && (
                          <AdminBadge variant="danger" className="mt-1">
                            Expired
                          </AdminBadge>
                        )}
                        {order.expiry_status === "expiring_soon" && (
                          <AdminBadge variant="warning" className="mt-1">
                            Expiring ({order.days_remaining}d left)
                          </AdminBadge>
                        )}
                        {order.expiry_status === "active" && (
                          <AdminBadge variant="success" className="mt-1">
                            Active ({order.days_remaining}d left)
                          </AdminBadge>
                        )}
                      </td>
                      <td className="p-4 text-[var(--lk-admin-text-secondary)]">{dateStr}</td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="px-3 py-1.5 rounded-xl border border-[var(--lk-admin-border)] bg-white hover:bg-[var(--lk-admin-soft-blue)]/40 text-[var(--lk-admin-text)] font-semibold text-xs transition-colors"
                        >
                          Inspect Snapshot
                        </button>

                        <button
                          onClick={() => handleRecheckPayment(order.id)}
                          disabled={actionLoading}
                          className="px-2.5 py-1.5 rounded-xl border border-[var(--lk-admin-light-blue)] bg-[var(--lk-admin-soft-blue)] hover:bg-[var(--lk-admin-light-blue)] text-[var(--lk-admin-primary)] font-semibold text-xs transition-colors"
                          title="Verify payment with Razorpay gateway"
                        >
                          Re-check
                        </button>

                        {order.status !== "paid" && (
                          <button
                            onClick={() => handleGrantManual(order.id)}
                            disabled={actionLoading}
                            className="px-2.5 py-1.5 rounded-xl bg-[var(--lk-admin-soft-green)] hover:bg-emerald-100 text-[#157347] font-semibold text-xs border border-[#BDEBD1] transition-colors"
                            title="Grant digital entitlement manually"
                          >
                            Grant Access
                          </button>
                        )}

                        {order.status === "paid" && (
                          <button
                            onClick={() => handleRefund(order.id)}
                            className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs border border-red-200 transition-colors"
                          >
                            Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      {/* Snapshot Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-8 shadow-2xl border border-[#E7E4E7] space-y-5 relative max-h-[92dvh] overflow-y-auto">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute right-6 top-6 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Personal Details Snapshot (§10 DPDP)
              </span>
              <h3 className="text-xl font-serif font-bold text-[#221D1D] mt-0.5">
                Order {selectedOrder.order_no || selectedOrder.id}
              </h3>
            </div>

            {/* Candidate Info Box */}
            <div className="bg-[#F7F7F5] p-5 rounded-2xl border border-[#E7E4E7] space-y-3 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <User className="w-4 h-4 text-slate-400" />
                <span className="font-semibold">Full Name:</span>
                <span>{selectedOrder.personal_details?.fullName || selectedOrder.student_name || "N/A"}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="font-semibold">Email:</span>
                <span>{selectedOrder.personal_details?.email || selectedOrder.user_email || "N/A"}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="w-4 h-4 text-slate-400" />
                <span className="font-semibold">Phone:</span>
                <span>{selectedOrder.personal_details?.phone || selectedOrder.student_phone || "N/A"}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span className="font-semibold">Location:</span>
                <span>
                  {selectedOrder.personal_details?.city || "N/A"}, {selectedOrder.personal_details?.state || "N/A"}
                </span>
              </div>
            </div>

            {/* Purchased Items Box */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2">
                Purchased Pass Items
              </h4>
              <div className="space-y-2">
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-semibold text-slate-800">{item.title}</span>
                    <span className="font-bold text-[#221D1D]">₹{item.price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions in Modal */}
            <div className="pt-4 border-t border-[#E7E4E7] flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleRecheckPayment(selectedOrder.id)}
                disabled={actionLoading}
                className="px-3 py-2 rounded-xl border border-[#AED7E9] bg-sky-50 hover:bg-sky-100 text-sky-800 font-semibold text-xs transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${actionLoading ? "animate-spin" : ""}`} />
                <span>Re-check Payment</span>
              </button>

              <button
                onClick={() => handleRenewBooking(selectedOrder.id)}
                disabled={actionLoading}
                className="px-3 py-2 rounded-xl bg-[#005A9C] hover:bg-[#004478] text-white font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${actionLoading ? "animate-spin" : ""}`} />
                <span>Renew +30 Days</span>
              </button>

              {selectedOrder.status !== "paid" && selectedOrder.status !== "COMPLETED" && (
                <button
                  onClick={() => handleGrantManual(selectedOrder.id)}
                  disabled={actionLoading}
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Grant Access Manually</span>
                </button>
              )}

              {selectedOrder.status === "paid" && (
                <button
                  onClick={() => handleRefund(selectedOrder.id)}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Issue Full Refund &amp; Revoke</span>
                </button>
              )}

              <button
                onClick={() => setSelectedOrder(null)}
                className="ml-auto px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
