"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/features/landing/components/Footer";
import { FloatingWhatsAppSupport } from "@/components/FloatingWhatsAppSupport";
import { apiRequest } from "@/lib/api";
import { downloadOrderReceiptPdf } from "@/lib/receiptPdf";
import {
  CheckCircle2,
  ShieldCheck,
  BookOpen,
  ArrowRight,
  Download,
  FileText,
  Calendar,
  CreditCard,
  Headphones,
  Mail,
  Scale,
  Check,
  X,
} from "lucide-react";

interface OrderPersonalDetails {
  fullName?: string;
  email?: string;
}

interface OrderItem {
  id?: string;
  title?: string;
  name?: string;
  price?: number;
  quantity?: number;
}

interface OrderRecord {
  id?: string;
  orderId?: string;
  order_no?: string;
  razorpayPaymentId?: string;
  payment_id?: string;
  paymentMethod?: string;
  payment_method?: string;
  status?: string;
  createdAt?: string;
  created_at?: string;
  date?: string;
  customer_name?: string;
  customerName?: string;
  studentName?: string;
  customer_email?: string;
  customerEmail?: string;
  studentEmail?: string;
  personalDetails?: OrderPersonalDetails;
  personal_details?: OrderPersonalDetails;
  total_amount?: number;
  amount?: number;
  total?: number;
  totalAmount?: number;
  discountGiven?: number;
  item?: string;
  activePlanTitle?: string;
  items?: OrderItem[];
}

interface OrderApiPayload extends OrderRecord {
  order?: OrderRecord;
}

