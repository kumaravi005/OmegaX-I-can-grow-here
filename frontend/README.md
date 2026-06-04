# OmegaX Frontend

OmegaX is a mentorship and future-readiness platform for small-town students. This folder contains the complete frontend application: a Next.js landing page for the OmegaX mentorship ecosystem, with responsive sections for the problem statement, mentorship journey, mentors, pricing, and final call to action.

The repository root is intentionally kept open for backend code. Keep all frontend-only code inside this `frontend/` folder.

## Tech Stack

- Next.js 16 with the App Router
- React 19
- TypeScript
- Tailwind CSS 4
- ESLint with Next.js rules

## Folder Structure

```text
frontend/
  public/                 Static assets served from the site root
  src/
    app/
      favicon.ico         App favicon
      globals.css         Global Tailwind styles, theme tokens, animations
      layout.tsx          Root layout, metadata, font setup
      page.tsx            OmegaX landing page
  eslint.config.mjs       ESLint configuration
  next.config.ts          Next.js configuration
  package.json            Frontend scripts and dependencies
  postcss.config.mjs      Tailwind/PostCSS configuration
  tsconfig.json           TypeScript configuration
```

## Getting Started

Run frontend commands from this folder:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Available Scripts

```bash
npm run dev
```

Starts the local development server using Next.js.

```bash
npm run build
```

Creates a production build.

```bash
npm run start
```

Runs the production build locally after `npm run build`.

```bash
npm run lint
```

Runs ESLint checks for the frontend.

## Current Frontend Status

- The landing page is implemented in `src/app/page.tsx`.
- Styling is handled with Tailwind utility classes and shared global CSS in `src/app/globals.css`.
- Mentor images and SVG assets are stored in `public/`.
- The app builds successfully from this `frontend/` folder.
- ESLint passes with one warning about using plain `<img>` tags instead of Next.js `<Image />`.

## Backend Integration Notes

Backend code should be added at the repository root or inside a separate backend folder, depending on the architecture you choose.

Recommended root layout:

```text
ox/
  docs/       Product, architecture, database, and execution planning docs
  frontend/   Next.js frontend application
  backend/    Future backend application or API code
```

The product docs in `../docs/` describe the planned system architecture, database schema, PRD, UI/UX specs, and execution plan. Use those files as the source of truth when building authentication, dashboards, task assignment, submissions, mentor workflows, and admin tools.

## Important Files

- `../docs/layer_1_system_architecture.md`: planned frontend/backend architecture
- `../docs/layer_2_database_schema.md`: proposed database tables and roles
- `../docs/layer_3_detailed_prd.md`: product workflows and business rules
- `../docs/layer_4_ui_ux_specs.md`: dashboard and UI behavior specs
- `../docs/layer_5_execution_plan.md`: phased development roadmap

## Notes for Future Work

- Update `src/app/layout.tsx` metadata before production deployment.
- Replace placeholder WhatsApp/contact information with real business details.
- Consider migrating mentor `<img>` tags to Next.js `<Image />` for image optimization.
- Add environment variables when backend/auth integration begins.
