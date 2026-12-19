/**
 * The Law Kaksha - Entitlement & Payment Fulfillment Service
 * Handles idempotent entitlement grants, payment creation, triple-path reconciliation,
 * and fail-closed integrity guarantees for digital access.
 */

const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const Database = require("../db/database");
const { isConnected } = require("../db/mongo");

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (keyId && keySecret) {
    try {
      return new Razorpay({ key_id: keyId, key_secret: keySecret });
    } catch (e) {
      console.warn("[Razorpay] Client initialization warning:", e.message);
    }
  }
  return null;
}

/**
 * Idempotently grant digital entitlement for an order.
 * Fails loudly in production if MongoDB is unavailable.
 */
async function grantEntitlement(orderIdOrRecord, options = {}) {
  const {
    gatewayPaymentId,
    gatewayOrderId,
    paymentMethod = "UPI / Razorpay",
    grantedBy = "razorpay_verify",
    notes = "",
    adminUser = null,
    rawPayload = null,
  } = options;

  // 1. Fail Loudly in Production if MongoDB is unavailable
  if (process.env.NODE_ENV === "production" && !isConnected()) {
    const errMsg = "CRITICAL_DATABASE_UNAVAILABLE: Payment fulfillment cannot proceed because MongoDB Atlas is disconnected in production.";
    console.error(`[EntitlementService] ${errMsg}`);
    throw new Error(errMsg);
  }

  // 2. Locate Order Record (MongoDB Atlas first when connected, then local JSON fallback)
  const ordersTable = Database.table("orders");
  let order = null;
  if (typeof orderIdOrRecord === "object" && orderIdOrRecord !== null) {
    order = orderIdOrRecord;
  } else {
    const searchId = String(orderIdOrRecord).trim();
    if (isConnected()) {
      try {
        const Order = require("../models/Order");
        const mongoOrder = await Order.findOne({
          $or: [
            { id: searchId },
            { gateway_order_id: searchId },
            { order_no: searchId },
          ],
        }).lean();
        if (mongoOrder) {
          order = mongoOrder;
        }
      } catch (e) {
        console.warn("[EntitlementService] Mongo Order lookup warning:", e.message);
      }
    }
    if (!order) {
      order =
        ordersTable.findById(searchId) ||
        ordersTable.findOne(
          (o) => o.id === searchId || o.gateway_order_id === searchId || o.order_no === searchId
        );
    }
  }

  if (!order) {
    return {
      success: false,
      error: "ORDER_NOT_FOUND",
      message: `Order record not found for reference: ${orderIdOrRecord}`,
    };
  }

  const entitlementsTable = Database.table("entitlements");
  const paymentsTable = Database.table("payments");
  const usersTable = Database.table("users");
  const coursesTable = Database.table("courses");
  const nowCheck = new Date();

  // 3. Idempotency Check: only short-circuit if order is COMPLETED AND an active, NON-EXPIRED entitlement exists
  let existingEntitlement = entitlementsTable.findOne(
    (e) => e.order_id === order.id && e.status === "active" && (!e.expires_at || new Date(e.expires_at) > nowCheck)
  );
  if (!existingEntitlement && isConnected()) {
    try {
      const Entitlement = require("../models/Entitlement");
      existingEntitlement = await Entitlement.findOne({
        order_id: order.id,
        status: "active",
        expires_at: { $gt: nowCheck },
      }).lean();
    } catch (e) {
      console.warn("[EntitlementService] Mongo entitlement idempotency check warning:", e.message);
    }
  }
  if ((order.status === "COMPLETED" || order.status === "paid") && existingEntitlement) {
    let student = usersTable.findOne(
      (u) => u.id === existingEntitlement.user_id || u.email === existingEntitlement.user_email
    );
    if (!student && isConnected()) {
      try {
        const User = require("../models/User");
        student = await User.findOne({
          $or: [
            ...(existingEntitlement.user_id ? [{ id: existingEntitlement.user_id }] : []),
            ...(existingEntitlement.user_email ? [{ email: existingEntitlement.user_email }] : []),
          ],
        }).lean();
      } catch (_) {}
    }
    return {
      success: true,
      alreadyGranted: true,
      message: "Entitlement already active and valid for this order.",
      order,
      student,
      entitlement: existingEntitlement,
    };
  }

  // 4. Extract and Normalize Customer Details
  const email = (
    order.customer_email ||
    order.personal_details?.email ||
    order.userEmail ||
    ""
  ).toLowerCase().trim();

  const name =
    order.customer_name ||
    order.personal_details?.fullName ||
    order.personal_details?.name ||
    "Enrolled Student";

  const phone =
    order.customer_phone ||
    order.personal_details?.phone ||
    "";

  const targetExam =
    order.target_exam ||
    order.personal_details?.targetExam ||
    "CA Foundation Paper 2: Business Laws";

  const isCSEET = targetExam.toLowerCase().includes("cseet");

  // 5. Find or Create Student User (check MongoDB Atlas first so existing accounts keep their canonical ID)
  let student = null;
  if (isConnected() && email) {
    try {
      const User = require("../models/User");
      student = await User.findOne({
        $or: [{ email }, { student_id: email }],
      }).lean();
    } catch (_) {}
  }
  if (!student) {
    student = usersTable.findOne(
      (u) => (u.email && u.email.toLowerCase() === email) || (email && u.student_id === email)
    );
  }

  const studentRoll =
    student?.student_id ||
    (isCSEET
      ? `LRK-2026-CS${Math.floor(1000 + Math.random() * 9000)}`
      : `LRK-2026-CA${Math.floor(1000 + Math.random() * 9000)}`);

  const tempPassword = student?.tempPassword || `Law@${Math.floor(1000 + Math.random() * 9000)}`;
  const passwordHash = student?.password_hash || bcrypt.hashSync(tempPassword, 10);
  const deviceId = options.deviceId || order.deviceId || `DEV-${Date.now()}`;
  const deviceName = options.deviceName || order.deviceName || "Primary Device";

  // 6. Determine Unlocked Courses, Items & Access Duration
  const hasQBank = (order.items || []).some((item) => {
    const s = String(item.id || item.item_id || item.title || "").toLowerCase();
    return s.includes("qbank") || s.includes("question-bank") || s.includes("question bank");
  });

  const hasCombo = (order.items || []).some((item) => {
    const s = String(item.id || item.item_id || item.title || "").toLowerCase();
    return s.includes("combo") || s.includes("all-access") || s.includes("master");
  });

  const hasCa = hasCombo || (order.items || []).some((item) => {
    const s = String(item.id || item.item_id || item.title || "").toLowerCase();
    if (s.includes("qbank") || s.includes("question-bank") || s.includes("question bank")) return false;
    return s.includes("ca-foundation") || s.includes("foundation") || s.includes("vol1") || s.includes("codex") || s.includes("paper-2") || s.includes("contract") || s.includes("business-law");
  }) || (!isCSEET && !hasQBank && (order.items || []).length > 0);

  const hasCs = hasCombo || (order.items || []).some((item) => {
    const s = String(item.id || item.item_id || item.title || "").toLowerCase();
    return s.includes("cseet") || s.includes("vol2") || s.includes("communication") || s.includes("management");
  }) || (isCSEET && !hasQBank && (order.items || []).length > 0);

  const targetCourseIds = [];
  if (hasCa) targetCourseIds.push("ca-foundation-paper-2");
  if (hasCs) targetCourseIds.push("cseet-business-communication");
  if (hasQBank) targetCourseIds.push("course-ca-qbank");
  if (targetCourseIds.length === 0) {
    targetCourseIds.push(isCSEET ? "cseet-business-communication" : "ca-foundation-paper-2");
  }

  let primaryCourseId = targetCourseIds[0];

  let accessDays = 30; // default 1-month validity matching Course model

  const unlockedItemIds = new Set(student?.unlockedItemIds || []);

  (order.items || []).forEach((item) => {
    const itemId = String(item.id || item.item_id || "").toLowerCase();
    unlockedItemIds.add(itemId);

    if (itemId.includes("qbank") || itemId.includes("question-bank")) {
      if (!hasCa && !hasCs) primaryCourseId = "course-ca-qbank";
    } else if (itemId.includes("cseet")) {
      primaryCourseId = "cseet-business-communication";
    } else if (itemId.includes("ca-foundation") || itemId.includes("vol1") || itemId.includes("codex")) {
      primaryCourseId = "ca-foundation-paper-2";
    }
  });

  // Check Course metadata in Database for configured accessDays
  const courseRecord = coursesTable.findOne((c) => c.id === primaryCourseId || c.slug === primaryCourseId);
  if (courseRecord && courseRecord.accessDays) {
    accessDays = Number(courseRecord.accessDays);
  }

  // Add standard alias IDs for seamless student reader access
  if (hasQBank) {
    unlockedItemIds.add("course-ca-qbank");
    unlockedItemIds.add("ca-foundation-qbank");
    unlockedItemIds.add("ca-qbank");
    unlockedItemIds.add("sub-ca-qbank");
    unlockedItemIds.add("ci-ca-qbank-part1-final");
    unlockedItemIds.add("ci-ca-qbank-part2-final");
  }
  if (hasCa) {
    unlockedItemIds.add("ca-foundation-paper-2");
    unlockedItemIds.add("course-ca-foundation-sub");
    unlockedItemIds.add("ca-foundation-business-laws");
    unlockedItemIds.add("ca-foundation");
    unlockedItemIds.add("course-ca-foundation");
    unlockedItemIds.add("book-vol-1");
  }
  if (hasCs) {
    unlockedItemIds.add("cseet-business-communication");
    unlockedItemIds.add("course-cseet-sub");
    unlockedItemIds.add("cseet-business-law");
    unlockedItemIds.add("cseet");
    unlockedItemIds.add("course-cseet");
    unlockedItemIds.add("book-vol-2");
  }

  const finalUnlockedItems = Array.from(unlockedItemIds);

  if (!student) {
    student = usersTable.insert({
      id: `usr-${Date.now()}`,
      student_id: studentRoll,
      name,
      email,
      boundGmail: email,
      phone,
      password_hash: passwordHash,
      tempPassword,
      target_exam: targetExam,
      role: "student",
      is_active: 1,
      drm_access: 1,
      unlockedItemIds: finalUnlockedItems,
      activeDeviceId: deviceId,
      activeDeviceName: deviceName,
      lastActiveAt: new Date().toISOString(),
      tokenVersion: 1,
    });
  } else {
    usersTable.update(student.id, {
      drm_access: 1,
      is_active: 1,
      unlockedItemIds: finalUnlockedItems,
      activeDeviceId: student.activeDeviceId || deviceId,
      activeDeviceName: student.activeDeviceName || deviceName,
      lastActiveAt: new Date().toISOString(),
    });
    student = usersTable.findById(student.id);
  }

  // 7. Create / Update Payment Record
  const paymentAmount = Number(order.total_amount || order.total || order.amount || 99);
  const paymentId = gatewayPaymentId || order.gateway_payment_id || `pay_LK_${Date.now()}`;
  let payment = paymentsTable.findOne((p) => p.order_id === order.id || p.gateway_payment_id === paymentId);

  if (!payment) {
    payment = paymentsTable.insert({
      id: `pay-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      order_id: order.id,
      gateway: "razorpay",
      gateway_order_id: order.gateway_order_id || gatewayOrderId || "",
      gateway_payment_id: paymentId,
      amount: paymentAmount,
      currency: "INR",
      status: "success",
      method: paymentMethod,
      paid_at: new Date().toISOString(),
      raw_payload: rawPayload || null,
    });
  } else {
    paymentsTable.update(payment.id, {
      status: "success",
      gateway_payment_id: paymentId,
      paid_at: new Date().toISOString(),
    });
  }

  // 8. Create / Extend Entitlement Records for EVERY unlocked course in the order
  const now = new Date();
  let priorEntitlements = entitlementsTable.find(
    (e) =>
      e.order_id !== order.id &&
      (e.user_id === student.id || (email && String(e.user_email || "").toLowerCase() === email)) &&
      targetCourseIds.some((cid) => e.courseId === cid || e.item_id === cid)
  );
  if (isConnected()) {
    try {
      const Entitlement = require("../models/Entitlement");
      const mongoPrior = await Entitlement.find({
        order_id: { $ne: order.id },
        $or: [
          ...(student.id ? [{ user_id: student.id }] : []),
          ...(email ? [{ user_email: email }] : []),
        ],
        courseId: { $in: targetCourseIds },
      }).lean();
      if (mongoPrior.length > 0) {
        const mergedMap = new Map();
        [...priorEntitlements, ...mongoPrior].forEach((e) => {
          mergedMap.set(e.id || `${e.order_id}-${e.courseId}`, e);
        });
        priorEntitlements = Array.from(mergedMap.values());
      }
    } catch (e) {
      console.warn("[EntitlementService] Mongo prior entitlements lookup warning:", e.message);
    }
  }

  const isRenewal = priorEntitlements.length > 0;
  const renewalCount = priorEntitlements.length;

  const createdEntitlements = [];
  let maxExpiresAt = new Date(now.getTime() + accessDays * 86400000);

  for (const cid of targetCourseIds) {
    const coursePriors = priorEntitlements.filter((e) => e.courseId === cid || e.item_id === cid);
    let baseDate = now;
    if (coursePriors.length > 0) {
      const latestPrior = [...coursePriors].sort(
        (a, b) => new Date(b.expires_at || 0).getTime() - new Date(a.expires_at || 0).getTime()
      )[0];
      if (latestPrior?.expires_at && new Date(latestPrior.expires_at) > now && latestPrior.status === "active") {
        baseDate = new Date(latestPrior.expires_at);
      }
    }
    const courseExpiresAt = new Date(baseDate.getTime() + accessDays * 86400000);
    if (courseExpiresAt > maxExpiresAt) maxExpiresAt = courseExpiresAt;

    const entId = `ent-${Date.now()}-${Math.floor(100 + Math.random() * 900)}-${cid.slice(0, 6)}`;
    const existingLocalForOrder = entitlementsTable.findOne(
      (e) => e.order_id === order.id && (e.courseId === cid || e.item_id === cid)
    );
    const entPayload = {
      id: existingLocalForOrder?.id || entId,
      user_id: student.id,
      user_email: email,
      item_type: "course",
      item_id: cid,
      courseId: cid,
      order_id: order.id,
      starts_at: now.toISOString(),
      expires_at: courseExpiresAt.toISOString(),
      status: "active",
      granted_by: grantedBy,
    };
    const entRecord = existingLocalForOrder
      ? entitlementsTable.update(existingLocalForOrder.id, entPayload)
      : entitlementsTable.insert(entPayload);
    createdEntitlements.push(entRecord);
  }

  const entitlement = createdEntitlements[0];
  const expiresAt = maxExpiresAt;

  // 9. Update Order to COMPLETED / paid with renewal & expiry metadata
  ordersTable.update(order.id, {
    status: "COMPLETED",
    gateway_payment_id: paymentId,
    entitlement_id: entitlement.id,
    is_renewal: isRenewal,
    renewal_count: renewalCount,
    expires_at: expiresAt.toISOString(),
    updated_at: new Date().toISOString(),
  });
  order = ordersTable.findById(order.id);

  // 10. Backward-Compatible Subscription Record (update existing for renewal, or create new)
  const subscriptionsTable = Database.table("subscriptions");
  const formattedDate = now.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const formattedExpiry = expiresAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const existingLocalSub = subscriptionsTable.findOne(
    (s) => s.email && String(s.email).toLowerCase().trim() === email
  );
  const subRecord = {
    id: existingLocalSub?.id || `LK-SUB-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    title: (order.items || []).map((i) => i.title).join(", ") || primaryCourseId || "Course Access Pass",
    userId: student.id,
    studentName: student.name,
    studentRoll: studentRoll,
    email: student.email,
    phone: student.phone,
    item: (order.items || []).map((i) => i.title).join(", ") || primaryCourseId,
    targetExam: order.target_exam || targetExam,
    amount: `₹${paymentAmount}`,
    price: Number(paymentAmount) || 0,
    date: formattedDate,
    paymentMode: paymentMethod,
    accessStatus: "Active",
    status: "ACTIVE",
    unlockedItemIds: finalUnlockedItems,
    expires_at: expiresAt.toISOString(),
    expiryDate: formattedExpiry,
    is_renewal: isRenewal,
    renewal_count: renewalCount,
    last_renewed_at: now.toISOString(),
  };
  if (existingLocalSub) {
    subscriptionsTable.update(existingLocalSub.id, subRecord);
  } else {
    subscriptionsTable.insert(subRecord);
  }

  // 11. Synchronize to MongoDB Atlas (if connected)
  if (isConnected()) {
    try {
      const User = require("../models/User");
      const Order = require("../models/Order");
      const Payment = require("../models/Payment");
      const Entitlement = require("../models/Entitlement");
      const Subscription = require("../models/Subscription");

      await Promise.all([
        User.findOneAndUpdate(
          { email: student.email },
          {
            $set: {
              id: student.id || `usr-${Date.now()}`,
              name: student.name,
              phone: student.phone,
              student_id: studentRoll,
              role: student.role || "student",
              target_exam: targetExam,
              drm_access: true,
              is_active: true,
              tokenVersion: student.tokenVersion || 1,
              lastActiveAt: new Date(),
            },
            $addToSet: {
              unlockedItemIds: { $each: finalUnlockedItems },
              enrolled_books: (order.items && order.items.length > 0)
                ? (order.items[0].title || "CA Foundation Paper 2: Business Laws")
                : "CA Foundation Paper 2: Business Laws",
            },
          },
          { upsert: true, new: true }
        ),
        Order.findOneAndUpdate(
          { id: order.id },
          {
            $set: {
              id: order.id,
              order_no: order.order_no || order.id,
              orderId: order.id,
              user_id: student.id,
              userEmail: student.email,
              studentId: studentRoll,
              personal_details: {
                name: student.name || name,
                email: student.email || email,
                phone: student.phone || phone || "",
              },
              items: (order.items && order.items.length > 0
                ? order.items
                : [{ id: primaryCourseId, title: primaryCourseId, price: paymentAmount }]
              ).map((it) => ({
                item_type: it.item_type === "subscription" || it.item_type === "extra_course" || it.item_type === "product" ? it.item_type : "course",
                item_id: String(it.item_id || it.id || primaryCourseId),
                title: String(it.title || ""),
                price_at_purchase: Number(it.price_at_purchase ?? it.price ?? paymentAmount),
              })),
              subtotal: Number(order.subtotal ?? paymentAmount),
              discount: Number(order.discount_amount ?? order.discount ?? 0),
              total: paymentAmount,
              amount: paymentAmount,
              currency: "INR",
              status: "COMPLETED",
              payment_id: paymentId,
              gateway_order_id: order.gateway_order_id || gatewayOrderId || "",
              is_renewal: isRenewal,
              renewal_count: renewalCount,
              expires_at: expiresAt,
            },
          },
          { upsert: true, new: true }
        ),
        Payment.findOneAndUpdate(
          { order_id: order.id },
          {
            $set: {
              id: payment.id,
              order_id: order.id,
              gateway: "razorpay",
              gateway_order_id: payment.gateway_order_id,
              gateway_payment_id: payment.gateway_payment_id,
              amount: paymentAmount,
              currency: "INR",
              status: "success",
              method: paymentMethod,
              paid_at: now,
              raw_payload: rawPayload,
            },
          },
          { upsert: true, new: true }
        ),
        ...createdEntitlements.map((ent) =>
          Entitlement.findOneAndUpdate(
            { order_id: order.id, courseId: ent.courseId },
            {
              $set: {
                id: ent.id,
                user_id: student.id,
                user_email: email,
                item_type: "course",
                item_id: ent.courseId,
                courseId: ent.courseId,
                order_id: order.id,
                starts_at: new Date(ent.starts_at),
                expires_at: new Date(ent.expires_at),
                status: "active",
              },
            },
            { upsert: true, new: true }
          )
        ),
        Subscription.findOneAndUpdate(
          { email: student.email },
          { $set: { ...subRecord, expires_at: expiresAt, last_renewed_at: now } },
          { upsert: true, new: true }
        ),
      ]);
    } catch (mongoErr) {
      console.error("[EntitlementService] MongoDB Atlas sync error:", mongoErr.message);
      if (process.env.NODE_ENV === "production") {
        throw mongoErr;
      }
    }
  }

  // 12. Record Audit Log for Manual Admin Grants
  if (grantedBy === "admin_manual") {
    const auditRecord = {
      id: `aud-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      action: "MANUAL_ENTITLEMENT_GRANT",
      admin_id: adminUser?.id || "admin",
      admin_email: adminUser?.email || "admin@thelawkaksha.com",
      target_user_id: student.id,
      target_user_email: student.email,
      order_id: order.id,
      details: {
        courseId: primaryCourseId,
        accessDays,
        notes: notes || "Granted access manually by administrator",
      },
      timestamp: new Date().toISOString(),
    };
    Database.table("audit_logs").insert(auditRecord);

    if (isConnected()) {
      try {
        const AuditLog = require("../models/AuditLog");
        await AuditLog.create(auditRecord);
      } catch (err) {
        console.warn("[EntitlementService] AuditLog Mongo create warning:", err.message);
      }
    }
  }

  return {
    success: true,
    alreadyGranted: false,
    message: "Digital entitlement and DRM license granted successfully.",
    order,
    student,
    entitlement,
    payment,
    credentials: {
      studentId: studentRoll,
      tempPassword,
      email: student.email,
    },
  };
}

/**
 * Reconcile a single order by querying the Razorpay API or validating payment state.
 */
async function reconcileOrder(orderIdOrRecord) {
  const ordersTable = Database.table("orders");
  let order = null;
  if (typeof orderIdOrRecord === "object" && orderIdOrRecord !== null) {
    order = orderIdOrRecord;
  } else {
    const searchId = String(orderIdOrRecord).trim();
    order =
      ordersTable.findById(searchId) ||
      ordersTable.findOne(
        (o) => o.id === searchId || o.gateway_order_id === searchId || o.order_no === searchId
      );
  }

  if (!order) {
    return { success: false, error: "ORDER_NOT_FOUND", message: "Order not found" };
  }

  if (order.status === "COMPLETED" || order.status === "paid") {
    // Ensure entitlement exists
    const grantResult = await grantEntitlement(order, { grantedBy: "reconcile" });
    return {
      success: true,
      status: "COMPLETED",
      reconciled: false,
      alreadyPaid: true,
      message: "Order is already paid and entitlement is active.",
      order,
      entitlement: grantResult.entitlement,
    };
  }

  // Order is pending: Check with Razorpay API
  const rzp = getRazorpayClient();
  const gatewayOrderId = order.gateway_order_id;

  if (rzp && gatewayOrderId && !gatewayOrderId.startsWith("mock_")) {
    try {
      // Check order status on Razorpay
      const rzpOrder = await rzp.orders.fetch(gatewayOrderId);
      if (rzpOrder.status === "paid") {
        // Fetch payments for this order
        const payments = await rzp.orders.fetchPayments(gatewayOrderId);
        const successfulPayment = (payments.items || []).find((p) => p.status === "captured");
        const paymentId = successfulPayment?.id || `pay_${Date.now()}`;

        const grantResult = await grantEntitlement(order, {
          gatewayPaymentId: paymentId,
          gatewayOrderId,
          grantedBy: "reconcile",
        });

        return {
          success: true,
          status: "COMPLETED",
          reconciled: true,
          message: "Payment confirmed on Razorpay. Entitlement has been granted.",
          order: grantResult.order,
          entitlement: grantResult.entitlement,
        };
      }
    } catch (rzpErr) {
      console.warn(`[EntitlementService] Razorpay reconcile fetch error for ${gatewayOrderId}:`, rzpErr.message);
    }
  }

  // Fallback for dev / mock mode
  if (process.env.NODE_ENV !== "production" && (order.mock_paid || (gatewayOrderId && gatewayOrderId.startsWith("order_test_")))) {
    const grantResult = await grantEntitlement(order, {
      gatewayPaymentId: `pay_test_${Date.now()}`,
      gatewayOrderId,
      grantedBy: "reconcile_mock",
    });
    return {
      success: true,
      status: "COMPLETED",
      reconciled: true,
      message: "Dev test order reconciled and access granted.",
      order: grantResult.order,
      entitlement: grantResult.entitlement,
    };
  }

  return {
    success: true,
    status: order.status || "PENDING",
    reconciled: false,
    message: "Payment is not yet confirmed by gateway. Please complete payment.",
    order,
  };
}

/**
 * Background sweeper to reconcile pending orders from the last 24 hours.
 */
async function sweepPendingOrders() {
  const ordersTable = Database.table("orders");
  const now = Date.now();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  const pendingOrders = ordersTable.find((o) => {
    if (o.status !== "PENDING" && o.status !== "pending") return false;
    const createdAt = new Date(o.created_at || o.createdAt || 0).getTime();
    return now - createdAt < ONE_DAY_MS;
  });

  console.log(`[Sweeper] Found ${pendingOrders.length} pending orders to reconcile.`);
  const results = [];

  for (const ord of pendingOrders) {
    try {
      const res = await reconcileOrder(ord);
      if (res.reconciled) {
        results.push({ orderId: ord.id, reconciled: true });
        console.log(`[Sweeper] Reconciled order ${ord.id} successfully.`);
      }
    } catch (e) {
      console.error(`[Sweeper] Failed to reconcile order ${ord.id}:`, e.message);
    }
  }

  return { sweptCount: pendingOrders.length, reconciledCount: results.length, results };
}

module.exports = {
  grantEntitlement,
  reconcileOrder,
  sweepPendingOrders,
};
