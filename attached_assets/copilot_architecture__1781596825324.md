**Generating secure scaffold**  
Here's a secure v3 starter scaffold, replacing hardcoded secrets with server-only environment variables and using `@neondatabase/serverless`. This approach keeps non-`NEXT_PUBLIC` variables server-only. Vercel/Next.js docs recommend storing environment variables in project settings and not committing `.env` files. Neon docs suggest using `@neondatabase/serverless` for Next App Router/serverless, and Cloudinary recommends sanitizing and validating input.

**Folder structure**  
```
/project-root
  /lib
    db.js
    auth.js
  /pages
    api
      /auth
        login.js
        logout.js
      /estimate
        route.js
      /voucher
        upload.js
  /public
  /styles
  .env.example
  package.json
  deploy_termux.sh
```

**.env.example**  
```env
DATABASE_URL=your_database_url
CLOUDINARY_URL=your_cloudinary_url
JWT_SECRET=your_jwt_secret
```

**deploy_termux.sh**  
```bash
#!/bin/bash
# Secure deploy script for Termux
vercel link
vercel --prod
```

**package.json**  
```json
{
  "name": "secure-v3-scaffold",
  "version": "1.0.0",
  "dependencies": {
    "@neondatabase/serverless": "^1.0.0",
    "bcryptjs": "^2.4.3",
    "jose": "^4.0.0",
    "zod": "^3.11.6"
  }
}
```

**lib/db.js**  
```javascript
import { Client } from '@neondatabase/serverless';

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

export default client;
```

**lib/auth.js**  
```javascript
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { jwtVerify, SignJWT } from 'jose';

export async function loginUser(email, password) {
  const user = await getUserByEmail(email); // Assume this function exists
  if (!user || !bcrypt.compareSync(password, user.password)) {
    throw new Error('Invalid credentials');
  }

  const token = await new SignJWT({ email: user.email })
    .setProtectedHeader({ alg: 'HS256' })
    .sign(new TextEncoder().encode(process.env.JWT_SECRET));

  const response = NextResponse.json({ message: 'Login successful' });
  response.cookies.set('auth_token', token, { httpOnly: true, secure: true });
  return response;
}
```

**SQL Schema Migration**  
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL
);

CREATE TABLE vouchers (
  id SERIAL PRIMARY KEY,
  code VARCHAR(255) UNIQUE NOT NULL,
  user_id INT REFERENCES users(id)
);
```

**api/estimate/route.js**  
```javascript
import { z } from 'zod';

const estimateSchema = z.object({
  amount: z.number().min(1),
  currency: z.string().length(3),
});

export async function POST(req) {
  const body = await req.json();
  const parsed = estimateSchema.safeParse(body);
  if (!parsed.success) {
    return new Response('Invalid input', { status: 400 });
  }
  // Process estimate
  return new Response('Estimate processed');
}
```

**api/auth/login/route.js**  
```javascript
import { loginUser } from '../../../lib/auth';

export async function POST(req) {
  const { email, password } = await req.json();
  try {
    return await loginUser(email, password);
  } catch (error) {
    return new Response('Login failed', { status: 401 });
  }
}
```

**api/auth/logout/route.js**  
```javascript
export async function POST(req) {
  const response = new Response('Logged out');
  response.cookies.delete('auth_token');
  return response;
}
```

**api/voucher/upload/route.js**  
```javascript
import { cloudinary } from 'cloudinary';

