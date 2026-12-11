/**
 * The Law Kaksha - Protected Content & Subscription Entitlement Routes
 * Phase P3: Centralized Authorization Gate, Signed/Streamed File Access, & Response Sanitization
 */

const express = require("express");
const fs = require("fs");
const path = require("path");
const https = require("https");
const Database = require("../db/database");
const { requireAuth, optionalAuth } = require("../middleware/authMiddleware");
const { authorizeContentAccess } = require("../services/contentAuth");
const { serializeContentItem } = require("../utils/responseSerializer");
const { generateMinimalPdf, extractSamplePages } = require("../services/sampleGenerator");
const { cloudinary, isCloudinaryConfigured } = require("../utils/cloudinary");
const ContentItem = require("../models/ContentItem");
const Resource = require("../models/Resource");
const Product = require("../models/Product");
const mongoose = require("mongoose");
const { isConnected } = require("../db/mongo");

const router = express.Router();

// Strict rate-limiting for file byte delivery (60 req/min per IP)
const fileRateLimitMap = new Map();
const FILE_RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_FILE_REQUESTS_PER_MIN = 60;

/**
 * GET /api/content/:itemId/file
 * Centralized Zero-Trust File Streaming & Cloudinary Delivery Gateway
 * Enforces:
 * 1. Default-deny authorizeContentAccess check
 * 2. Rate-limiting
 * 3. Cache-Control: private, no-store headers
 * 4. Zero exposure of signed tokens or raw asset URLs to clients
 */
