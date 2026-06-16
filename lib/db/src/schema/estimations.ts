import { pgTable, serial, varchar, numeric, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { securityProfiles } from "./users";

export const operationalEstimations = pgTable("operational_estimations", {
  estimationId: serial("estimation_id").primaryKey(),
  projectIdentifierSlug: varchar("project_identifier_slug", { length: 255 }).notNull(),
  executionScopeType: varchar("execution_scope_type", { length: 50 }).notNull(),
  metricSurfaceArea: numeric("metric_surface_area", { precision: 12, scale: 2 }).notNull(),
  rateTechnicianDay: numeric("rate_technician_day", { precision: 10, scale: 2 }).notNull(),
  rateLaborDay: numeric("rate_labor_day", { precision: 10, scale: 2 }).notNull(),
  logisticsTransportDay: numeric("logistics_transport_day", { precision: 10, scale: 2 }).notNull(),
  logisticsFoodDay: numeric("logistics_food_day", { precision: 10, scale: 2 }).notNull(),
  logisticsHousingDay: numeric("logistics_housing_day", { precision: 10, scale: 2 }).notNull(),
  capitalToolingMonth: numeric("capital_tooling_month", { precision: 10, scale: 2 }).notNull(),
  managementSupervisorDay: numeric("management_supervisor_day", { precision: 10, scale: 2 }).notNull(),
  administrationOfficeDay: numeric("administration_office_day", { precision: 10, scale: 2 }).notNull(),
  assetDepreciationDay: numeric("asset_depreciation_day", { precision: 10, scale: 2 }).notNull(),
  withholdingRetentionSqm: numeric("withholding_retention_sqm", { precision: 10, scale: 2 }).notNull(),
  regulatoryComplianceSqm: numeric("regulatory_compliance_sqm", { precision: 10, scale: 2 }).notNull(),
  procurementMaterialSqm: numeric("procurement_material_sqm", { precision: 10, scale: 2 }).notNull(),
  targetMarginPercentage: numeric("target_margin_percentage", { precision: 5, scale: 2 }).notNull(),
  calculatedDaysNeeded: integer("calculated_days_needed").notNull(),
  calculatedTotalPeople: integer("calculated_total_people").notNull(),
  calculatedAggregateOutflow: numeric("calculated_aggregate_outflow", { precision: 14, scale: 2 }).notNull(),
  recommendedMarketBid: numeric("recommended_market_bid", { precision: 14, scale: 2 }).notNull(),
  netYield: numeric("net_yield", { precision: 14, scale: 2 }).notNull(),
  ledgerApprovalState: varchar("ledger_approval_state", { length: 50 }).notNull().default("Pending Approval"),
  originUserId: integer("origin_user_id").references(() => securityProfiles.profileId),
  approvedByUserId: integer("approved_by_user_id").references(() => securityProfiles.profileId),
  approvalTimestamp: timestamp("approval_timestamp", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const insertEstimationSchema = createInsertSchema(operationalEstimations).omit({
  estimationId: true,
  createdAt: true,
  updatedAt: true,
  approvalTimestamp: true,
  approvedByUserId: true,
  ledgerApprovalState: true,
});

export type InsertEstimation = z.infer<typeof insertEstimationSchema>;
export type Estimation = typeof operationalEstimations.$inferSelect;