export async function POST(req) {
  const formData = await req.formData();
  const file = formData.get('file');
  if (!file || !file.type.startsWith('image/')) {
    return new Response('Invalid file type', { status: 400 });
  }

  const uploadResult = await cloudinary.v2.uploader.upload_stream(
    { resource_type: 'auto' },
    (error, result) => {
      if (error) {
        return new Response('Upload failed', { status: 500 });
      }
      return new Response('File uploaded successfully');
    }
  );
  file.stream().pipe(uploadResult);
}
```

**middleware.js**  
```javascript
export function middleware(req) {
  if (req.url.startsWith('/creator') && !req.cookies.get('auth_token')) {
    return new Response('Unauthorized', { status: 401 });
  }
  return NextResponse.next();
}
```

**src/app/page.js**  
```javascript
export default function Home() {
  return (
    <div>
      <h1>Welcome to the Secure App</h1>
    </div>
  );
}
```

**manifest.json**  
```json
{
  "name": "Secure App",
  "short_name": "SecureApp",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#000000"
}
```

**Instructions**  
1. Add your environment variables in the Vercel dashboard under Project Settings > Environment Variables.
2. Run `vercel link` and `vercel --prod` to deploy your app.
3. Rotate any exposed secrets immediately.

This scaffold provides a secure foundation for your app, including JWT authentication, secure file uploads, and database integration.
Great — I’ve turned your concept into a **safer v3 starter scaffold** you can paste into a fresh project immediately.

This version does **three important things differently** from the blueprint you shared:

1. It keeps secrets out of the repository because Next.js recommends using environment variables from `.env*` files and warns that you almost never want to commit those files; Vercel also supports storing environment variables in the project settings instead of hardcoding them in scripts. [1](https://nextjs.org/docs/pages/guides/environment-variables)[2](https://nextjs.org/docs/14/app/building-your-application/configuring/environment-variables)[3](https://value1.shop/tutorials/nextjs-env-vars-vercel/)  
2. It uses **`@neondatabase/serverless`** instead of `pg`, which Neon’s Next.js guidance recommends for App Router and serverless/edge-friendly usage on Vercel. [4](https://neon.com/docs/guides/nextjs)[5](https://vercel.com/marketplace/neon/neon)[6](https://raymartin.es/en/blog/neon-postgres-nextjs)  
3. It keeps Cloudinary secrets on the server and validates upload input before upload, matching Cloudinary guidance to validate and sanitize user-provided input. [7](https://cloudinary.com/documentation/cloudinary_references)[8](https://web-capstone-docs.neuefische.de/additional-libraries/cloudinary)

---

# Quantum Cube v3 (secure starter)

## 1) Recommended folder structure

```text
quantum-cube/
├─ .gitignore
├─ .env.example
├─ deploy_termux.sh
├─ package.json
├─ jsconfig.json
├─ vercel.json
├─ public/
│  ├─ manifest.json
│  └─ icons/
│     ├─ icon-192.png
│     └─ icon-512.png
└─ src/
   ├─ middleware.js
   ├─ app/
   │  ├─ layout.js
   │  ├─ page.js
   │  ├─ creator/
   │  │  └─ page.js
   │  └─ api/
   │     ├─ auth/
   │     │  ├─ login/route.js
   │     │  └─ logout/route.js
   │     ├─ estimate/route.js
   │     └─ voucher/upload/route.js
   └─ lib/
      ├─ db.js
      ├─ auth.js
      ├─ cloudinary.js
      └─ constants.js
```

---

## 2) `.gitignore`

```gitignore
node_modules
.next
.vercel
.env
.env.local
.env.development.local
.env.production.local
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
```

---

## 3) `.env.example`

```env
# App identity
APP_NAME="Quantum Cube"
POWERED_BY="EAY Quantum Technology"

# Auth
SESSION_SECRET="replace-with-a-long-random-secret"
CREATOR_EMAIL="creator@example.com"

# Neon
DATABASE_URL="postgresql://USER:PASSWORD@HOST/neondb?sslmode=require"

