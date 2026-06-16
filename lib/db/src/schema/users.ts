import { pgTable, serial, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const securityProfiles = pgTable("security_profiles", {
  profileId: serial("profile_id").primaryKey(),
  identityEmail: varchar("identity_email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  displayName: varchar("display_name", { length: 255 }).notNull(),
  clearanceTier: varchar("clearance_tier", { length: 50 }).notNull().default("submitter"),
  registeredAt: timestamp("registered_at", { withTimezone: true }).defaultNow(),
});

export const insertUserSchema = createInsertSchema(securityProfiles).omit({
  profileId: true,
  registeredAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof securityProfiles.$inferSelect;
