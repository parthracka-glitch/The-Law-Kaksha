# Architecture

## System Overview

The Law Kaksha follows a decoupled client-server architecture:

1. **Frontend (`frontend/`):** Next.js 16 (App Router) with React 19, TypeScript, and Tailwind CSS. Handles SSR/SSG public pages, client-side portals (`/student`, `/admin`), and secure PDF streaming via `/api/pdf/[filename]`.
2. **Backend (`backend/`):** Node.js + Express.js REST API backed by MongoDB (Mongoose). Handles authentication, role-based authorization, Razorpay payment verification & webhooks, 30-day course/pass entitlements, and Cloudinary media storage.

## Request & Auth Flow

```text
Browser / Next.js Frontend
   │
   ├── Public pages ──────────────────▶ GET /api/catalog, /api/content
   ├── Auth & Google OAuth ───────────▶ /api/auth/* (JWT + HTTP-only/bearer token)
   ├── Checkout & Razorpay Webhook ───▶ /api/orders/* (HMAC signature verification)
   ├── Student Portal (/student) ─────▶ /api/student/* (authMiddleware + entitlement/DRM checks)
   └── Admin Panel (/admin) ──────────▶ /api/admin/* (authMiddleware + admin role check)
```

## Key Subsystems

- **Entitlements & 30-Day Access (`entitlementService.js`):** Tracks course and study-pass validity windows (1 month / 30 days), enforces expiry on student material access, and surfaces renewal & expiry dates in both the student dashboard and admin orders/subscriptions views.
- **Segregated Case Studies:** Website public case studies (`/case-studies`) and student dashboard weekly case studies are managed independently so publishing to one does not leak into the other.
- **Sample PDF Management:** Admins can curate which PDFs appear on the public `/sample-pdfs` listing independently of paid study materials.
- **PDF Delivery (`/api/pdf/[filename]`):** Proxies/streams protected study PDFs with session validation rather than exposing raw storage URLs directly in client markup.

## External Integrations

- **MongoDB / Atlas:** Primary persistence via Mongoose (`MONGODB_URI`).
- **Razorpay:** Order creation, checkout verification, and webhook reconciliation (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`).
- **Cloudinary:** Media and document storage (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
- **Google OAuth:** Optional student sign-in (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`).