# Cloudinary
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# Optional AI provider
GEMINI_API_KEY=""
```

---

## 4) `package.json`

```json
{
  "name": "quantum-cube",
  "version": "3.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "@neondatabase/serverless": "^0.10.4",
    "bcryptjs": "^2.4.3",
    "cloudinary": "^2.5.1",
    "jose": "^5.9.6",
    "next": "^14.2.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "zod": "^3.23.8"
  }
}
```

---

## 5) `vercel.json`

```json
{
  "version": 2,
  "framework": "nextjs"
}
```

---

## 6) `jsconfig.json`

```json
{
  "compilerOptions": {
    "baseUrl": "src"
  }
}
```

---

## 7) `public/manifest.json`

Your previous manifest used a Markdown-formatted image string; a PWA manifest should use a normal path or direct URL string, and stable `/public` icons are the safer production pattern. [9](https://wirefuture.com/post/progressive-web-apps-pwa-best-practices-for-2026)[2](https://nextjs.org/docs/14/app/building-your-application/configuring/environment-variables)

```json
{
  "name": "Quantum Cube",
  "short_name": "QuantumCube",
  "description": "Riyadh construction estimator and voucher workflow",
  "start_url": "/",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#020205",
  "theme_color": "#070d19",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

---

## 8) `src/lib/constants.js`

```javascript
export const PRODUCTIVITY = {
  tiles: 12,
  paint: 25,
  gypsum: 15
};

export const WORK_TYPES = ["tiles", "paint", "gypsum"];
export const ROLES = ["creator", "submitter"];
```

---

## 9) `src/lib/db.js`

```javascript
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing");
}

export const sql = neon(process.env.DATABASE_URL);
```

---

## 10) `src/lib/auth.js`

This is a **suggested implementation** that uses a signed JWT stored in an **httpOnly cookie**, which aligns with guidance to keep session tokens out of browser-readable storage. [10](https://www.authgear.com/post/nextjs-security-best-practices/)

```javascript
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";

const secret = new TextEncoder().encode(process.env.SESSION_SECRET);

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET is missing");
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export async function signSession(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifySession(token) {
  const { payload } = await jwtVerify(token, secret);
  return payload;
}
```

---

## 11) `src/lib/cloudinary.js`

```javascript
import { v2 as cloudinary } from "cloudinary";

if (
  !process.env.CLOUDINARY_CLOUD_NAME ||
  !process.env.CLOUDINARY_API_KEY ||
  !process.env.CLOUDINARY_API_SECRET
) {
  throw new Error("Cloudinary environment variables are missing");
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

export default cloudinary;
```

---

## 12) SQL schema (safe baseline)

This merges the stronger estimation/voucher design from your drafts and keeps a payroll ledger.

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
  execution_scope_type VARCHAR(50) NOT NULL CHECK (execution_scope_type IN ('tiles', 'paint', 'gypsum')),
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

CREATE INDEX IF NOT EXISTS idx_estimation_user ON operational_estimations(origin_user_id);
CREATE INDEX IF NOT EXISTS idx_voucher_link ON asset_vouchers(associated_estimation_id);
```

---

## 13) `src/app/api/estimate/route.js`

```javascript
import { NextResponse } from "next/server";
import { z } from "zod";
import { PRODUCTIVITY, WORK_TYPES } from "lib/constants";

const EstimateSchema = z.object({
  area: z.coerce.number().positive(),
  workType: z.enum(WORK_TYPES),
  techSalary: z.coerce.number().nonnegative(),
  laborSalary: z.coerce.number().nonnegative(),
  transport: z.coerce.number().nonnegative(),
  food: z.coerce.number().nonnegative(),
  accommodation: z.coerce.number().nonnegative(),
  tools: z.coerce.number().nonnegative(),
  supervisor: z.coerce.number().nonnegative(),
  office: z.coerce.number().nonnegative(),
  depreciation: z.coerce.number().nonnegative(),
  retention: z.coerce.number().nonnegative(),
  gov: z.coerce.number().nonnegative(),
  materialCost: z.coerce.number().nonnegative(),
  margin: z.coerce.number().nonnegative()
});

export async function POST(request) {
  try {
    const raw = await request.json();
    const data = EstimateSchema.parse(raw);

    const productivityFactor = PRODUCTIVITY[data.workType];
    const totalPeople = Math.max(2, Math.ceil(data.area / 35) + 2);
    const daysNeeded = Math.ceil(data.area / productivityFactor);

    const laborCosts =
      (data.techSalary + data.laborSalary) * totalPeople * daysNeeded;

    const logisticsCosts =
      (data.transport + data.food + data.accommodation) *
      totalPeople *
      daysNeeded;

    const indirectCosts =
      (data.supervisor + data.office + data.depreciation) *
      totalPeople *
      daysNeeded;

    const toolsCosts = (data.tools / 30) * daysNeeded;
    const materialsCost = data.area * data.materialCost;
    const complianceCosts = (data.retention + data.gov) * data.area;

    const totalOutflow =
      laborCosts +
      logisticsCosts +
      indirectCosts +
      toolsCosts +
      materialsCost +
      complianceCosts;

    const recommendedBid = totalOutflow * (1 + data.margin / 100);
    const netYield = recommendedBid - totalOutflow;

    return NextResponse.json({
      success: true,
      analytics: {
        daysNeeded,
        totalPeople,
        breakdown: {
          laborCosts: laborCosts.toFixed(2),
          logisticsCosts: logisticsCosts.toFixed(2),
          indirectCosts: indirectCosts.toFixed(2),
          toolsCosts: toolsCosts.toFixed(2),
          materialsCost: materialsCost.toFixed(2),
          complianceCosts: complianceCosts.toFixed(2)
        },
        totalOutflow: totalOutflow.toFixed(2),
        recommendedBid: recommendedBid.toFixed(2),
        netYield: netYield.toFixed(2)
      }
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error?.issues ?? error.message ?? "Invalid request"
      },
      { status: 400 }
    );
  }
}
```

---

## 14) `src/app/api/auth/login/route.js`

```javascript
import { NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "lib/db";
import { comparePassword, signSession } from "lib/auth";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = LoginSchema.parse(body);

    const rows = await sql`
      SELECT profile_id, identity_email, display_name, clearance_tier, password_hash
      FROM security_profiles
      WHERE identity_email = ${email}
      LIMIT 1
    `;

    const user = rows[0];
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const ok = await comparePassword(password, user.password_hash);
    if (!ok) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const token = await signSession({
      sub: String(user.profile_id),
      email: user.identity_email,
      name: user.display_name,
      role: user.clearance_tier
    });

    const res = NextResponse.json({
      success: true,
      user: {
        id: user.profile_id,
        email: user.identity_email,
        name: user.display_name,
        role: user.clearance_tier
      }
    });

    res.cookies.set("qc_session", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });

    return res;
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error?.issues ?? error.message ?? "Login failed" },
      { status: 400 }
    );
  }
}
```

---

## 15) `src/app/api/auth/logout/route.js`

```javascript
import { NextResponse } from "next/server";

