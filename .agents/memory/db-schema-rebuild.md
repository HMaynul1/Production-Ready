---
name: DB schema rebuild order
description: After lib/db schema changes, typecheck:libs must run before leaf package typechecks
---

When you add columns to `lib/db/src/schema/*.ts`, the Drizzle inferred types are in lib output (`.tsbuildinfo` + `.d.ts` files). Leaf packages (`api-server`, `quantum-cube`) import these generated types.

**Required order after any `lib/db` change:**
1. `pnpm --filter @workspace/db run push` — apply to Postgres
2. `pnpm run typecheck:libs` — rebuild composite lib declarations
3. Then `pnpm --filter @workspace/api-server run typecheck` — now new columns are visible

**Why:** Skipping step 2 means `tsc --build` uses stale `.d.ts` files and the new columns don't exist on inferred types, causing TS2339 "property does not exist" errors that look like bugs in the route code but are actually just stale lib cache.

**How to apply:** Whenever editing `lib/db/src/schema/`, always run typecheck:libs before checking leaf packages.
