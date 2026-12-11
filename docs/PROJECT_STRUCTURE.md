# Project Structure

Overview of the `final law kaksha` repository layout.

## Top-Level Directory Tree

```text
final law kaksha/
├── .github/                  # GitHub workflows and automation
├── backend/                  # Express.js API server & MongoDB models
│   ├── src/
│   │   ├── middleware/       # Auth, role, and request middleware (authMiddleware.js)
│   │   ├── models/           # 25 Mongoose schemas/models
│   │   ├── routes/           # Express route modules
│   │   ├── services/         # Domain services (entitlements, curriculum, samples)
│   │   └── server.js         # Express app entry point
│   ├── tests/
│   │   └── runner.js         # Backend test suite runner
│   ├── .env.example          # Backend environment variable template
│   └── package.json
├── frontend/                 # Next.js 16 App Router application
│   ├── src/
│   │   ├── app/              # App Router pages & API route handlers
│   │   ├── components/       # Shared UI, admin, and student components
│   │   └── features/         # Feature-scoped modules (e.g. landing)
│   ├── .env.example          # Frontend environment variable template
│   └── package.json
├── docs/                     # Project documentation
│   ├── ARCHITECTURE.md
│   ├── DEVELOPMENT_GUIDE.md
│   ├── LawKaksha_Implementation_Spec.md
│   └── PROJECT_STRUCTURE.md
├── scripts/                  # Maintenance and utility scripts
├── .env.example              # Root environment template
├── render.yaml               # Render deployment configuration
├── package.json              # Root workspace scripts/metadata
└── README.md
```

## Frontend Routes (`frontend/src/app/`)

23 routes verified in `next build`:

- **Public Storefront:** `/`, `/about`, `/courses`, `/product/[id]`, `/subscriptions/[slug]`, `/sample-pdfs`, `/case-studies`, `/case-studies/[slug]`, `/offers`, `/reviews`, `/contact`
- **Auth & Checkout:** `/login`, `/register`, `/cart`, `/checkout`, `/checkout/success/[orderNo]`
- **Legal & Metadata:** `/privacy`, `/terms`, `/cookies`, `/refund`, `/robots.txt`, `/sitemap.xml`
- **Portals & Reader:** `/student`, `/admin`, `/reader`
- **Next.js API Proxy:** `/api/pdf/[filename]`

## Backend Modules (`backend/src/`)

- **Routes:** `authRoutes.js`, `catalogRoutes.js`, `contentRoutes.js`, `orderRoutes.js`, `adminRoutes.js`, `studentRoutes.js`
- **Services:** `entitlementService.js`, `curriculumAutomation.js`, `sampleGenerator.js`
- **Middleware:** `authMiddleware.js`
- **Models:** 25 Mongoose models covering users, courses, notes, study passes, orders, subscriptions, case studies, announcements, coupons, reviews, and site settings.