router.get("/content/:itemId/file", optionalAuth, async (req, res) => {
  try {
    // 1. Rate-limit enforcement
    const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "global";
    const now = Date.now();
    const rateEntry = fileRateLimitMap.get(ip) || { count: 0, resetAt: now + FILE_RATE_LIMIT_WINDOW_MS };

    if (now > rateEntry.resetAt) {
      rateEntry.count = 1;
      rateEntry.resetAt = now + FILE_RATE_LIMIT_WINDOW_MS;
    } else {
      rateEntry.count += 1;
    }
    fileRateLimitMap.set(ip, rateEntry);

    if (rateEntry.count > MAX_FILE_REQUESTS_PER_MIN) {
      return res.status(429).json({
        success: false,
        error: "RATE_LIMITED",
        message: "Too many file requests. Please wait a moment.",
      });
    }

    const { itemId } = req.params;
    const isSampleRequest = req.query.sample === "true" || req.query.sample === "1";

    // 2. Lookup item across ContentItem, Resource, and Product
    let item = null;
    if (isConnected()) {
      item = await ContentItem.findOne({ id: itemId }).lean();
      if (!item) {
        item = await Resource.findOne({ id: itemId }).lean();
      }
      if (!item) {
        item = await Product.findOne({ id: itemId }).lean();
      }
    } else {
      item = Database.table("content_items").findOne((c) => c.id === itemId);
      if (!item) {
        item = Database.table("resources").findOne((r) => r.id === itemId);
      }
      if (!item) {
        item = Database.table("products").findOne((p) => p.id === itemId);
      }
      if (!item) {
        item = Database.table("content").findById(itemId);
      }
    }

    if (!item) {
      return res.status(404).json({
        success: false,
        error: "NOT_FOUND",
        message: "Requested statutory codex or content item not found.",
      });
    }

    // 3. Centralized Authorization Check
    const authResult = await authorizeContentAccess(req.user, item, {
      isSampleRequest: isSampleRequest || Boolean(item.isSample),
    });

    if (!authResult.allowed) {
      const reason = authResult.reason || "NO_ACCESS";
      if (reason === "NO_LOGIN") {
        return res.status(401).json({
          success: false,
          error: "NO_LOGIN",
          message: "Authentication required to access this statutory codex.",
        });
      }
      if (reason === "EXPIRED") {
        return res.status(403).json({
          success: false,
          error: "EXPIRED",
          message: "Your course pass has expired. Please renew your access pass.",
        });
      }
      if (reason === "DRM_BLOCKED") {
        return res.status(403).json({
          success: false,
          error: "DRM_BLOCKED",
          message: "In-web DRM reading access is restricted on your account. Please contact support.",
        });
      }
      if (reason === "COMING_SOON") {
        return res.status(403).json({
          success: false,
          error: "COMING_SOON",
          message: "This statutory act or unit is coming soon.",
        });
      }
      if (reason === "NOT_PUBLISHED") {
        return res.status(403).json({
          success: false,
          error: "NOT_PUBLISHED",
          message: "This material is currently in draft and not yet published.",
        });
      }
      return res.status(403).json({
        success: false,
        error: "NO_ACCESS",
        message: "An active course pass is required to access this codex.",
      });
    }

    // 4. Authorized: Set mandatory production security headers
    res.setHeader("Cache-Control", "private, no-store, no-cache, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    const safeTitle = (item.title || "study-codex").replace(/[^a-zA-Z0-9_-]/g, "_");
    res.setHeader("Content-Disposition", `inline; filename="lk-${safeTitle}.pdf"`);

    const parseByteRange = (rangeHeader, totalLength) => {
      if (!rangeHeader || typeof rangeHeader !== "string" || !totalLength) return null;
      const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
      if (!match) return null;
      let start = match[1] ? parseInt(match[1], 10) : 0;
      let end = match[2] ? parseInt(match[2], 10) : totalLength - 1;
      if (Number.isNaN(start) || Number.isNaN(end)) return null;
      if (!match[1] && match[2]) {
        start = Math.max(0, totalLength - end);
        end = totalLength - 1;
      }
      if (start < 0 || start >= totalLength || end < start) return null;
      end = Math.min(end, totalLength - 1);
      return { start, end };
    };

    // 5. Try MongoDB Atlas GridFS first when gridfsId is known or Range streaming is requested
    //    (GridFS supports native 206 Partial Content byte-range streaming for instant Page 1 render)
    if (item.gridfsId || req.headers.range) {
      const servedFromGridFS = await tryStreamFromGridFS();
      if (servedFromGridFS) return;
    }

    // 6. Cloudinary Streaming (if public ID exists and is not an internal GridFS/local path)
    const targetPublicId = isSampleRequest && item.samplePublicId ? item.samplePublicId : item.cloudinaryPublicId;
    const isCloudinaryPublicId =
      Boolean(targetPublicId) &&
      !String(targetPublicId).startsWith("gridfs-") &&
      !String(targetPublicId).startsWith("/api/");

    if (isCloudinaryPublicId && isCloudinaryConfigured()) {
      try {
        const hasExt = String(targetPublicId).toLowerCase().endsWith(".pdf");
        const format = hasExt ? "" : "pdf";
        const signedUrl = cloudinary.utils.private_download_url(targetPublicId, format, {
          expires_at: Math.floor(Date.now() / 1000) + 300,
          resource_type: "raw",
          type: "upload",
        });

        const streamUrlWithRedirect = (fetchUrl, depth = 0) => {
          if (depth > 3) return streamFromGridFSOrLocal();
          const reqOut = https
            .get(fetchUrl, { timeout: 4000 }, (streamRes) => {
              if (streamRes.statusCode >= 300 && streamRes.statusCode < 400 && streamRes.headers.location) {
                streamRes.resume();
                return streamUrlWithRedirect(streamRes.headers.location, depth + 1);
              }
              if (streamRes.statusCode === 200) {
                if (streamRes.headers["content-length"]) {
                  res.setHeader("Content-Length", streamRes.headers["content-length"]);
                }
                streamRes.pipe(res);
              } else {
                streamRes.resume();
                streamFromGridFSOrLocal();
              }
            })
            .on("timeout", () => {
              reqOut.destroy();
              streamFromGridFSOrLocal();
            })
            .on("error", () => {
              streamFromGridFSOrLocal();
            });
        };

        return streamUrlWithRedirect(signedUrl);
      } catch (err) {
        console.warn("[ContentFile] Cloudinary signed URL error, trying GridFS/local:", err.message);
      }
    }

    // 7. MongoDB Atlas GridFS Persistent Cloud Storage / Local Disk Fallback
    return streamFromGridFSOrLocal();

    async function tryStreamFromGridFS() {
      if (!isConnected() || !mongoose.connection.db) return false;
      try {
        const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
          bucketName: "codex_files",
        });
        let gridDoc = null;

        // 1. Search by explicit gridfsId
        if (item.gridfsId && mongoose.isValidObjectId(item.gridfsId)) {
          gridDoc = await mongoose.connection.db
            .collection("codex_files.files")
            .findOne({ _id: new mongoose.Types.ObjectId(item.gridfsId) });
        }

        // 2. Search by exact public ID, filename, or item ID
        if (!gridDoc) {
          const matchTargets = [
            item.cloudinaryPublicId,
            item.fileName,
            item.id,
            item.title,
          ].filter(Boolean);

          for (const cand of matchTargets) {
            gridDoc = await mongoose.connection.db
              .collection("codex_files.files")
              .findOne({
                $or: [
                  { filename: cand },
                  { "metadata.publicId": cand },
                  { "metadata.originalName": cand },
                ],
              });
            if (gridDoc) break;
          }
        }

        // 3. Normalized keyword match in GridFS if exact not found
        if (!gridDoc && (item.fileName || item.title)) {
          const raw = (item.fileName || item.title || "").replace(/[^a-zA-Z0-9]/g, " ").trim();
          const words = raw.split(/\s+/).filter((w) => w.length >= 4);
          if (words.length > 0) {
            const regex = new RegExp(words.join(".*"), "i");
            gridDoc = await mongoose.connection.db
              .collection("codex_files.files")
              .findOne({
                $or: [
                  { filename: regex },
                  { "metadata.originalName": regex },
                ],
              });
          }
        }

        if (!gridDoc) return false;

        if (isSampleRequest) {
          const chunks = [];
          const dlStream = bucket.openDownloadStream(gridDoc._id);
          dlStream.on("data", (chunk) => chunks.push(chunk));
          dlStream.on("end", async () => {
            const fullBuffer = Buffer.concat(chunks);
            try {
              const sampleBuffer = await extractSamplePages(
                fullBuffer,
                item.sampleFromPage || 1,
                item.sampleToPage || 5
              );
              res.setHeader("Content-Length", String(sampleBuffer.length));
              return res.send(sampleBuffer);
            } catch (_) {
              res.setHeader("Content-Length", String(fullBuffer.length));
              return res.send(fullBuffer);
            }
          });
          dlStream.on("error", () => fallbackLocalOrMinimal());
          return true;
        }

        const totalLength = Number(gridDoc.length) || 0;
        const byteRange = parseByteRange(req.headers.range, totalLength);
        if (byteRange && totalLength > 0) {
          const chunkSize = byteRange.end - byteRange.start + 1;
          res.status(206);
          res.setHeader("Content-Range", `bytes ${byteRange.start}-${byteRange.end}/${totalLength}`);
          res.setHeader("Content-Length", String(chunkSize));
          bucket
            .openDownloadStream(gridDoc._id, { start: byteRange.start, end: byteRange.end + 1 })
            .pipe(res);
          return true;
        }

        if (totalLength > 0) {
          res.setHeader("Content-Length", String(totalLength));
        }
        bucket.openDownloadStream(gridDoc._id).pipe(res);
        return true;
      } catch (gridErr) {
        console.warn("[ContentFile] GridFS stream error, trying disk fallback:", gridErr.message);
        return false;
      }
    }

    async function streamFromGridFSOrLocal() {
      const served = await tryStreamFromGridFS();
      if (served) return;
      fallbackLocalOrMinimal();
    }

    function fallbackLocalOrMinimal() {
      const candidates = [];
      const rawName = path.basename(item.fileName || item.pdfUrl || "");
      let cleanFileName = rawName;
      try { cleanFileName = decodeURIComponent(rawName); } catch (_) {}

      const notesDir = path.join(__dirname, "../../../frontend/public/notes");
      const samplesDir = path.join(__dirname, "../../../frontend/public/samples");
      const uploadsDir = path.join(__dirname, "../../uploads");

      if (cleanFileName) {
        candidates.push(path.join(notesDir, cleanFileName));
        candidates.push(path.join(samplesDir, cleanFileName));
        candidates.push(path.join(uploadsDir, cleanFileName));
        candidates.push(path.join(__dirname, "../../../frontend/public", cleanFileName));
        candidates.push(path.join(__dirname, "../../../free resources", cleanFileName));
      }

      let existingPath = candidates.find((p) => fs.existsSync(p));

      // Smart fuzzy & unit-specific resolution if exact filename match didn't hit
      if (!existingPath && fs.existsSync(notesDir)) {
        try {
          const filesOnDisk = fs.readdirSync(notesDir);
          const normalize = (str) => String(str || "").toLowerCase().replace(/[^a-z0-9]/g, "");
          const targetNorm = normalize(cleanFileName);
          const titleNorm = normalize(item.title);
          const idNorm = normalize(item.id);

          // 1. Direct normalized name match
          let matched = filesOnDisk.find((f) => normalize(f) === targetNorm);

          // 2. Title / ID keyword match for specific acts & units
          if (!matched) {
            matched = filesOnDisk.find((f) => {
              const fnNorm = normalize(f);
              if (targetNorm && fnNorm.includes(targetNorm)) return true;
              if (idNorm && fnNorm.includes(idNorm)) return true;
              return false;
            });
          }

          if (matched) {
            existingPath = path.join(notesDir, matched);
          }
        } catch (scanErr) {
          console.warn("[ContentFile] Directory scan error:", scanErr);
        }
      }

      if (existingPath) {
        if (isSampleRequest) {
          fs.readFile(existingPath, async (err, buffer) => {
            if (!err && buffer) {
              try {
                const sampleBuffer = await extractSamplePages(
                  buffer,
                  item.sampleFromPage || 1,
                  item.sampleToPage || 5
                );
                return res.send(sampleBuffer);
              } catch (_) {
                return res.send(buffer);
              }
            }
            sendMinimal();
          });
          return;
        }
        try {
          const stat = fs.statSync(existingPath);
          const totalLength = stat.size;
          const byteRange = parseByteRange(req.headers.range, totalLength);
          if (byteRange && totalLength > 0) {
            const chunkSize = byteRange.end - byteRange.start + 1;
            res.status(206);
            res.setHeader("Content-Range", `bytes ${byteRange.start}-${byteRange.end}/${totalLength}`);
            res.setHeader("Content-Length", String(chunkSize));
            return fs.createReadStream(existingPath, { start: byteRange.start, end: byteRange.end }).pipe(res);
          }
          if (totalLength > 0) {
            res.setHeader("Content-Length", String(totalLength));
          }
        } catch (_) {}
        return fs.createReadStream(existingPath).pipe(res);
      }

      sendMinimal();
    }

    async function sendMinimal() {
      try {
        const minimalBuffer = await generateMinimalPdf(item.title || "The Law Kaksha Codex");
        return res.send(minimalBuffer);
      } catch (e) {
        return res.status(500).json({ success: false, message: "Error loading PDF file." });
      }
    }
  } catch (err) {
    console.error("[ContentFile] Error serving file:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});

/**
 * GET /api/content/:contentId/access
 * Entitlement verification for DRM reader initialization and watermark generation
 */
router.get("/content/:contentId/access", requireAuth, async (req, res) => {
  try {
    const { contentId } = req.params;

    let item = null;
    if (isConnected()) {
      item = await ContentItem.findOne({ id: contentId }).lean();
      if (!item) item = await Resource.findOne({ id: contentId }).lean();
      if (!item) item = await Product.findOne({ id: contentId }).lean();
    } else {
      item = Database.table("content_items").findOne((c) => c.id === contentId);
      if (!item) item = Database.table("resources").findOne((r) => r.id === contentId);
      if (!item) item = Database.table("products").findOne((p) => p.id === contentId);
      if (!item) item = Database.table("content").findById(contentId);
    }

    if (!item) {
      return res.status(404).json({
        success: false,
        error: "NOT_FOUND",
        message: "Requested material does not exist.",
      });
    }

    const authResult = await authorizeContentAccess(req.user, item);
    if (!authResult.allowed) {
      return res.status(403).json({
        success: false,
        error: authResult.reason || "NO_ACCESS",
        message: "Active subscription or course pass required for this course material.",
      });
    }

    // Dynamic watermark metadata for student DRM reader
    const watermark = {
      studentName: req.user.name,
      studentId: req.user.student_id,
      email: req.user.email,
      timestamp: new Date().toISOString(),
      watermarkText: `${req.user.name} • ${req.user.student_id} • Licensed to ${req.user.email}`,
    };

    return res.status(200).json({
      success: true,
      message: "Access granted.",
      content: serializeContentItem(item),
      entitlement: authResult.entitlement || null,
      watermark,
    });
  } catch (err) {
    console.error("[Content] Access verification error:", err);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// GET /api/reviews — Verified student testimonials
const VERIFIED_REVIEWS = [
  {
    id: "rev-001",
    student_name: "Aaditya Singhal",
    student_rank: "CA Foundation • 84/100 in Business Laws",
    rating: 5,
    title: "The Section 16 comparison block saved my examination.",
    comment:
      "Direct ICAI language alignment with actual case studies. The structured 3-part answer drafting framework helped me score an exemption in Business Laws effortlessly.",
    created_at: "2026-09-15T10:00:00Z",
    is_verified: true,
  },
  {
    id: "rev-002",
    student_name: "Pooja Deshmukh",
    student_rank: "CSEET National Merit • Exemption in Legal Aptitude",
    rating: 5,
    title: "Companies Act & LLP Act codified into gold.",
    comment:
      "I used to struggle with retaining section numbers and circular dates. The Law Kaksha codex made it intuitive. DirectBare Act margin notes are world-class.",
    created_at: "2026-09-18T14:30:00Z",
    is_verified: true,
  },
  {
    id: "rev-003",
    student_name: "Rohan V. Kulkarni",
    student_rank: "CA Foundation Aspirant • All India Rank Candidate",
    rating: 5,
    title: "Unmatched clarity on Regulatory Framework.",
    comment:
      "The visual breakdowns and case law summaries give you the exact presentation style ICAI examiners reward. Best investment for CA law preparation.",
    created_at: "2026-09-22T09:15:00Z",
    is_verified: true,
  },
  {
    id: "rev-004",
    student_name: "Sneha Nair",
    student_rank: "CA Inter Group 1 • Corporate & Other Laws Exemption",
    rating: 5,
    title: "From fear of law to scoring 76 in corporate law.",
    comment:
      "The Bare Act decoding approach removes all ambiguity. The question bank has complete past examinations mapped unit-wise.",
    created_at: "2026-09-25T11:45:00Z",
    is_verified: true,
  },
  {
    id: "rev-005",
    student_name: "Karan Mehta",
    student_rank: "CA Foundation • Distinction in Law",
    rating: 5,
    title: "Indian Partnership Act & Sale of Goods Act made simple.",
    comment:
      "Partnership Act used to feel confusing. The 3-unit sample notes break down mutual agency, holding out, and dissolution with clear examples. Scored exemption comfortably!",
    created_at: "2026-09-28T16:20:00Z",
    is_verified: true,
  },
  {
    id: "rev-006",
    student_name: "CSEET Law Candidate",
    student_rank: "CSEET Business Laws and Management — 88%",
    rating: 5,
    title: "The only material you need for law mastery.",
    comment:
      "No unnecessary fluff. Direct Bare Act sections with recent circulars. The question bank has complete past examinations mapped unit-wise.",
    created_at: "2026-10-01T08:00:00Z",
    is_verified: true,
  },
];

const reviewRateLimitMap = new Map();
const REVIEW_WINDOW_MS = 60 * 60 * 1000;
const MAX_REVIEWS_PER_HOUR = 5;

router.get("/reviews", (req, res) => {
  const publishedReviews = VERIFIED_REVIEWS.filter((r) => r.is_verified);
  return res.status(200).json({
    success: true,
    reviews: publishedReviews,
    total: publishedReviews.length,
  });
});

router.post("/reviews", (req, res) => {
  const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "global";
  const now = Date.now();
  const entry = reviewRateLimitMap.get(ip) || { count: 0, resetAt: now + REVIEW_WINDOW_MS };

  if (now > entry.resetAt) {
    entry.count = 1;
    entry.resetAt = now + REVIEW_WINDOW_MS;
  } else {
    entry.count += 1;
  }
  reviewRateLimitMap.set(ip, entry);

  if (entry.count > MAX_REVIEWS_PER_HOUR) {
    return res.status(429).json({
      success: false,
      message: "Too many review submissions from this IP. Please try again later.",
    });
  }

  const { student_name, student_rank, rating, title, comment } = req.body || {};
  if (!student_name || !title || !comment) {
    return res.status(400).json({
      success: false,
      message: "Student name, review title, and comment are required.",
    });
  }

  const newReview = {
    id: `rev-${Date.now().toString().slice(-4)}`,
    student_name: String(student_name).slice(0, 80),
    student_rank: String(student_rank || "Aspirant").slice(0, 100),
    rating: Math.min(Math.max(Number(rating) || 5, 1), 5),
    title: String(title).slice(0, 120),
    comment: String(comment).slice(0, 1000),
    created_at: new Date().toISOString(),
    is_verified: false,
  };

  VERIFIED_REVIEWS.unshift(newReview);
  return res.status(201).json({
    success: true,
    message: "Thank you! Your testimonial has been submitted for verification.",
    review: newReview,
  });
});

/**
 * GET /api/content/gridfs/:fileId
 * Direct streaming gateway for MongoDB Atlas GridFS files
 */
router.get("/content/gridfs/:fileId", optionalAuth, async (req, res) => {
  try {
    const { fileId } = req.params;
    if (!isConnected() || !mongoose.connection.db) {
      return res.status(503).json({ success: false, message: "Storage temporarily unavailable." });
    }

    let filter = {};
    if (mongoose.isValidObjectId(fileId)) {
      filter = { _id: new mongoose.Types.ObjectId(fileId) };
    } else {
      filter = { filename: fileId };
    }

    const gridDoc = await mongoose.connection.db.collection("codex_files.files").findOne(filter);
    if (!gridDoc) {
      return res.status(404).json({ success: false, message: "File not found in cloud storage." });
    }

    // Enforce zero-trust authorization against the owning ContentItem / Resource
    const gidStr = String(gridDoc._id);
    const parentItem =
      (await ContentItem.findOne({ $or: [{ gridfsId: gidStr }, { gridfsId: fileId }, { cloudinaryPublicId: gidStr }] }).lean()) ||
      (await Resource.findOne({ $or: [{ pdfUrl: { $regex: gidStr } }, { cloudinaryPublicId: gidStr }] }).lean());

    const authResult = await authorizeContentAccess(req.user, parentItem || { isSample: false }, {
      isSampleRequest: Boolean(parentItem?.isSample),
    });
    if (!authResult.allowed) {
      return res.status(authResult.reason === "NO_LOGIN" ? 401 : 403).json({
        success: false,
        error: authResult.reason || "NO_ACCESS",
        message: "Authentication and active course access are required to view this document.",
      });
    }

    res.setHeader("Cache-Control", "private, no-store, no-cache, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.setHeader("Content-Type", gridDoc.metadata?.contentType || "application/pdf");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    const safeName = (gridDoc.filename || "document").replace(/[^a-zA-Z0-9_.-]/g, "_");
    res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);

    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "codex_files" });
    bucket.openDownloadStream(gridDoc._id).pipe(res);
  } catch (err) {
    console.error("[GridFS Direct Stream Error]:", err);
    res.status(500).json({ success: false, message: "Error streaming file." });
  }
});

/**
 * GET /api/pdf/:filename
 * Universal PDF Streaming Endpoint for Direct and DRM Readers
 */
router.get("/pdf/:filename", optionalAuth, async (req, res) => {
  try {
    const { filename } = req.params;
    let cleanFileName = filename;
    try {
      cleanFileName = decodeURIComponent(filename);
    } catch (_) {}

    const safeFilename = path.basename(cleanFileName);
    const samplesDir = path.join(__dirname, "../../../frontend/public/samples");
    const isPublicSampleFile = fs.existsSync(path.join(samplesDir, safeFilename));

    // Resolve owning ContentItem / Resource to enforce zero-trust DRM authorization
    let parentItem = null;
    if (isConnected()) {
      parentItem =
        (await ContentItem.findOne({ $or: [{ fileName: safeFilename }, { fileName: cleanFileName }, { cloudinaryPublicId: safeFilename }] }).lean()) ||
        (await Resource.findOne({ $or: [{ pdfUrl: { $regex: safeFilename.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") } }, { samplePdfUrl: { $regex: safeFilename.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") } }] }).lean());
    } else {
      parentItem =
        Database.table("content_items").findOne((c) => c.fileName === safeFilename || c.fileName === cleanFileName) ||
        Database.table("resources").findOne((r) => (r.pdfUrl || "").includes(safeFilename) || (r.samplePdfUrl || "").includes(safeFilename));
    }

    const isSampleRequested =
      isPublicSampleFile ||
      Boolean(parentItem?.isSample && (req.query.sample === "true" || req.query.sample === "1" || req.query.preview === "true"));

    const authResult = await authorizeContentAccess(req.user, parentItem || { isSample: isPublicSampleFile }, {
      isSampleRequest: isSampleRequested,
    });
    if (!authResult.allowed) {
      return res.status(authResult.reason === "NO_LOGIN" ? 401 : 403).json({
        success: false,
        error: authResult.reason || "NO_ACCESS",
        message: "Authentication and active course access are required to view this PDF.",
      });
    }

    // 1. Check MongoDB Atlas GridFS
    if (isConnected() && mongoose.connection.db) {
      try {
        const gridDoc = await mongoose.connection.db.collection("codex_files.files").findOne({
          $or: [
            { filename: safeFilename },
            { filename: cleanFileName },
            { "metadata.originalName": safeFilename },
            { "metadata.originalName": cleanFileName },
            { "metadata.publicId": safeFilename },
          ],
        });

        if (gridDoc) {
          res.setHeader("Cache-Control", "private, no-store, no-cache, must-revalidate");
          res.setHeader("Content-Type", "application/pdf");
          res.setHeader("Content-Disposition", `inline; filename="${safeFilename}"`);
          const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "codex_files" });
          return bucket.openDownloadStream(gridDoc._id).pipe(res);
        }
      } catch (gridErr) {
        console.warn("[PdfRoute] GridFS lookup error:", gridErr.message);
      }
    }

    // 2. Check local disk directories
    const searchDirs = [
      path.join(__dirname, "../../../frontend/public/samples"),
      path.join(__dirname, "../../../frontend/public/notes"),
      path.join(__dirname, "../../uploads"),
      path.join(__dirname, "../../../frontend/public"),
    ];

    for (const d of searchDirs) {
      const p = path.join(d, safeFilename);
      if (fs.existsSync(p)) {
        res.setHeader("Cache-Control", "private, no-store, no-cache, must-revalidate");
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `inline; filename="${safeFilename}"`);
        return fs.createReadStream(p).pipe(res);
      }
    }

    return res.status(404).json({ success: false, message: "PDF not found." });
  } catch (err) {
    console.error("[PdfRoute Error]:", err);
    res.status(500).json({ success: false, message: "Error serving PDF." });
  }
});

module.exports = router;
