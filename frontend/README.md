# Frontend — Ledger Web Client

Next.js 16 (App Router) and TypeScript web interface for Ledger personal finance analytics, statement uploads, and transaction management.

## Overview

The frontend owns:

- **App Router Pages (`src/app/`):** Server-rendered route entry points, route metadata/canonicals, dynamic `sitemap.xml` and `robots.txt` endpoints, and layout wrappers.
- **Feature Modules (`src/features/`):** Self-contained domain views, components, API service wrappers, and types for `accounts`, `categories`, `counterparties`, `dashboard`, `imports`, `income-expenses`, and `transactions`.
- **Server & Client State:** TanStack Query v5 hooks (`src/hooks/`) for backend caching/invalidation, Zustand (`src/stores/use-ui-store.ts`) for UI state such as amount visibility masking, and an optional in-memory demo mode (`src/lib/demo-mode.ts`).

## Architecture & Directory Structure

```text
frontend/
├── public/                  # Static SVG assets
├── src/
│   ├── app/                 # Next.js App Router routes, layout.tsx, globals.css, sitemap.ts, robots.ts
│   │   ├── accounts/
│   │   ├── banks/           # Coming-soon module placeholder (noindex)
│   │   ├── categories/      # Overview + [categoryId] detail route
│   │   ├── counterparties/  # Overview + [counterpartyId] detail route
│   │   ├── dashboard/       # Redirects to / via next.config.ts (noindex)
│   │   ├── imports/
│   │   ├── income-expenses/
│   │   ├── providers/       # Coming-soon module placeholder (noindex)
│   │   ├── savings/         # Coming-soon module placeholder (noindex)
│   │   └── transactions/
│   ├── components/
│   │   ├── charts/          # Base Recharts wrappers
│   │   ├── layout/          # Providers (QueryClient, Toaster) and OnboardingGuardGate
│   │   ├── shared/          # SidebarNav, PageHeader, DataTable, DateRangePicker, drawers, skeletons
│   │   └── ui/              # Reusable UI primitives (button, card, dialog, select, table, tabs, etc.)
│   ├── constants/           # App constants and demo seed dataset
│   ├── features/            # Domain modules (components/, services/, types/, index.ts)
│   ├── hooks/               # TanStack Query data hooks and UI hooks
│   ├── lib/                 # Typed fetch wrapper (api-client.ts), demo-mode engine, query-client
│   ├── stores/              # Zustand client stores
│   ├── types/               # Shared API DTO TypeScript interfaces
│   └── utils/               # Formatting, date, category, and transaction helpers
├── next.config.ts           # Next.js config (/dashboard -> / redirect, allowedDevOrigins)
├── package.json             # Dependencies and scripts
└── tsconfig.json            # TypeScript compiler configuration
```

## Dependencies

Key packages defined in [`package.json`](./package.json):

- **Framework & UI:** `next@16.2.10`, `react@19.2.4`, `@base-ui/react`, `lucide-react`, `motion`, `sonner`, `tailwindcss@^4`
- **State, Forms & Charts:** `@tanstack/react-query@^5.101.2`, `zustand@^5.1.0`, `react-hook-form`, `zod@^4.4.3`, `recharts@^3.9.2`

## Installation & Configuration

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables (optional):**

   Create `frontend/.env.local` to override defaults:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_DEMO_MODE=false
   ```

   - `NEXT_PUBLIC_API_URL`: FastAPI backend origin used by `src/lib/api-client.ts`.
   - `NEXT_PUBLIC_SITE_URL`: Base origin for `metadataBase`, `sitemap.xml`, and `robots.txt`.
   - `NEXT_PUBLIC_DEMO_MODE`: Set to `true` or `1` to serve all queries from local seed data in `src/lib/demo-mode.ts`.

## Usage & Routing

Start the development server on `http://localhost:3000`:

```bash
npm run dev
```

Primary application routes:

- `/` — Main financial dashboard overview (`/dashboard` redirects to `/`)
- `/accounts` — Financial accounts and balances
- `/categories` and `/categories/[categoryId]` — Category and subcategory spending analytics
- `/counterparties` and `/counterparties/[counterpartyId]` — Counterparty rankings and transaction histories
- `/transactions` — Searchable, filterable ledger table
- `/imports` — Bank statement and invoice upload workflow
- `/income-expenses` — Monthly income vs. expense drilldowns
- `/savings`, `/banks`, `/providers` — Upcoming module placeholders

## Development & Testing

Available scripts from [`package.json`](./package.json):

```bash
npm run dev      # Start Next.js development server
npm run build    # Create production build
npm run start    # Serve production build
npm run lint     # Run ESLint
npx tsc --noEmit # Run TypeScript type-checking
```

**Architecture Conventions:**
- Keep route files under `src/app/` thin; place domain components, API calls, and types inside `src/features/<domain>/`.
- Share cross-domain primitives under `src/components/shared/` or `src/components/ui/` and data hooks under `src/hooks/`.

## Related Documentation

- [Root Repository README](../README.md)
- [Backend Subsystem README](../backend/README.md)