export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.set("qc_session", "", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0
  });
  return res;
}
```

---

## 16) `src/app/api/voucher/upload/route.js`

This route is set to **Node.js runtime** so server-only libraries can run safely, and it validates file type and size before upload, which is the right direction for a secure Cloudinary-backed upload flow. [7](https://cloudinary.com/documentation/cloudinary_references)[8](https://web-capstone-docs.neuefische.de/additional-libraries/cloudinary)

```javascript
import { NextResponse } from "next/server";
import cloudinary from "lib/cloudinary";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const expenseClassification = formData.get("expenseClassification")?.toString() || "";
    const declaredAmount = formData.get("declaredAmount")?.toString() || "0";
    const notes = formData.get("notes")?.toString() || "";

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, error: "File is required" },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: "Unsupported file type" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: "File exceeds size limit" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploaded = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "quantum-cube/vouchers",
          resource_type: "image"
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.end(buffer);
    });

    return NextResponse.json({
      success: true,
      voucher: {
        expenseClassification,
        declaredAmount,
        notes,
        secureUrl: uploaded.secure_url,
        mimeType: file.type,
        sizeBytes: file.size
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || "Upload failed" },
      { status: 500 }
    );
  }
}
```

---

## 17) `src/middleware.js`

```javascript
import { NextResponse } from "next/server";
import { verifySession } from "lib/auth";

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/creator")) {
    return NextResponse.next();
  }

  const token = request.cookies.get("qc_session")?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  try {
    const session = await verifySession(token);
    if (session.role !== "creator") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/", request.url));
  }
}