export default function OrderSuccessPage() {
  const params = useParams();
  const orderNo = (params?.orderNo as string) || "LK-ORD-RECENT";
  const [order, setOrder] = useState<OrderRecord | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const cached = localStorage.getItem("lawkaksha_last_order");
      return cached ? (JSON.parse(cached) as OrderRecord) : null;
    } catch {
      return null;
    }
  });
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    // Fetch official verified order from backend
    async function fetchOrder() {
      try {
        const res = await apiRequest<OrderApiPayload>(`/api/orders/${orderNo}`);
        if (res.success && res.data) {
          const orderObj = res.data.order || res.data;
          if (isMounted) setOrder((prev) => ({ ...prev, ...orderObj }));
        }
      } catch {
        // Keep cached/minimal state if unauthenticated or offline
      }
    }
    fetchOrder();
    return () => {
      isMounted = false;
    };
  }, [orderNo]);

  const studentName =
    order?.customer_name ||
    order?.customerName ||
    order?.studentName ||
    order?.personalDetails?.fullName ||
    order?.personal_details?.fullName ||
    "Enrolled Student";

  const studentEmail =
    order?.customer_email ||
    order?.customerEmail ||
    order?.studentEmail ||
    order?.personalDetails?.email ||
    order?.personal_details?.email;

  const totalPaid =
    typeof order?.total_amount === "number"
      ? order.total_amount
      : typeof order?.totalAmount === "number"
      ? order.totalAmount
      : typeof order?.amount === "number"
      ? order.amount
      : typeof order?.total === "number"
      ? order.total
      : 0;

  const rawDate = order?.createdAt || order?.created_at || order?.date;
  const formattedDate = rawDate
    ? new Date(rawDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

  const paymentMethod =
    order?.payment_method ||
    order?.paymentMethod ||
    "Razorpay (UPI / Card)";

  const paymentId = order?.razorpayPaymentId || order?.payment_id;

  const lineItems =
    Array.isArray(order?.items) && order.items.length > 0
      ? order.items.map((item) => ({
          title: item.title || item.name || "Law Kaksha Study Module",
          quantity: item.quantity || 1,
          price: typeof item.price === "number" ? item.price : totalPaid,
        }))
      : [
          {
            title:
              order?.activePlanTitle ||
              order?.item ||
              "CA Foundation — Paper 2: Business Laws",
            quantity: 1,
            price: totalPaid,
          },
        ];

  const primaryCourseTitle = lineItems.map((i) => i.title).join(", ");

  const handleDownloadPdf = () => {
    downloadOrderReceiptPdf({
      orderNo: order?.order_no || order?.orderId || orderNo,
      paymentId,
      dateFormatted: formattedDate,
      paymentMethod,
      studentName,
      studentEmail,
      items: lineItems,
      discountGiven: order?.discountGiven,
      totalPaid,
    });
  };

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden flex flex-col justify-between text-[#102347]"
      style={{
        background:
          "linear-gradient(180deg, #E8F3FF 0%, #FBF8EF 38%, #FDFCF8 75%, #FFFFFF 100%)",
      }}
    >
      {/* Top Navbar */}
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14 w-full space-y-8">
        {/* 1. PAYMENT SUCCESSFUL HERO */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 md:grid-cols-12 items-center gap-6 pt-2"
        >
          {/* Left: Checkmark + Thank You Heading */}
          <div className="md:col-span-7 text-center md:text-left flex flex-col items-center md:items-start space-y-3">
            <div className="w-16 h-16 rounded-full bg-[#DCFCE7] border-2 border-[#86EFAC] text-[#16A34A] flex items-center justify-center shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0] text-[11px] font-extrabold uppercase tracking-wider">
              Payment Successful
            </span>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#102347] tracking-tight leading-[1.12]">
              Thank You for Your Purchase!
            </h1>

            <p className="text-sm sm:text-base text-[#4A607D] font-medium">
              Your learning journey starts now.
              <span
                aria-hidden="true"
                className="block w-28 h-1 bg-[#D4AF37]/75 rounded-full mt-2 mx-auto md:mx-0"
              />
            </p>
          </div>

          {/* Right: 3D Law Student Illustration */}
          <div className="md:col-span-5 flex justify-center md:justify-end">
            <div className="relative w-full max-w-[260px] sm:max-w-[300px] rounded-[28px] overflow-hidden border border-white/90 shadow-[0_18px_42px_-16px_rgba(16,35,71,0.18)] bg-white">
              <Image
                src="/images/hero/why-choose-student.jpg"
                alt="Law Kaksha student celebrating course enrollment"
                width={600}
                height={480}
                priority
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </motion.section>

        {/* 2. ORDER CONFIRMED CARD */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="bg-white border border-[#E5EBF3] rounded-[28px] p-5 sm:p-8 shadow-[0_16px_44px_-18px_rgba(16,35,71,0.14)] space-y-5"
        >
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EDF2F7]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#102347] text-white flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#102347] leading-tight">
                  Order Confirmed
                </h2>
                <p className="text-xs text-[#5E738E] font-medium mt-0.5">
                  Order ID:{" "}
                  <span className="font-mono font-bold text-[#102347]">
                    {order?.order_no || order?.orderId || orderNo}
                  </span>
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0] text-xs font-bold">
              <Check className="w-3.5 h-3.5" />
              Paid
            </span>
          </div>

          {/* Date & Payment Method Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm bg-[#F8FBFF] border border-[#E6EFF8] rounded-2xl p-3.5">
            <div className="flex items-center gap-2.5 text-[#3D526F]">
              <Calendar className="w-4 h-4 text-[#1E56A0] shrink-0" />
              <span>
                Date: <strong className="text-[#102347]">{formattedDate}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-[#3D526F]">
              <CreditCard className="w-4 h-4 text-[#1E56A0] shrink-0" />
              <span>
                Payment Method:{" "}
                <strong className="text-[#102347]">{paymentMethod}</strong>
              </span>
            </div>
          </div>

          {/* Enrolled Student Summary */}
          {(studentName || studentEmail) && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E738E] px-1">
              <span>
                Student: <strong className="text-[#102347]">{studentName}</strong>
              </span>
              {studentEmail && (
                <span>
                  Email: <strong className="text-[#102347]">{studentEmail}</strong>
                </span>
              )}
            </div>
          )}

          {/* Line Items */}
          <div className="divide-y divide-[#EDF2F7] border border-[#EDF2F7] rounded-2xl overflow-hidden">
            {lineItems.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="flex items-center justify-between gap-4 p-4 bg-white"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#102347] text-[#F6D88C] flex items-center justify-center shrink-0">
                    <Scale className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-heading text-sm font-bold text-[#102347] truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#5E738E] font-medium">
                      Qty: {item.quantity} • Instant Digital DRM Codex
                    </div>
                  </div>
                </div>
                <div className="font-heading text-sm sm:text-base font-extrabold text-[#102347] shrink-0">
                  ₹{Number(item.price || 0).toLocaleString("en-IN")}
                </div>
              </div>
            ))}

            {/* Total Row */}
            <div className="flex items-center justify-between px-4 py-3.5 bg-[#FBF9F2]">
              <span className="font-heading text-sm font-extrabold text-[#102347]">
                Total Paid
              </span>
              <span className="font-heading text-lg font-extrabold text-[#102347]">
                ₹{Number(totalPaid).toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Primary & Receipt Action Buttons */}
          <div className="space-y-3 pt-1">
            <Link
              href="/student"
              className="w-full py-3.5 px-6 rounded-full bg-[#102347] hover:bg-[#193566] text-white font-bold text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
            >
              <span>Go to My Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="w-full py-3 px-5 rounded-full bg-[#EAF4FF] hover:bg-[#D8EDFF] border border-[#BFDCFF] text-[#102347] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] min-h-[44px]"
              >
                <Download className="w-4 h-4 text-[#1D6CE0]" />
                <span>Download Receipt PDF</span>
              </button>

              <button
                type="button"
                onClick={() => setReceiptModalOpen(true)}
                className="w-full py-3 px-5 rounded-full bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#102347] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] min-h-[44px]"
              >
                <FileText className="w-4 h-4 text-[#4A607D]" />
                <span>View Order Receipt</span>
              </button>
            </div>
          </div>
        </motion.section>

        {/* 3. YOUR COURSE IS READY SECTION */}
        <section className="space-y-4">
          <div className="flex items-center justify-center gap-3">
            <span className="hidden sm:block h-px w-16 bg-[#E2D9C5]" />
            <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#102347] text-center">
              Your Course Is Ready!
            </h2>
            <span className="hidden sm:block h-px w-16 bg-[#E2D9C5]" />
          </div>

          <div className="bg-white border border-[#E5EBF3] rounded-[28px] p-5 sm:p-8 shadow-[0_14px_36px_-16px_rgba(16,35,71,0.12)] space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-6">
              {/* 3D Book Cover Visual */}
              <div className="sm:col-span-4 flex justify-center">
                <div className="w-36 h-48 rounded-2xl bg-gradient-to-br from-[#102347] via-[#1B3B73] to-[#0D1C3A] p-4 flex flex-col items-center justify-between text-center shadow-[0_18px_32px_-12px_rgba(16,35,71,0.4)] border-l-4 border-[#D4AF37]">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#F6D88C]">
                    The Law Kaksha
                  </span>
                  <div className="space-y-1">
                    <p className="font-heading text-xs font-extrabold text-white leading-snug line-clamp-3">
                      {primaryCourseTitle}
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#F6D88C]">
                    <Scale className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Course Highlights */}
              <div className="sm:col-span-8 space-y-3 text-center sm:text-left">
                <h3 className="font-heading text-lg sm:text-xl font-extrabold text-[#102347]">
                  {primaryCourseTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#4A607D] leading-relaxed">
                  Access your digital codex, smart revision notes and solved
                  case problems directly in your Student Dashboard.
                </p>

                <ul className="space-y-2 pt-1 text-xs sm:text-sm font-semibold text-[#102347]">
                  <li className="flex items-center justify-center sm:justify-start gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-[#FFF6DC] text-[#A96E0E] flex items-center justify-center shrink-0">
                      <BookOpen className="w-3.5 h-3.5" />
                    </span>
                    <span>Digital Study Codex</span>
                  </li>
                  <li className="flex items-center justify-center sm:justify-start gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-[#EAF4FF] text-[#1D6CE0] flex items-center justify-center shrink-0">
                      <FileText className="w-3.5 h-3.5" />
                    </span>
                    <span>Smart Revision Question Bank</span>
                  </li>
                  <li className="flex items-center justify-center sm:justify-start gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-[#EAF4FF] text-[#1D6CE0] flex items-center justify-center shrink-0">
                      <Scale className="w-3.5 h-3.5" />
                    </span>
                    <span>
                      Provisions &rarr; Application &rarr; Conclusion Framework
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <Link
              href="/student"
              className="w-full py-3.5 px-6 rounded-full bg-[#102347] hover:bg-[#193566] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
            >
              <span>Start Learning Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* 4. WHAT HAPPENS NEXT (3 STEPS + TRUST BAR) */}
        <section className="space-y-5 pt-2">
          <h2 className="font-heading text-xl font-extrabold text-[#102347] text-center">
            What happens next?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { step: "1", text: "Open your dashboard" },
              { step: "2", text: "Choose your study material" },
              { step: "3", text: "Start learning at your pace" },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white border border-[#E5EBF3] rounded-2xl p-4 flex items-center gap-3 shadow-2xs"
              >
                <span className="w-8 h-8 rounded-full bg-[#FFF5DA] border border-[#EED9A1] text-[#8C6D1F] font-extrabold text-sm flex items-center justify-center shrink-0">
                  {item.step}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#102347]">
                  {item.text}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#E7F7EC] border border-[#BCE6C9] py-3 px-4 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-[#166534]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Instant access • Secure payment • Study anytime</span>
          </div>

          {/* 5. CUSTOMER SUPPORT CARD */}
          <div className="rounded-2xl bg-[#FFF7E3] border border-[#F0DFB5] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-10 h-10 rounded-full bg-white text-[#102347] border border-[#E6D4A5] flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <div className="font-heading text-sm font-extrabold text-[#102347]">
                  Need help?
                </div>
                <div className="text-xs text-[#5E6E82] font-medium">
                  We&apos;re here to support your preparation.
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="mailto:lawkaksha@gmail.com"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#102347] hover:text-[#1D6CE0] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#1D6CE0]" />
                <span>lawkaksha@gmail.com</span>
              </a>
              <Link
                href="/contact"
                className="px-4 py-2 rounded-full bg-white border border-[#E6D4A5] text-xs font-bold text-[#102347] hover:bg-[#FFFDF7] transition-colors"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Inline Official Order Receipt Preview Modal */}
      {receiptModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0A192F]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Official Order Receipt"
        >
          <div className="bg-white rounded-[28px] max-w-lg w-full border border-[#DCEBFF] shadow-2xl overflow-hidden">
            <div className="bg-[#102347] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-heading text-base font-extrabold">
                  Official Order Receipt
                </h3>
                <p className="text-[11px] text-[#B8D7FF]">
                  The Law Kaksha • {order?.order_no || order?.orderId || orderNo}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptModalOpen(false)}
                aria-label="Close receipt preview"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3 bg-[#F5FAFF] p-3.5 rounded-2xl border border-[#DCEBFF]">
                <div>
                  <div className="text-[10px] font-bold text-[#5E738E] uppercase">
                    Student
                  </div>
                  <div className="font-bold text-[#102347] truncate">
                    {studentName}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#5E738E] uppercase">
                    Date
                  </div>
                  <div className="font-bold text-[#102347]">{formattedDate}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#5E738E] uppercase">
                    Payment Method
                  </div>
                  <div className="font-bold text-[#102347]">{paymentMethod}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#5E738E] uppercase">
                    Status
                  </div>
                  <div className="font-bold text-[#16A34A]">Paid &amp; Verified</div>
                </div>
              </div>

              {paymentId && (
                <div className="text-xs text-[#5E738E]">
                  Transaction ID:{" "}
                  <span className="font-mono font-bold text-[#102347]">
                    {paymentId}
                  </span>
                </div>
              )}

              <div className="border border-[#EDF2F7] rounded-2xl divide-y divide-[#EDF2F7]">
                {lineItems.map((item, idx) => (
                  <div
                    key={`modal-${item.title}-${idx}`}
                    className="flex justify-between items-center p-3"
                  >
                    <span className="font-semibold text-[#102347] pr-3">
                      {item.title} × {item.quantity}
                    </span>
                    <span className="font-bold text-[#102347] shrink-0">
                      ₹{Number(item.price || 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between items-center p-3 bg-[#FBF9F2] font-extrabold text-[#102347]">
                  <span>Total Paid</span>
                  <span>₹{Number(totalPaid).toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setReceiptModalOpen(false)}
                  className="px-4 py-2.5 rounded-full border border-[#CBD5E1] text-xs font-bold text-[#102347] hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="px-5 py-2.5 rounded-full bg-[#102347] hover:bg-[#193566] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Receipt PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <FloatingWhatsAppSupport />
    </div>
  );
}
