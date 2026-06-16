# Quantum Cube v3

A production-grade, mobile-first PWA for Riyadh construction cost estimation, voucher capture, and approval workflows. Cyberpunk deep-dark command-center UI with dual-role authentication (creator/submitter), PostgreSQL persistence, and Cloudinary image uploads.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/quantum-cube run dev` — run the frontend (port 21155, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

## Seed Users

Hit `POST /api/seed` (dev only) to create the default users:
- **Creator:** `creator@quantumcube.sa` / `Creator@2024!`
- **Submitter:** `submitter@quantumcube.sa` / `Submit@2024!`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite (artifacts/quantum-cube, port 21155)
- API: Express 5 (artifacts/api-server, port 8080)
- DB: PostgreSQL + Drizzle ORM (lib/db)
- Auth: JWT in httpOnly cookie via `jose`, bcrypt password hashing
- Image upload: Multer + Cloudinary
- Validation: Zod v4, drizzle-zod
- API codegen: Orval (from OpenAPI spec in lib/api-spec)
- Build: esbuild (CJS bundle)
- PWA: manifest.json + service worker in quantum-cube/public/

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for all API types)
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks
- `lib/api-zod/src/generated/api.ts` — generated Zod schemas
- `lib/db/src/schema/` — Drizzle table definitions
  - `users.ts` → `security_profiles`
  - `estimations.ts` → `operational_estimations`
  - `vouchers.ts` → `asset_vouchers`
  - `payroll.ts` → `payroll_ledger`
  - `audit.ts` → `audit_log`
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/lib/` — auth.ts, calculations.ts, cloudinary.ts, audit.ts
- `artifacts/quantum-cube/src/pages/` — Login, Dashboard, Estimator, Estimations, Vouchers, Creator, Payroll

## Architecture decisions

- **Contract-first API:** OpenAPI spec in `lib/api-spec` generates both React Query hooks and Zod schemas. Never write raw fetch calls when generated hooks exist.
- **JWT in httpOnly cookie:** No localStorage auth — JWT stored in `qc_session` cookie, validated in Express middleware. `requireAuth` and `requireCreator` middleware handle both 401 and 403 cases.
- **Estimation as two-step flow:** `POST /api/estimate` runs the calculation engine (stateless) and returns results; `POST /api/estimations` persists the approved calculation as a ledger record. This separation keeps the calculator fast and the DB clean.
- **Voucher upload outside OpenAPI:** Multipart file upload at `POST /api/vouchers/upload` is handled as a raw Express+Multer route (not codegen'd) to avoid Blob/File type issues in generated code.
- **Audit log on all mutations:** All create/approve/reject operations write to `audit_log` asynchronously — failures are caught and logged but never bubble up to block the main operation.

## Product

- **Estimator:** Full Riyadh construction cost calculator (tiles/paint/gypsum work types) — computes days needed, team size, cost breakdown, recommended bid, and net yield in SAR
- **Voucher capture:** Upload receipt images (Cloudinary), log expense class and amount, track approval state
- **Approval workflow:** Creator-only panel to approve or reject pending estimations and vouchers
- **Payroll ledger:** Track worker daily rates and payout totals
- **Dashboard:** Summary stats across all entities, recent estimations list

## User preferences

- Cyberpunk deep-dark aesthetic — electric indigo + hot pink accents on near-black background
- Mobile-first, max ~430px content width centered on desktop
- Monospace font for all numbers and readouts (JetBrains Mono)
- No emojis anywhere in the UI
- Approval states: Pending Approval = amber, Approved = cyber-green (#ccff00), Rejected = rose-red

## Gotchas

- Google Fonts `@import url(...)` **must** be the very first line of `index.css` — before `@import "tailwindcss"`. PostCSS will fail if it appears after any other CSS rule.
- `pnpm --filter @workspace/db run push` must be run after any schema changes before the API server will work
- Run `pnpm run typecheck:libs` after any changes to `lib/db` schema before typechecking leaf packages
- The seed route at `POST /api/seed` is blocked in production (`NODE_ENV === "production"`)
- `import { z } from "zod/v4"` — always use `zod/v4` subpath in server code (catalog version is ^3.x which ships v4 under the subpath)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
