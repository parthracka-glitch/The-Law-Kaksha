# The Law Kaksha

Full-stack legal education platform for CA Foundation & CSEET students, built with a Next.js App Router frontend and an Express.js + MongoDB backend.

## Key Capabilities

- **Public Storefront:** Course catalog, product details, sample PDFs, landmark case studies, reviews, offers, cart, and Razorpay checkout with order receipt generation.
- **Student Portal (`/student`):** Authenticated learning dashboard with DRM/device-session controls, 30-day subscription/pass expiry enforcement, renewal flow, Digital Study Codex PDF reader, smart revision notes, and student case studies.
- **Admin Panel (`/admin`):** 6-hub management console (Admin Dashboard, Students & DRM, Student Dashboard content, Study Materials & Sample PDFs, Orders & Sales/Subscriptions, Website & Branding).

## Repository Layout

- `frontend/` — Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS)
- `backend/` — Express.js REST API, Mongoose models (MongoDB), Razorpay & Cloudinary integrations, unit/integration test runner
- `docs/` — Architecture, project structure, and development documentation
- `scripts/` — Operational and maintenance scripts

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm test
npm start
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run typecheck
npm run dev
```

## Verification Commands

- **Backend tests:** `cd backend && npm test`
- **Frontend typecheck:** `cd frontend && npm run typecheck`
- **Frontend production build:** `cd frontend && npm run build`
- **Frontend lint:** `cd frontend && npm run lint`

## Documentation

- [Project Structure](docs/PROJECT_STRUCTURE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Development Guide](docs/DEVELOPMENT_GUIDE.md)
