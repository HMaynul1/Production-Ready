import { pgTable, serial, varchar, numeric, integer, bigint, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { securityProfiles } from "./users";
import { operationalEstimations } from "./estimations";

export const assetVouchers = pgTable("asset_vouchers", {
  voucherId: serial("voucher_id").primaryKey(),
  associatedEstimationId: integer("associated_estimation_id").references(() => operationalEstimations.estimationId),
  expenseClassification: varchar("expense_classification", { length: 100 }).notNull(),
  declaredMonetaryAmount: numeric("declared_monetary_amount", { precision: 12, scale: 2 }).notNull(),
  secureCloudinaryUrl: text("secure_cloudinary_url").notNull(),
  uploadMimeType: varchar("upload_mime_type", { length: 100 }),
  uploadSizeBytes: bigint("upload_size_bytes", { mode: "number" }),
  contextualNarrative: text("contextual_narrative"),
  verificationClearanceState: varchar("verification_clearance_state", { length: 50 }).notNull().default("Pending Approval"),
  recordedByUserId: integer("recorded_by_user_id").references(() => securityProfiles.profileId),
  approvedByUserId: integer("approved_by_user_id").references(() => securityProfiles.profileId),
  approvalTimestamp: timestamp("approval_timestamp", { withTimezone: true }),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).defaultNow(),
});

export const insertVoucherSchema = createInsertSchema(assetVouchers).omit({
  voucherId: true,
  recordedAt: true,
  approvalTimestamp: true,
  approvedByUserId: true,
  verificationClearanceState: true,
});

export type InsertVoucher = z.infer<typeof insertVoucherSchema>;
export type Voucher = typeof assetVouchers.$inferSelect;
