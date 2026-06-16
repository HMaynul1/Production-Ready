// ============================================================
// Quantum Cube v3 — Next.js Middleware
// Protects /creator routes and creator-only API endpoints.
// ============================================================

import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { SESSION_COOKIE } from "./lib/constants.js";

const secret = () => {
  if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is not set");
  }
  return new TextEncoder().encode(process.env.SESSION_SECRET);
};

const CREATOR_ROUTES = [
  "/creator",
  "/api/estimations/approve",
  "/api/vouchers/approve",
];

function requiresCreator(pathname) {
  return CREATOR_ROUTES.some((r) => pathname.startsWith(r));
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (!requiresCreator(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL("/?auth=required", request.url));
  }

  try {
    const { payload } = await jwtVerify(token, secret());

    if (payload.role !== "creator") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { success: false, error: "Creator clearance required." },
          { status: 403 }
        );
      }
      return NextResponse.redirect(new URL("/?auth=denied", request.url));
    }

    // Forward identity to route handlers via request headers
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-user-id",    String(payload.sub));
    requestHeaders.set("x-user-email", String(payload.email));
    requestHeaders.set("x-user-role",  String(payload.role));

    return NextResponse.next({ request: { headers: requestHeaders } });
  } catch {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired session." },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL("/?auth=expired", request.url));
  }
}

export const config = {
  matcher: ["/creator/:path*", "/api/estimations/approve", "/api/vouchers/approve"],
};
