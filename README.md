# OmegaX — Look Beyond Limits

A mobile-first mentorship and future-readiness platform for small-town students (classes 8–12, CBSE & BSEB), designed to run on a **₹0/month free-tier stack**.

## Tech Stack
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, `lucide-react`
- **Backend (Free Tier):** Supabase (PostgreSQL, Row-Level Security, Auth, Storage, Realtime)
- **Validation:** `zod`
- **Auth Model:** Mobile Number + Admin-Created Password (no paid SMS/OTP required)

## Project Structure
```text
src/
├── app/            # Next.js App Router pages & /api route handlers
├── frontend/
│   ├── components/ # All UI components, modals, and dashboard clients
│   └── lib/        # Client helpers (mock data, image compression)
├── backend/
│   ├── supabase/   # Supabase clients (browser, server, admin, env guards)
│   └── lib/        # Auth mapping, mobile validation, SLA/time helpers
└── proxy.ts        # Role-based route guard middleware
supabase/           # PostgreSQL migrations & setup guide
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000).

> In local development (without `.env.local`), `/student`, `/mentor`, and `/admin` open in **Preview Mode** with sample data. In production, missing Supabase environment variables fail closed and redirect to `/login`.

## Connecting Supabase (Live Mode)
Follow [supabase/SETUP.md](supabase/SETUP.md) to:
1. Create a free Supabase project.
2. Run `supabase/migrations/0001_init_schema.sql`.
3. Copy `.env.example` to `.env.local` and fill in your project keys.
4. Create the first `core_admin` account.

## Project Docs
- [Layer 1 — System Architecture](docs/layer_1_system_architecture.md)
- [Layer 2 — Database Schema](docs/layer_2_database_schema.md)
- [Layer 3 — Detailed PRD](docs/layer_3_detailed_prd.md)
- [Layer 4 — UI/UX Specs](docs/layer_4_ui_ux_specs.md)
- [Layer 5 — Execution Plan](docs/layer_5_execution_plan.md)
- [Implementation Gaps & Recommendations](docs/implementation_gap_and_recommendations.md)
