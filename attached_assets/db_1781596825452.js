// ============================================================
// Quantum Cube v3 — Neon Database Client
// Uses @neondatabase/serverless for App Router / serverless queries.
// DATABASE_URL is server-only and never exposed to the browser.
// ============================================================

import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is missing. Add it to your .env.local or Vercel environment variables."
  );
}

export const sql = neon(process.env.DATABASE_URL);

/**
 * Utility: write a row to audit_log without throwing on failure.
 */
export async function audit({ actorId, eventType, entityType, entityId, metadata }) {
  try {
    await sql`
      INSERT INTO audit_log (actor_user_id, event_type, entity_type, entity_id, metadata_json)
      VALUES (${actorId ?? null}, ${eventType}, ${entityType}, ${String(entityId)}, ${metadata ? JSON.stringify(metadata) : null})
    `;
  } catch (_err) {
    // Audit failures must never block the primary action
    console.error("[audit] write failed:", _err?.message);
  }
}