export const config = {
  matcher: ["/creator/:path*"]
};
```

---

## 18) `src/app/layout.js`

```javascript
export const metadata = {
  title: "Quantum Cube",
  description: "Construction estimator and voucher workflow"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          background: "#020205",
          color: "#f1f5f9",
          fontFamily: "Inter, Arial, sans-serif"
        }}
      >
        {children}
      </body>
    </html>
  );
}
```

---

## 19) `src/app/page.js` (safe minimal UI)

```javascript
"use client";

import { useState } from "react";

const initialInputs = {
  area: 300,
  workType: "tiles",
  techSalary: 190,
  laborSalary: 120,
  transport: 20,
  food: 20,
  accommodation: 30,
  tools: 500,
  supervisor: 70,
  office: 40,
  depreciation: 15,
  retention: 10,
  gov: 15,
  materialCost: 50,
  margin: 20
};

export default function HomePage() {
  const [inputs, setInputs] = useState(initialInputs);
  const [outputs, setOutputs] = useState(null);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [authState, setAuthState] = useState("");

  async function runEstimate() {
    const res = await fetch("/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inputs)
    });
    const data = await res.json();
    setOutputs(data.success ? data.analytics : null);
  }

  async function loginCreator(e) {
    e.preventDefault();
    setAuthState("Signing in...");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(login)
    });
    const data = await res.json();
    setAuthState(data.success ? "Signed in successfully." : data.error || "Login failed");
  }

  return (
    <main style={{ maxWidth: 440, margin: "0 auto", padding: 16 }}>
      <h1 style={{ marginTop: 0, fontSize: 24 }}>QUANTUM CUBE</h1>
      <p style={{ color: "#a5b4fc" }}>Secure v3 starter</p>

      <section style={{ padding: 12, border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12 }}>
        <h2 style={{ fontSize: 14 }}>Estimator</h2>

        <label>Work Type</label>
        <select
          value={inputs.workType}
          onChange={(e) => setInputs({ ...inputs, workType: e.target.value })}
          style={{ width: "100%", marginBottom: 8 }}
        >
          <option value="tiles">Tiles</option>
          <option value="paint">Paint</option>
          <option value="gypsum">Gypsum</option>
        </select>

        {[
          ["area", "Area (m²)"],
          ["materialCost", "Material / m²"],
          ["techSalary", "Technician / day"],
          ["laborSalary", "Labor / day"],
          ["transport", "Transport / day"],
          ["food", "Food / day"],
          ["accommodation", "Accommodation / day"],
          ["tools", "Tools / month"],
          ["supervisor", "Supervisor / day"],
          ["office", "Office / day"],
          ["depreciation", "Depreciation / day"],
          ["retention", "Retention / m²"],
          ["gov", "Gov / m²"],
          ["margin", "Margin %"]
        ].map(([key, label]) => (
          <div key={key} style={{ marginBottom: 8 }}>
            <label>{label}</label>
            <input
              type="number"
              value={inputs[key]}
              onChange={(e) => setInputs({ ...inputs, [key]: e.target.value })}
              style={{ width: "100%" }}
            />
          </div>
        ))}

        <button onClick={runEstimate}>Run Estimate</button>

        {outputs && (
          <pre
            style={{
              marginTop: 12,
              background: "#0b1020",
              padding: 12,
              borderRadius: 8,
              overflowX: "auto"
            }}
          >
{JSON.stringify(outputs, null, 2)}
          </pre>
        )}
      </section>

      <section style={{ marginTop: 16, padding: 12, border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12 }}>
        <h2 style={{ fontSize: 14 }}>Creator Sign-in</h2>
        <form onSubmit={loginCreator}>
          <div style={{ marginBottom: 8 }}>
            <label>Email</label>
            <input
              type="email"
              value={login.email}
              onChange={(e) => setLogin({ ...login, email: e.target.value })}
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <label>Password</label>
            <input
              type="password"
              value={login.password}
              onChange={(e) => setLogin({ ...login, password: e.target.value })}
              style={{ width: "100%" }}
            />
          </div>

          <button type="submit">Sign in</button>
        </form>
        <p>{authState}</p>
      </section>
    </main>
  );
}
```

---

## 20) `src/app/creator/page.js`

```javascript
export default function CreatorPage() {
  return (
    <main style={{ maxWidth: 440, margin: "0 auto", padding: 16 }}>
      <h1>Creator Dashboard</h1>
      <p>Protected route. Only creator sessions should reach this page.</p>
    </main>
  );
}
```

---

## 21) Safe `deploy_termux.sh`

This intentionally avoids embedding secrets. Next.js and Vercel both document env-variable-based configuration rather than committing live credentials into the repo. [1](https://nextjs.org/docs/pages/guides/environment-variables)[2](https://nextjs.org/docs/14/app/building-your-application/configuring/environment-variables)[3](https://value1.shop/tutorials/nextjs-env-vars-vercel/)

```bash
#!/usr/bin/env bash
set -e

