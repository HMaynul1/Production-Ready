**Exploring user request**  
Considering the user's request for a polished PWA design with backend support, I am evaluating whether to conduct additional searches or utilize existing results for relevant information.
Absolutely — below is a **production-grade full system instruction/specification** for **Quantum Cube v3**, rewritten as a **real-world, mobile-first PWA architecture brief** with a **real backend**, **Neon database**, **Cloudinary media pipeline**, and a polished **cyberpunk dark UI system**.

I based this on your current **Quantum Cube** blueprint in [Document.docx](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216&EntityRepresentationId=92bb3b52-9299-4187-a139-6b74b836dbbd), which already defines the core product shape: a mobile-first Next.js PWA, Riyadh-specific estimation engine, dual-role access model, and Neon + Cloudinary backend stack. [1](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216)

I also aligned the production rules with current docs and references:
- Next.js supports server-side environment variables from `.env*`, warns that `.env` files should not be committed, and exposes only `NEXT_PUBLIC_` variables to the browser. [2](https://nextjs.org/docs/pages/guides/environment-variables)
- Next.js App Router uses `route.js|ts` **Route Handlers** inside the `app` directory for backend endpoints. [3](https://nextjs.org/docs/app/getting-started/route-handlers)
- Neon recommends `@neondatabase/serverless` for Next.js App Router and server-side/serverless usage. [4](https://neon.com/docs/guides/nextjs)[5](https://vercel.com/marketplace/neon/neon)
- Cloudinary says the API secret must never be exposed in client-side code, and user-provided input should be validated and sanitized before API calls. [6](https://cloudinary.com/documentation/image_upload_api_reference)[7](https://cloudinary.com/documentation/cloudinary_references)[8](https://cloudinary.com/documentation/cloudinary_sdks)
- Production PWA guidance consistently requires a proper manifest, icons, and a service worker for installability, offline support, and caching behavior. [9](https://wirefuture.com/post/progressive-web-apps-pwa-best-practices-for-2026)[10](https://www.digitalapplied.com/blog/progressive-web-apps-2026-pwa-performance-guide)[11](https://www.iloveblogs.blog/post/progressive-web-apps-complete-guide-2026)

---

# Quantum Cube v3 — Full System Instructions (Production-Grade)

## 1) Master System Goal

**Quantum Cube** is a **production-grade mobile-first Progressive Web Application** for **construction cost estimation, voucher capture, and approval workflow management** tailored to **Riyadh market operations**.

The system must provide:

- **Fast, touch-first mobile UI**
- **Offline-tolerant PWA behavior**
- **Secure role-based authentication**
- **Real database persistence using Neon**
- **Real receipt/voucher upload handling using Cloudinary**
- **A server-side calculation and approval engine**
- **A polished cyberpunk deep-dark design language**
- **Low-friction deployment to Vercel using Next.js App Router**

This v3 system replaces any prior hardcoded or client-only authentication logic with **real backend-controlled security** and **server-managed secrets**.

---

## 2) Non-Negotiable Production Rules

### Security Rules
1. **Never hardcode secrets** in source files, frontend code, or deployment scripts.
2. All secrets must be loaded through server-side environment variables only.
3. The browser must never receive:
   - database URLs
   - API secrets
   - administrative credentials
   - session signing secrets
4. Authentication must be validated **server-side only**.
5. All privileged actions must verify:
   - authenticated session
   - role clearance
   - request validity
6. Every upload and every mutation request must be validated on the server.

These rules follow the documented Next.js environment-variable behavior and Cloudinary server-side secret handling guidance. [2](https://nextjs.org/docs/pages/guides/environment-variables)[6](https://cloudinary.com/documentation/image_upload_api_reference)[8](https://cloudinary.com/documentation/cloudinary_sdks)

### Backend Rules
1. Backend endpoints must use **App Router Route Handlers**.
2. Database access must use **`@neondatabase/serverless`**.
3. File uploads must be processed through a backend-controlled Cloudinary flow.
4. Destructive or approval-related endpoints must require creator authorization.

These patterns align with the Next.js Route Handlers model and Neon serverless guidance. [3](https://nextjs.org/docs/app/getting-started/route-handlers)[4](https://neon.com/docs/guides/nextjs)[5](https://vercel.com/marketplace/neon/neon)

### PWA Rules
1. The app must have:
   - valid `manifest.json`
   - proper icon set
   - service worker registration
   - installable shell
   - offline fallback strategy
2. Static assets should be cached safely.
3. Dynamic API requests should use a network-aware strategy and avoid stale critical financial data.

These are consistent with current PWA references emphasizing manifest completeness, service-worker support, and content-type-specific caching strategies. [9](https://wirefuture.com/post/progressive-web-apps-pwa-best-practices-for-2026)[10](https://www.digitalapplied.com/blog/progressive-web-apps-2026-pwa-performance-guide)[11](https://www.iloveblogs.blog/post/progressive-web-apps-complete-guide-2026)

---

## 3) Product Identity

**System Name:** Quantum Cube  
**Edition:** v3 Production  
**Domain Focus:** Riyadh construction estimation and site voucher workflow  
**Platform:** Mobile-first web app / PWA  
**Framework:** Next.js App Router  
**Backend:** Route Handlers + server utilities  
**Database:** Neon serverless PostgreSQL  
**Media Storage:** Cloudinary  
**Deployment Target:** Vercel  
**Authentication Model:** Secure session cookie with role-based access  
**User Roles:** `creator`, `submitter`

Your current blueprint already frames the product around mobile execution, role-based control, Riyadh-specific estimation logic, and a Neon / Cloudinary backend design. [1](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216)

---

## 4) Primary Functional Modules

### A. Estimation Engine
The estimation engine must:
- accept project cost inputs
- calculate workforce requirement
- calculate project duration
- compute:
  - payroll
  - logistics
  - indirect overhead
  - tooling allocation
  - material costs
  - regulatory/compliance costs
- return:
  - total outflow
  - recommended bid
  - projected net yield

Your existing formula and local market calibration come directly from [Document.docx](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216&EntityRepresentationId=92bb3b52-9299-4187-a139-6b74b836dbbd), including work types and Riyadh-oriented productivity values. [1](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216)

### B. Voucher Module
The voucher system must:
- capture receipt images from mobile devices
- upload them to Cloudinary
- link them to estimations
- store metadata in Neon
- track approval state
- support later verification and audit

### C. Authentication & Clearance
The system must provide:
- secure login
- session cookie issuance
- creator-only protected actions
- server-side role checks
- route protection middleware

### D. Payroll / Ledger
The app must allow future extension into:
- payroll ledger items
- daily worker tracking
- approval signature workflow
- cost traceability against estimations

Your existing schema draft already includes estimations, vouchers, payroll, and role-aware users. [1](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216)

---

## 5) Production Architecture

## Client Layer
Use a mobile-first Next.js PWA frontend with:
- App Router pages
- responsive layout capped near small-phone width
- installable manifest
- service worker
- touch-first controls
- camera/file input for voucher capture
- optimistic UI where safe
- accessible, high-contrast controls

## Server Layer
Use Next.js Route Handlers in `app/api/*` for:
- login
- logout
- estimate calculation
- voucher upload
- approval actions
- record listing

Next.js Route Handlers are the documented backend request model inside the `app` directory. [3](https://nextjs.org/docs/app/getting-started/route-handlers)

## Data Layer
Use Neon with `@neondatabase/serverless`:
- pooled connection string for runtime queries
- parameterized SQL queries
- tables for:
  - users
  - estimations
  - vouchers
  - payroll ledger
  - audit log

Neon documents the App Router pattern using `@neondatabase/serverless`, and the integration guidance also uses `process.env.DATABASE_URL` in server code. [4](https://neon.com/docs/guides/nextjs)[5](https://vercel.com/marketplace/neon/neon)

## Media Layer
Use Cloudinary server configuration on the backend:
- image validation
- upload size controls
- secure upload
- folder separation for vouchers
- returned secure URL stored in DB

Cloudinary explicitly states that backend SDKs handle authentication and that the API secret must never be exposed in client-side code. It also recommends validating and sanitizing user input. [6](https://cloudinary.com/documentation/image_upload_api_reference)[7](https://cloudinary.com/documentation/cloudinary_references)[8](https://cloudinary.com/documentation/cloudinary_sdks)

---

## 6) Folder Structure (Required)

```text
quantum-cube/
├─ .gitignore
├─ .env.example
├─ package.json
├─ vercel.json
├─ jsconfig.json
├─ public/
│  ├─ manifest.json
│  ├─ sw.js
│  ├─ offline.html
│  └─ icons/
│     ├─ icon-192.png
│     ├─ icon-512.png
│     └─ maskable-512.png
└─ src/
   ├─ middleware.js
   ├─ lib/
   │  ├─ db.js
   │  ├─ auth.js
   │  ├─ cloudinary.js
   │  ├─ validation.js
   │  ├─ calculations.js
   │  └─ constants.js
   └─ app/
      ├─ layout.js
      ├─ page.js
      ├─ creator/page.js
      ├─ estimations/page.js
      ├─ vouchers/page.js
      └─ api/
         ├─ auth/
         │  ├─ login/route.js
         │  └─ logout/route.js
         ├─ estimate/route.js
         ├─ vouchers/
         │  ├─ upload/route.js
         │  ├─ list/route.js
         │  └─ approve/route.js
         └─ estimations/
            ├─ create/route.js
            ├─ list/route.js
            └─ approve/route.js
```

---

## 7) Environment Variable Policy

## Required Variables
```env
APP_NAME="Quantum Cube"
POWERED_BY="EAY Quantum Technology"

DATABASE_URL=""
DATABASE_URL_UNPOOLED=""

SESSION_SECRET=""
CREATOR_EMAIL=""

CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

NEXT_PUBLIC_APP_NAME="Quantum Cube"
NEXT_PUBLIC_DEFAULT_LANGUAGE="en"
```

## Rules
- `DATABASE_URL`, `SESSION_SECRET`, and all Cloudinary secret values are server-only.
- Only `NEXT_PUBLIC_*` values may be sent to the client.
- `.env.local` must stay uncommitted.

This follows the documented Next.js environment-variable model, where non-`NEXT_PUBLIC_` variables remain server-side and `.env` secrets should not be checked in. [2](https://nextjs.org/docs/pages/guides/environment-variables)

---

## 8) Database Design (Production Schema)

```sql
CREATE TABLE IF NOT EXISTS security_profiles (
  profile_id SERIAL PRIMARY KEY,
  identity_email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  clearance_tier VARCHAR(50) NOT NULL DEFAULT 'submitter',
  registered_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS operational_estimations (
  estimation_id SERIAL PRIMARY KEY,
  project_identifier_slug VARCHAR(255) NOT NULL,
  execution_scope_type VARCHAR(50) NOT NULL CHECK (execution_scope_type IN ('tiles','paint','gypsum')),
  metric_surface_area NUMERIC(12,2) NOT NULL CHECK (metric_surface_area >= 0),
  rate_technician_day NUMERIC(10,2) NOT NULL CHECK (rate_technician_day >= 0),
  rate_labor_day NUMERIC(10,2) NOT NULL CHECK (rate_labor_day >= 0),
  logistics_transport_day NUMERIC(10,2) NOT NULL CHECK (logistics_transport_day >= 0),
  logistics_food_day NUMERIC(10,2) NOT NULL CHECK (logistics_food_day >= 0),
  logistics_housing_day NUMERIC(10,2) NOT NULL CHECK (logistics_housing_day >= 0),
  capital_tooling_month NUMERIC(10,2) NOT NULL CHECK (capital_tooling_month >= 0),
  management_supervisor_day NUMERIC(10,2) NOT NULL CHECK (management_supervisor_day >= 0),
  administration_office_day NUMERIC(10,2) NOT NULL CHECK (administration_office_day >= 0),
  asset_depreciation_day NUMERIC(10,2) NOT NULL CHECK (asset_depreciation_day >= 0),
  withholding_retention_sqm NUMERIC(10,2) NOT NULL CHECK (withholding_retention_sqm >= 0),
  regulatory_compliance_sqm NUMERIC(10,2) NOT NULL CHECK (regulatory_compliance_sqm >= 0),
  procurement_material_sqm NUMERIC(10,2) NOT NULL CHECK (procurement_material_sqm >= 0),
  target_margin_percentage NUMERIC(5,2) NOT NULL CHECK (target_margin_percentage >= 0),
  calculated_aggregate_outflow NUMERIC(14,2) NOT NULL,
  recommended_market_bid NUMERIC(14,2) NOT NULL,
  ledger_approval_state VARCHAR(50) NOT NULL DEFAULT 'Pending Approval',
  origin_user_id INT REFERENCES security_profiles(profile_id) ON DELETE RESTRICT,
  approved_by_user_id INT REFERENCES security_profiles(profile_id) ON DELETE SET NULL,
  approval_timestamp TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS asset_vouchers (
  voucher_id SERIAL PRIMARY KEY,
  associated_estimation_id INT REFERENCES operational_estimations(estimation_id) ON DELETE SET NULL,
  expense_classification VARCHAR(100) NOT NULL,
  declared_monetary_amount NUMERIC(12,2) NOT NULL CHECK (declared_monetary_amount >= 0),
  secure_cloudinary_url TEXT NOT NULL,
  upload_mime_type VARCHAR(100),
  upload_size_bytes BIGINT,
  contextual_narrative TEXT,
  verification_clearance_state VARCHAR(50) NOT NULL DEFAULT 'Pending Approval',
  recorded_by_user_id INT REFERENCES security_profiles(profile_id) ON DELETE SET NULL,
  recorded_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payroll_ledger (
  entry_id SERIAL PRIMARY KEY,
  worker_name VARCHAR(255) NOT NULL,
  role_designation VARCHAR(100) NOT NULL,
  daily_rate_applied NUMERIC(10,2) NOT NULL CHECK (daily_rate_applied >= 0),
  days_tracked NUMERIC(6,1) NOT NULL CHECK (days_tracked >= 0),
  total_gross_payout NUMERIC(12,2) NOT NULL CHECK (total_gross_payout >= 0),
  approval_signature VARCHAR(50) NOT NULL DEFAULT 'Pending Approval',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_log (
  audit_id SERIAL PRIMARY KEY,
  actor_user_id INT REFERENCES security_profiles(profile_id) ON DELETE SET NULL,
  event_type VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  metadata_json JSONB,
  recorded_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_estimation_user ON operational_estimations(origin_user_id);
CREATE INDEX IF NOT EXISTS idx_voucher_link ON asset_vouchers(associated_estimation_id);
CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_log(actor_user_id);
```

This schema builds directly on the structures already present in [Document.docx](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216&EntityRepresentationId=92bb3b52-9299-4187-a139-6b74b836dbbd) and hardens them with constraints, approval traceability, and auditing. [1](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216)

---

## 9) Estimation Logic (Required Formula)

The app must implement these productivity standards:

- `tiles = 12 sqm/day`
- `paint = 25 sqm/day`
- `gypsum = 15 sqm/day`

The app must compute:

```text
P = max(2, ceil(A / 35) + 2)
D = ceil(A / productivityFactor)

Direct payroll     = (S_t + S_l) * P * D
Logistics          = (C_tr + C_fd + C_ac) * P * D
Indirect overhead  = (O_su + O_of + O_dp) * P * D
Tool allocation    = (C_tl / 30) * D
Material cost      = A * M
Compliance cost    = (D_re + G_gv) * A

Outflow_total      = sum(all costs)
Bid_rec            = Outflow_total * (1 + P_m / 100)
Net Yield          = Bid_rec - Outflow_total
```

Those exact modeling elements are already defined in your existing [Document.docx](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216&EntityRepresentationId=92bb3b52-9299-4187-a139-6b74b836dbbd) blueprint. [1](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216)

---

## 10) Real Authentication Standard

## Required Auth Behavior
- login endpoint validates email/password on the server
- password stored only as `password_hash`
- session issued via **secure httpOnly cookie**
- middleware protects creator routes
- creator-only actions require role match
- no password comparison in client-side React code

## Forbidden Auth Behavior
- hardcoded credentials in UI
- localStorage tokens for admin control
- client-side-only approval toggles
- plaintext password storage

The requirement to keep secrets and token handling server-side is consistent with the current Next.js environment separation and backend route design model. [2](https://nextjs.org/docs/pages/guides/environment-variables)[3](https://nextjs.org/docs/app/getting-started/route-handlers)

---

## 11) API Contract

## `POST /api/auth/login`
Input:
```json
{
  "email": "user@example.com",
  "password": "strong-password"
}
```

Output:
```json
{
  "success": true,
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "Display Name",
    "role": "creator"
  }
}
```

## `POST /api/auth/logout`
Clears session cookie.

## `POST /api/estimate`
Input includes:
- area
- workType
- all cost dimensions

Output includes:
- daysNeeded
- totalPeople
- totalOutflow
- recommendedBid
- netYield
- full cost breakdown

## `POST /api/estimations/create`
Creates a persisted estimation row in Neon.

## `POST /api/vouchers/upload`
Must:
- accept multipart form data
- validate file existence
- validate MIME type
- validate file size
- upload using backend Cloudinary SDK or signed flow
- store secure URL + metadata in DB

Cloudinary explicitly supports backend-authenticated uploads and states that the API secret must not be exposed in public client code. [6](https://cloudinary.com/documentation/image_upload_api_reference)[8](https://cloudinary.com/documentation/cloudinary_sdks)

## `POST /api/vouchers/approve`
Creator-only endpoint to approve or reject a voucher.

## `POST /api/estimations/approve`
Creator-only endpoint to approve or reject an estimation.

---

## 12) Cloudinary Integration Rules

### Production Upload Policy
- prefer backend-controlled uploads for secure workflows
- allow only image types you explicitly support
- reject over-limit files
- sanitize any caption/context/tag inputs
- store only secure asset URLs in DB
- group uploads under app-specific folders

### Required Restrictions
- do not expose `CLOUDINARY_API_SECRET` in browser code
- do not trust file extensions alone
- do not persist uploads without DB linkage
- do not use raw user-provided metadata without validation

These rules follow the Cloudinary Upload API and SDK guidance, including “never expose your API secret in public client-side code” and “validate and sanitize user-provided input.” [6](https://cloudinary.com/documentation/image_upload_api_reference)[7](https://cloudinary.com/documentation/cloudinary_references)[8](https://cloudinary.com/documentation/cloudinary_sdks)

---

## 13) Neon Integration Rules

### Required Driver
Use:
```bash
npm install @neondatabase/serverless
```

### Required Usage Pattern
```javascript
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
```

### Rules
- runtime DB calls must stay server-side
- use parameterized SQL
- use pooled runtime connection string
- keep direct/unpooled connection for migrations only if needed

This follows the Neon App Router setup guidance and integration examples with Vercel. [4](https://neon.com/docs/guides/nextjs)[5](https://vercel.com/marketplace/neon/neon)

---

## 14) PWA Production Requirements

## `manifest.json`
Must include:
- `name`
- `short_name`
- `start_url`
- `display`
- `background_color`
- `theme_color`
- icons at installable sizes
- preferably maskable icon support

## `sw.js`
Must:
- cache app shell assets
- support offline page fallback
- use safe caching strategy per resource type
- manage versioned cache names

## Installability
The app must:
- be served over HTTPS
- register a service worker
- expose a valid manifest
- present install assets correctly

These requirements are repeatedly called out in the PWA references you asked me to ground against. [9](https://wirefuture.com/post/progressive-web-apps-pwa-best-practices-for-2026)[10](https://www.digitalapplied.com/blog/progressive-web-apps-2026-pwa-performance-guide)[11](https://www.iloveblogs.blog/post/progressive-web-apps-complete-guide-2026)

### Recommended Cache Strategy
- **Cache-first:** hashed JS/CSS/static icons
- **Network-first:** financial API data and estimation lists
- **Stale-while-revalidate:** non-critical screens and content lists

This resource-aware strategy matches current PWA guidance that different content types need different cache behavior. [10](https://www.digitalapplied.com/blog/progressive-web-apps-2026-pwa-performance-guide)[11](https://www.iloveblogs.blog/post/progressive-web-apps-complete-guide-2026)

---

## 15) Mobile-First Design System (Polished Cyberpunk Production Theme)

## Design Intent
The interface must feel:
- industrial
- futuristic
- premium
- dense but readable
- optimized for single-hand mobile use

Your current blueprint already defines a cyberpunk deep-dark mobile-first language, including a compact viewport target and a high-contrast palette. [1](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216)

## Layout Rules
- max content width: `440px`
- page padding: `12px–16px`
- card radius: `12px–16px`
- tap targets: minimum `48px`
- sticky bottom quick actions on mobile
- minimal typing effort
- numeric keypad where possible

The fixed-width mobile-first layout and 48px interaction targets come from your current system brief. [1](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216)

## Color Tokens
```css
--bg-0: #020205;
--bg-1: rgba(7, 13, 25, 0.72);
--bg-2: rgba(255, 255, 255, 0.04);
--line: rgba(255,255,255,0.08);
--text-0: #f8fafc;
--text-1: #cbd5e1;
--text-2: #94a3b8;
--primary: #6366f1;
--accent: #ec4899;
--success: #ccff00;
--warning: #f59e0b;
--danger: #ef4444;
```

## Surface Style
- dark radial gradient page background
- translucent glass cards
- neon edge highlights
- minimal blur for performance
- strong information hierarchy

## Typography
- `Inter` or `Plus Jakarta Sans` for system UI
- `Hind Siliguri` for Bangla rendering if bilingual mode stays in scope

Those typography choices and overall visual direction are present in your current blueprint. [1](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216)

## UI Components Required
- shell header
- role/status badge
- tab switcher
- estimator form card
- result summary card
- voucher capture card
- voucher list card
- creator approval card
- toast feedback
- install prompt banner
- offline status indicator

---

## 16) UX Rules

### Estimator Screen
- user selects work type
- enters area and cost inputs
- taps one primary action button
- receives instant structured results
- sees:
  - manpower
  - days
  - total outflow
  - recommended bid
  - profit

### Voucher Screen
- open camera/file picker
- preview upload
- enter amount/category/notes
- upload
- show success + pending approval state

### Creator Screen
- protected behind real auth
- shows record queue
- approve/reject actions
- all status changes persisted in DB

---

## 17) Backend Validation Rules

Use a validation library such as `zod` for all incoming request bodies.

### Validate:
- email format
- password minimum length
- numeric non-negative cost fields
- valid work types
- allowed MIME types
- max file size
- approval state transitions

### Reject:
- malformed JSON
- empty required fields
- unauthorized creator actions
- unsupported upload types
- invalid money values

Cloudinary specifically recommends validating and sanitizing user-provided input before API calls. [7](https://cloudinary.com/documentation/cloudinary_references)

---

## 18) Real Backend Technology Choices

## Required Runtime
- Node.js runtime for routes that use backend SDKs such as Cloudinary
- server-side DB execution for all persistent operations

## Required Libraries
```json
{
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "@neondatabase/serverless": "^0.10.4",
    "cloudinary": "^2.5.1",
    "zod": "^3.23.8",
    "bcryptjs": "^2.4.3",
    "jose": "^5.9.6"
  }
}
```

This package direction reflects the documented Neon driver recommendation and the need for backend-secret handling with Cloudinary. [4](https://neon.com/docs/guides/nextjs)[6](https://cloudinary.com/documentation/image_upload_api_reference)[8](https://cloudinary.com/documentation/cloudinary_sdks)

---

## 19) Middleware Rules

`middleware.js` must:
- read session cookie
- verify session signature
- redirect unauthenticated users away from `/creator`
- reject non-creator role access to creator routes

Protected routes:
- `/creator`
- approval endpoints
- privileged list views if needed

---

## 20) Deployment Rules

### Local Development
- use `.env.local`
- never commit real credentials
- run through local development server

### Production Deployment
- configure env vars in Vercel project settings
- connect Neon database
- configure Cloudinary credentials
- deploy the app
- verify PWA manifest/service worker registration
- test upload, login, estimation, approval flow

The env-handling and server-side configuration model is exactly how the accessed Next.js and Neon guidance expect these apps to be wired. [2](https://nextjs.org/docs/pages/guides/environment-variables)[4](https://neon.com/docs/guides/nextjs)[5](https://vercel.com/marketplace/neon/neon)

---

## 21) Forbidden Implementation Patterns

The following must never appear in production code:

- hardcoded creator password in React state or JSX
- committed `.env` secrets
- exposing DB connection strings in frontend bundle
- exposing `CLOUDINARY_API_SECRET` in frontend code
- fake approval UI with no persisted backend action
- upload buttons that do not actually call backend routes
- using client-only role toggles
- invalid PWA icon paths in `manifest.json`

These prohibitions directly address the weaknesses in the current draft blueprint and are reinforced by the accessed Next.js, Neon, Cloudinary, and PWA references. [1](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216)[2](https://nextjs.org/docs/pages/guides/environment-variables)[4](https://neon.com/docs/guides/nextjs)[6](https://cloudinary.com/documentation/image_upload_api_reference)[11](https://www.iloveblogs.blog/post/progressive-web-apps-complete-guide-2026)

---

## 22) Final Build Standard

The final system must be considered “production-ready” only when all of the following are true:

- real auth is server-side
- secrets are not committed
- DB writes persist in Neon
- uploads persist in Cloudinary
- approval actions are role-protected
- manifest and icons are valid
- service worker is registered
- mobile layout is touch-optimized
- estimation logic matches the Riyadh model
- core flows succeed on real mobile browsers

That definition combines your existing product intent from [Document.docx](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216&EntityRepresentationId=92bb3b52-9299-4187-a139-6b74b836dbbd) with current implementation requirements from the platform documentation I checked. [1](https://onedrive.live.com/personal/4962195d7c906216/_layouts/15/doc.aspx?resid=f43e7829-032d-4624-b4db-1ec5d3849d8a&cid=4962195d7c906216)[2](https://nextjs.org/docs/pages/guides/environment-variables)[3](https://nextjs.org/docs/app/getting-started/route-handlers)[4](https://neon.com/docs/guides/nextjs)[6](https://cloudinary.com/documentation/image_upload_api_reference)[9](https://wirefuture.com/post/progressive-web-apps-pwa-best-practices-for-2026)

---

## Best next move

I can take this one step further **right now** and turn it into either:

1. a **complete copy-paste project scaffold** (all files written out), or  
2. a **single “master prompt/spec file”** you can hand to a coding agent to build the app exactly as described.

If you want the fastest path, I recommend I generate the **full file-by-file v3 codebase scaffold** next.