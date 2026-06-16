import { pgTable, serial, varchar, numeric, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { securityProfiles } from "./users";

export const operationalEstimations = pgTable("operational_estimations", {
  estimationId: serial("estimation_id").primaryKey(),
  projectIdentifierSlug: varchar("project_identifier_slug", { length: 255 }).notNull(),
  executionScopeType: varchar("execution_scope_type", { length: 50 }).notNull(),
  metricSurfaceArea: numeric("metric_surface_area", { precision: 12, scale: 2 }).notNull(),
  // Legacy v1 input fields (kept for backward compat)
  rateTechnicianDay: numeric("rate_technician_day", { precision: 10, scale: 2 }).notNull().default("0"),
  rateLaborDay: numeric("rate_labor_day", { precision: 10, scale: 2 }).notNull().default("0"),
  logisticsTransportDay: numeric("logistics_transport_day", { precision: 10, scale: 2 }).notNull().default("0"),
  logisticsFoodDay: numeric("logistics_food_day", { precision: 10, scale: 2 }).notNull().default("0"),
  logisticsHousingDay: numeric("logistics_housing_day", { precision: 10, scale: 2 }).notNull().default("0"),
  capitalToolingMonth: numeric("capital_tooling_month", { precision: 10, scale: 2 }).notNull().default("0"),
  managementSupervisorDay: numeric("management_supervisor_day", { precision: 10, scale: 2 }).notNull().default("0"),
  administrationOfficeDay: numeric("administration_office_day", { precision: 10, scale: 2 }).notNull().default("0"),
  assetDepreciationDay: numeric("asset_depreciation_day", { precision: 10, scale: 2 }).notNull().default("0"),
  withholdingRetentionSqm: numeric("withholding_retention_sqm", { precision: 10, scale: 2 }).notNull().default("0"),
  regulatoryComplianceSqm: numeric("regulatory_compliance_sqm", { precision: 10, scale: 2 }).notNull().default("0"),
  procurementMaterialSqm: numeric("procurement_material_sqm", { precision: 10, scale: 2 }).notNull().default("0"),
  targetMarginPercentage: numeric("target_margin_percentage", { precision: 5, scale: 2 }).notNull().default("0"),
  calculatedDaysNeeded: integer("calculated_days_needed").notNull().default(0),
  calculatedTotalPeople: integer("calculated_total_people").notNull().default(0),
  calculatedAggregateOutflow: numeric("calculated_aggregate_outflow", { precision: 14, scale: 2 }).notNull().default("0"),
  recommendedMarketBid: numeric("recommended_market_bid", { precision: 14, scale: 2 }).notNull().default("0"),
  netYield: numeric("net_yield", { precision: 14, scale: 2 }).notNull().default("0"),
  // v2 advanced output fields
  estimateClass: varchar("estimate_class", { length: 50 }),
  projectType: varchar("project_type", { length: 50 }),
  executionCity: varchar("execution_city", { length: 50 }),
  clientType: varchar("client_type", { length: 50 }),
  contractType: varchar("contract_type", { length: 50 }),
  directCostTotal: numeric("direct_cost_total", { precision: 14, scale: 2 }),
  indirectCostTotal: numeric("indirect_cost_total", { precision: 14, scale: 2 }),
  expectedTotalCost: numeric("expected_total_cost", { precision: 14, scale: 2 }),
  aggressiveBidPrice: numeric("aggressive_bid_price", { precision: 14, scale: 2 }),
  targetBidPrice: numeric("target_bid_price", { precision: 14, scale: 2 }),
  protectedBidPrice: numeric("protected_bid_price", { precision: 14, scale: 2 }),
  costPerSqm: numeric("cost_per_sqm", { precision: 12, scale: 2 }),
  durationForecastDays: integer("duration_forecast_days"),
  crewSize: integer("crew_size"),
  laborHoursTotal: numeric("labor_hours_total", { precision: 14, scale: 2 }),
  estimateConfidenceScore: integer("estimate_confidence_score"),
  scheduleRiskScore: numeric("schedule_risk_score", { precision: 6, scale: 2 }),
  costRiskScore: numeric("cost_risk_score", { precision: 6, scale: 2 }),
  contingencyTotal: numeric("contingency_total", { precision: 14, scale: 2 }),
  escalationTotal: numeric("escalation_total", { precision: 14, scale: 2 }),
  inputsSnapshot: jsonb("inputs_snapshot"),
  outputsSnapshot: jsonb("outputs_snapshot"),
  // Approval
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