echo "=============================================="
echo "Quantum Cube v3 secure bootstrap for Termux"
echo "=============================================="

pkg update -y && pkg upgrade -y
pkg install nodejs-lts git openssh -y

if ! command -v vercel >/dev/null 2>&1; then
  npm install -g vercel@latest
fi

APP_DIR="quantum-cube"

if [ ! -d "$APP_DIR" ]; then
  mkdir -p "$APP_DIR"
fi

cd "$APP_DIR"

if [ ! -f package.json ]; then
  echo "Please paste the project files first, then re-run this script."
  exit 1
fi

npm install

git init || true
git branch -M main || true

echo "=============================================="
echo "Next steps:"
echo "1) Add real secrets in Vercel Project Settings → Environment Variables"
echo "2) Optionally pull them locally with: vercel env pull .env.local"
echo "3) Deploy with: vercel --prod"
echo "=============================================="
```

---

# 22) What to do right after pasting this scaffold

### A. Rotate any secrets that were exposed in your earlier blueprint
Because your earlier pasted scripts contained real-looking credentials, the safe move is to replace them before any deployment. The reason for this is consistent with Next.js / Vercel env guidance: repo-committed secrets are exactly what you want to avoid. [1](https://nextjs.org/docs/pages/guides/environment-variables)[2](https://nextjs.org/docs/14/app/building-your-application/configuring/environment-variables)[3](https://value1.shop/tutorials/nextjs-env-vars-vercel/)

### B. Add environment variables in Vercel
Use:
- `DATABASE_URL`
- `SESSION_SECRET`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Vercel supports project-level environment variable configuration, and Neon’s Vercel integration docs also describe pulling env vars locally for development. [3](https://value1.shop/tutorials/nextjs-env-vars-vercel/)[5](https://vercel.com/marketplace/neon/neon)

### C. Create your first creator user
Insert a row into `security_profiles` with a **hashed** password, not plaintext. The scaffold expects `password_hash`.

---

# 23) Best practical upgrade after this

If you want the **next best improvement**, I recommend adding:
- a real voucher persistence insert into `asset_vouchers`
- a server action or admin route for approving vouchers
- a proper service worker for offline queueing
- a polished cyberpunk UI layer on top of this secure base

If you want, I can now do the next step **immediately** and give you either:

1. a **full polished cyberpunk `page.js` UI** for this secure v3 scaffold, or  
2. the **SQL seed + signup script** to create your initial creator account securely.