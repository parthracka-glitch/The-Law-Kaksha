# Development Guide

## Prerequisites

- Node.js (LTS recommended)
- npm
- MongoDB connection string (local or Atlas)

## Environment Variables

Copy the `.env.example` files and supply local values. **Never commit `.env` or `.env.local` files.**

### Backend (`backend/.env.example`)

- `PORT`, `NODE_ENV`, `FRONTEND_URL`
- `MONGODB_URI`, `JWT_SECRET`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`, `DISABLE_AUTO_SEED`, `ALLOW_AUTO_SEED`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`

### Frontend (`frontend/.env.example`)

- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- `JWT_SECRET`

## Running Locally

Start the backend API and frontend dev server in separate terminals:

```bash
# Terminal 1 — Backend
cd backend
npm install
npm start

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
```

## Testing & Quality Checks

Run these checks before committing changes:

```bash
# Backend unit & integration suite
cd backend
npm test

# Frontend TypeScript & production build
cd frontend
npm run typecheck
npm run build

# Frontend ESLint
npm run lint
```

## Known Technical Debt

- **Pre-existing ESLint warnings/errors:** `npm run lint` in `frontend/` has pre-existing `@typescript-eslint/no-explicit-any` and unused-variable issues in older files (e.g., `login/page.tsx`, `student/page.tsx`, `offers/page.tsx`, `StudentCoursesHierarchyTab.tsx`) that do not block `tsc --noEmit` or `next build`.
- **Legacy/parallel landing components:** `frontend/src/components/HeroSection.tsx` is superseded by `frontend/src/features/landing/components/HeroSection.tsx`, and both `@/components/Footer` and `@/features/landing/components/Footer` remain in use across different pages.
