import { pgTable, serial, integer, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { securityProfiles } from "./users";

export const auditLog = pgTable("audit_log", {
  auditId: serial("audit_id").primaryKey(),
  actorUserId: integer("actor_user_id").references(() => securityProfiles.profileId),
  eventType: varchar("event_type", { length: 100 }).notNull(),
  entityType: varchar("entity_type", { length: 100 }).notNull(),
  entityId: varchar("entity_id", { length: 100 }).notNull(),
  metadataJson: jsonb("metadata_json"),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).defaultNow(),
});

export type AuditEntry = typeof auditLog.$inferSelect;
