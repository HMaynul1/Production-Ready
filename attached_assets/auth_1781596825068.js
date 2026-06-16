// ============================================================
// Quantum Cube v3 — Authentication & Session Utilities
// All logic is server-side only.
// ============================================================

import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "./constants.js";

if (!process.env.SESSION_SECRET) {
  throw new Error(
    "SESSION_SECRET is missing. Generate one with: openssl rand -hex 64"
  );
}

const secret = new TextEncoder().encode(process.env.SESSION_SECRET);

// ------------------------------------------------------------------
// Password utilities
// ------------------------------------------------------------------

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// ------------------------------------------------------------------
// JWT session
// ------------------------------------------------------------------

/**
 * Sign a session JWT containing user identity claims.
 */
export async function signSession(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

/**
 * Verify and decode a session JWT. Throws on invalid/expired token.
 */
export async function verifySession(token) {
  const { payload } = await jwtVerify(token, secret);
  return payload;
}

// ------------------------------------------------------------------
// Cookie helpers
// ------------------------------------------------------------------

/**
 * Build the Set-Cookie string for the session cookie.
 */
export function sessionCookieOptions(token) {
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}

/**
 * Build cookie-clear options (maxAge: 0).
 */
export function clearCookieOptions() {
  return {
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  };
}
