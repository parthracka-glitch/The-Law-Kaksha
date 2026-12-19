/**
 * One-time safe reconciliation script (DRY-RUN by default).
 * Finds students in MongoDB Atlas who have an active/completed renewed Order or
 * active Subscription with a future expires_at, but whose Entitlement doc is
 * missing or expired — and repairs them when run with `--apply`.
 *
 * Usage:
 *   node src/scripts/repairRenewedEntitlements.js          # dry-run report only
 *   node src/scripts/repairRenewedEntitlements.js --apply  # apply repairs to MongoDB
 */

const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config();

const mongoose = require("mongoose");
const { connectMongo } = require("../db/mongo");
const Order = require("../models/Order");
const Entitlement = require("../models/Entitlement");
const Subscription = require("../models/Subscription");
const User = require("../models/User");

const APPLY = process.argv.includes("--apply");

function deriveCourseIds(record = {}) {
  const tokens = [
    record.item,
    record.title,
    record.target_exam,
    record.targetExam,
    ...(Array.isArray(record.unlockedItemIds) ? record.unlockedItemIds : []),
    ...(Array.isArray(record.items) ? record.items.flatMap((i) => [i?.id, i?.item_id, i?.title]) : []),
  ]
    .filter(Boolean)
    .map((t) => String(t).toLowerCase());
  const joined = tokens.join(" ");
  const ids = new Set();
  const isCombo = joined.includes("combo") || joined.includes("all-access") || joined.includes("master");
  if (isCombo || joined.includes("qbank") || joined.includes("question-bank") || joined.includes("question bank")) {
    ids.add("course-ca-qbank");
  }
  if (
    isCombo ||
    tokens.some(
      (s) =>
        !s.includes("qbank") &&
        !s.includes("question-bank") &&
        !s.includes("question bank") &&
        (s.includes("ca-foundation") || s.includes("foundation") || s.includes("vol1") || s.includes("paper-2") || s.includes("business-law"))
    )
  ) {
    ids.add("ca-foundation-paper-2");
  }
  if (isCombo || joined.includes("cseet") || joined.includes("vol2") || joined.includes("communication")) {
    ids.add("cseet-business-communication");
  }
  if (ids.size === 0) ids.add("ca-foundation-paper-2");
  return Array.from(ids);
}

async function main() {
  await connectMongo();
  if (mongoose.connection.readyState !== 1) {
    console.error("MongoDB connection failed. Aborting.");
    process.exit(1);
  }

  const now = new Date();
  const orders = await Order.find({
    status: { $in: ["COMPLETED", "paid"] },
    expires_at: { $gt: now },
  }).lean();
  const subs = await Subscription.find({
    accessStatus: "Active",
    expires_at: { $gt: now },
  }).lean();

  let repairsNeeded = 0;

  for (const ord of orders) {
    const email = String(ord.customer_email || ord.personal_details?.email || "").toLowerCase().trim();
    if (!email) continue;
    const courseIds = deriveCourseIds(ord);
    const user = await User.findOne({ email }).lean();

    for (const cid of courseIds) {
      const existing = await Entitlement.findOne({
        user_email: email,
        courseId: cid,
        status: "active",
        expires_at: { $gt: now },
      }).lean();
      if (!existing) {
        repairsNeeded++;
        console.log(`[ORDER REPAIR] ${email} | courseId=${cid} | order=${ord.id} | expires_at=${ord.expires_at}`);
        if (APPLY) {
          await Entitlement.findOneAndUpdate(
            { order_id: ord.id, courseId: cid },
            {
              $set: {
                user_id: user?.id || ord.user_id || email,
                user_email: email,
                item_type: "course",
                item_id: cid,
                courseId: cid,
                order_id: ord.id,
                expires_at: new Date(ord.expires_at),
                status: "active",
              },
              $setOnInsert: {
                id: `ent-repair-${Date.now()}-${Math.floor(100 + Math.random() * 900)}-${cid.slice(0, 6)}`,
                starts_at: now,
              },
            },
            { upsert: true, new: true }
          );
        }
      }
    }
  }

  for (const sub of subs) {
    const email = String(sub.email || "").toLowerCase().trim();
    if (!email) continue;
    const courseIds = deriveCourseIds(sub);
    const user = await User.findOne({ email }).lean();

    for (const cid of courseIds) {
      const existing = await Entitlement.findOne({
        user_email: email,
        courseId: cid,
        status: "active",
        expires_at: { $gt: now },
      }).lean();
      if (!existing) {
        repairsNeeded++;
        console.log(`[SUB REPAIR] ${email} | courseId=${cid} | sub=${sub.id} | expires_at=${sub.expires_at}`);
        if (APPLY) {
          await Entitlement.findOneAndUpdate(
            { user_email: email, courseId: cid },
            {
              $set: {
                user_id: user?.id || sub.studentRoll || email,
                user_email: email,
                item_type: "subscription",
                item_id: cid,
                courseId: cid,
                order_id: sub.id,
                expires_at: new Date(sub.expires_at),
                status: "active",
              },
              $setOnInsert: {
                id: `ent-repair-${Date.now()}-${Math.floor(100 + Math.random() * 900)}-${cid.slice(0, 6)}`,
                starts_at: now,
              },
            },
            { upsert: true, new: true }
          );
        }
      }
    }
  }

  console.log(`\nDone (${APPLY ? "APPLIED" : "DRY-RUN"}). Total missing/expired entitlements identified: ${repairsNeeded}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Repair script error:", err);
  process.exit(1);
});
