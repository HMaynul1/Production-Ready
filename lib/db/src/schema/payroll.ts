import { pgTable, serial, varchar, numeric, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { operationalEstimations } from "./estimations";

export const payrollLedger = pgTable("payroll_ledger", {
  entryId: serial("entry_id").primaryKey(),
  workerName: varchar("worker_name", { length: 255 }).notNull(),
  roleDesignation: varchar("role_designation", { length: 100 }).notNull(),
  dailyRateApplied: numeric("daily_rate_applied", { precision: 10, scale: 2 }).notNull(),
  daysTracked: numeric("days_tracked", { precision: 6, scale: 1 }).notNull(),
  totalGrossPayout: numeric("total_gross_payout", { precision: 12, scale: 2 }).notNull(),
  approvalSignature: varchar("approval_signature", { length: 50 }).notNull().default("Pending Approval"),
  linkedEstimationId: integer("linked_estimation_id").references(() => operationalEstimations.estimationId),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const insertPayrollSchema = createInsertSchema(payrollLedger).omit({
  entryId: true,
  createdAt: true,
  approvalSignature: true,
});

export type InsertPayroll = z.infer<typeof insertPayrollSchema>;
export type PayrollEntry = typeof payrollLedger.$inferSelect;
