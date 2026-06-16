import { db } from "@workspace/db";
import { auditLog } from "@workspace/db";

interface AuditParams {
  actorId?: number | null;
  eventType: string;
  entityType: string;
  entityId: string | number;
  metadata?: Record<string, unknown>;
}

export async function audit({ actorId, eventType, entityType, entityId, metadata }: AuditParams): Promise<void> {
  try {
    await db.insert(auditLog).values({
      actorUserId: actorId ?? null,
      eventType,
      entityType,
      entityId: String(entityId),
      metadataJson: metadata ?? null,
    });
  } catch (err) {
    console.error("[audit] write failed:", err instanceof Error ? err.message : err);
  }
}
