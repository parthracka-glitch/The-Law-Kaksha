const { test, describe, before } = require("node:test");
const assert = require("node:assert");

const API_URL = process.env.API_URL || "http://127.0.0.1:5000";

describe("Renewal Access & Full PDF Entitlement Tests", () => {
  let adminToken = "";
  const testItemId = "item-ca-soga-1";

  before(async () => {
    const adminRes = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        emailOrPhone: "admin@thelawkaksha.com",
        password: "AdminSecurePassword2026!",
        deviceId: "admin_test_device_renewal",
      }),
    });
    const adminData = await adminRes.json();
    assert.strictEqual(adminRes.status, 200, "Admin login must succeed");
    adminToken = adminData.token;
  });

  test("Expired student is blocked with 403 EXPIRED, then immediately unlocked after admin subscription reactivation", async () => {
    const email = `renew_sub_${Date.now()}@thelawkaksha.com`;
    const regRes = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Renew Sub Student",
        email,
        password: "Password123!",
      }),
    });
    const regData = await regRes.json();
    assert.strictEqual(regRes.status, 201);
    const token = regData.token;

    // Seed an expired subscription with past expires_at
    const pastIso = new Date(Date.now() - 5 * 86400000).toISOString();
    const createSubRes = await fetch(`${API_URL}/api/admin/subscriptions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        studentName: "Renew Sub Student",
        email,
        item: "CA Foundation Business Laws",
        targetExam: "CA Foundation Paper 2: Business Laws",
        accessStatus: "Expired",
        expires_at: pastIso,
        unlockedItemIds: ["course-ca-foundation", "ca-foundation-paper-2"],
      }),
    });
    const createSubData = await createSubRes.json();
    assert.strictEqual(createSubRes.status, 201);
    const subId = createSubData.subscription.id;

    // Confirm expired student is blocked on full PDF (no silent bypass)
    const deniedBefore = await fetch(`${API_URL}/api/content/${testItemId}/file`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(deniedBefore.status, 403);

    // Admin reactivates subscription with future expiry
    const futureIso = new Date(Date.now() + 30 * 86400000).toISOString();
    const reactivateRes = await fetch(`${API_URL}/api/admin/subscriptions/${subId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        accessStatus: "Active",
        expires_at: futureIso,
      }),
    });
    assert.strictEqual(reactivateRes.status, 200);

    // Student now receives full PDF (200 OK)
    const allowedAfter = await fetch(`${API_URL}/api/content/${testItemId}/file`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(allowedAfter.status, 200);
  });

  test("Student renewed via POST /api/admin/orders/:id/renew gets active access and full PDF", async () => {
    const email = `renew_ord_${Date.now()}@thelawkaksha.com`;
    const regRes = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Renew Order Student",
        email,
        password: "Password123!",
      }),
    });
    const regData = await regRes.json();
    assert.strictEqual(regRes.status, 201);
    const token = regData.token;

    // Create a CA Foundation order
    const orderRes = await fetch(`${API_URL}/api/orders/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ id: "course-ca-foundation", title: "CA Foundation Paper 2: Business Laws", price: 99, quantity: 1 }],
        shippingDetails: {
          name: "Renew Order Student",
          email,
          phone: "9876543210",
          exam: "CA Foundation Paper 2: Business Laws",
        },
      }),
    });
    const orderData = await orderRes.json();
    assert.strictEqual(orderRes.status, 200);
    const orderId = orderData.orderId || orderData.order_id;

    // Admin renews booking for 30 days (also creates Entitlement if missing)
    const renewRes = await fetch(`${API_URL}/api/admin/orders/${orderId}/renew`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ days: 30 }),
    });
    const renewData = await renewRes.json();
    assert.strictEqual(renewRes.status, 200);
    assert.strictEqual(renewData.success, true);

    // Student immediately gets full PDF access (200) and active course in my-courses
    const fileRes = await fetch(`${API_URL}/api/content/${testItemId}/file`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(fileRes.status, 200);

    const coursesRes = await fetch(`${API_URL}/api/student/my-courses`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const coursesData = await coursesRes.json();
    assert.strictEqual(coursesRes.status, 200);
    const caCourse = (coursesData.courses || []).find(
      (c) => String(c.id || "").includes("ca-foundation") && !String(c.id || "").includes("qbank")
    );
    assert.ok(caCourse, "CA Foundation course should exist");
    assert.strictEqual(caCourse.isEnrolled, true);
    assert.strictEqual(caCourse.isExpired, false);
  });

  test("Student with expired entitlement extended via /api/admin/entitlements/:id/extend gets full PDF", async () => {
    const email = `renew_ent_${Date.now()}@thelawkaksha.com`;
    const regRes = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Renew Ent Student",
        email,
        password: "Password123!",
      }),
    });
    const regData = await regRes.json();
    assert.strictEqual(regRes.status, 201);
    const token = regData.token;

    // Create order & grant manual access, then extend entitlement
    const orderRes = await fetch(`${API_URL}/api/orders/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ id: "course-ca-foundation", title: "CA Foundation Business Laws", price: 99, quantity: 1 }],
        shippingDetails: {
          name: "Renew Ent Student",
          email,
          phone: "9876543211",
          exam: "CA Foundation Paper 2: Business Laws",
        },
      }),
    });
    const orderData = await orderRes.json();
    assert.strictEqual(orderRes.status, 200);

    const grantRes = await fetch(`${API_URL}/api/admin/orders/${orderData.orderId}/grant-manual`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ notes: "Test grant before extend" }),
    });
    const grantData = await grantRes.json();
    assert.strictEqual(grantRes.status, 200);
    const entId = grantData.entitlement?.id;
    assert.ok(entId, "Entitlement ID should be returned");

    const extendRes = await fetch(`${API_URL}/api/admin/entitlements/${entId}/extend`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ days: 30 }),
    });
    assert.strictEqual(extendRes.status, 200);

    const fileRes = await fetch(`${API_URL}/api/content/${testItemId}/file`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(fileRes.status, 200);
  });
});
