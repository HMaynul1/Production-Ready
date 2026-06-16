import { Router } from "express";
import { db, operationalEstimations, securityProfiles } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { z } from "zod/v4";
import { requireAuth, requireCreator } from "../lib/auth.js";
import { audit } from "../lib/audit.js";
import type { Request, Response } from "express";
import type { SessionPayload } from "../lib/auth.js";

const router = Router();

type AuthReq = Request & { user?: SessionPayload };

function formatEstimation(e: typeof operationalEstimations.$inferSelect & { approverName?: string | null }) {
  return {
    id: e.estimationId,
    projectTitle: e.projectIdentifierSlug,
    workType: e.executionScopeType,
    area: parseFloat(String(e.metricSurfaceArea)),
    totalOutflow: parseFloat(String(e.calculatedAggregateOutflow)),
    recommendedBid: parseFloat(String(e.recommendedMarketBid)),
    netYield: parseFloat(String(e.netYield)),
    approvalState: e.ledgerApprovalState,
    createdAt: e.createdAt?.toISOString() ?? new Date().toISOString(),
    approvedAt: e.approvalTimestamp?.toISOString() ?? null,
    approvedByName: e.approverName ?? null,
    // v2 fields
    estimateClass: e.estimateClass ?? null,
    projectType: e.projectType ?? null,
    executionCity: e.executionCity ?? null,
    clientType: e.clientType ?? null,
    contractType: e.contractType ?? null,
    directCostTotal: e.directCostTotal ? parseFloat(String(e.directCostTotal)) : null,
    indirectCostTotal: e.indirectCostTotal ? parseFloat(String(e.indirectCostTotal)) : null,
    expectedTotalCost: e.expectedTotalCost ? parseFloat(String(e.expectedTotalCost)) : null,
    aggressiveBidPrice: e.aggressiveBidPrice ? parseFloat(String(e.aggressiveBidPrice)) : null,
    targetBidPrice: e.targetBidPrice ? parseFloat(String(e.targetBidPrice)) : null,
    protectedBidPrice: e.protectedBidPrice ? parseFloat(String(e.protectedBidPrice)) : null,
    costPerSqm: e.costPerSqm ? parseFloat(String(e.costPerSqm)) : null,
    durationForecastDays: e.durationForecastDays ?? null,
    crewSize: e.crewSize ?? null,
    laborHoursTotal: e.laborHoursTotal ? parseFloat(String(e.laborHoursTotal)) : null,
    estimateConfidenceScore: e.estimateConfidenceScore ?? null,
    scheduleRiskScore: e.scheduleRiskScore ? parseFloat(String(e.scheduleRiskScore)) : null,
    costRiskScore: e.costRiskScore ? parseFloat(String(e.costRiskScore)) : null,
    contingencyTotal: e.contingencyTotal ? parseFloat(String(e.contingencyTotal)) : null,
    escalationTotal: e.escalationTotal ? parseFloat(String(e.escalationTotal)) : null,
    outputsSnapshot: e.outputsSnapshot ?? null,
  };
}

router.get("/estimations", requireAuth, async (req: Request, res: Response) => {
  try {
    const rows = await db
      .select({
        estimation: operationalEstimations,
        approverName: securityProfiles.displayName,
      })
      .from(operationalEstimations)
      .leftJoin(securityProfiles, eq(operationalEstimations.approvedByUserId, securityProfiles.profileId))
      .orderBy(desc(operationalEstimations.createdAt));
    res.json(rows.map(r => formatEstimation({ ...r.estimation, approverName: r.approverName })));
  } catch (err) {
    req.log.error({ err }, "listEstimations error");
    res.status(500).json({ error: "Internal server error." });
  }
});

const createSchemaV2 = z.object({
  projectTitle: z.string().min(1),
  // Core identifiers (v2)
  estimateClass: z.string().optional(),
  projectType: z.string().optional(),
  executionCity: z.string().optional(),
  clientType: z.string().optional(),
  contractType: z.string().optional(),
  workType: z.string(),
  area: z.number().positive(),
  // v2 computed outputs
  directCostTotal: z.number().optional(),
  indirectCostTotal: z.number().optional(),
  expectedTotalCost: z.number().optional(),
  aggressiveBidPrice: z.number().optional(),
  targetBidPrice: z.number().optional(),
  protectedBidPrice: z.number().optional(),
  costPerSqm: z.number().optional(),
  durationForecastDays: z.number().int().optional(),
  crewSize: z.number().int().optional(),
  laborHoursTotal: z.number().optional(),
  estimateConfidenceScore: z.number().int().optional(),
  scheduleRiskScore: z.number().optional(),
  costRiskScore: z.number().optional(),
  contingencyTotal: z.number().optional(),
  escalationTotal: z.number().optional(),
  // Full snapshots stored as JSON
  inputsSnapshot: z.record(z.string(), z.unknown()).optional(),
  outputsSnapshot: z.record(z.string(), z.unknown()).optional(),
  // Legacy compat (may be 0 for v2 runs)
  daysNeeded: z.number().int().optional(),
  totalPeople: z.number().int().optional(),
  totalOutflow: z.number().optional(),
  recommendedBid: z.number().optional(),
  netYield: z.number().optional(),
});

router.post("/estimations", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthReq).user!;
  const parsed = createSchemaV2.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input.", details: parsed.error.issues });
    return;
  }
  const d = parsed.data;
  try {
    const [row] = await db.insert(operationalEstimations).values({
      projectIdentifierSlug: d.projectTitle,
      executionScopeType: d.workType,
      metricSurfaceArea: String(d.area),
      rateTechnicianDay: "0",
      rateLaborDay: "0",
      logisticsTransportDay: "0",
      logisticsFoodDay: "0",
      logisticsHousingDay: "0",
      capitalToolingMonth: "0",
      managementSupervisorDay: "0",
      administrationOfficeDay: "0",
      assetDepreciationDay: "0",
      withholdingRetentionSqm: "0",
      regulatoryComplianceSqm: "0",
      procurementMaterialSqm: "0",
      targetMarginPercentage: "0",
      calculatedDaysNeeded: d.daysNeeded ?? d.durationForecastDays ?? 0,
      calculatedTotalPeople: d.totalPeople ?? d.crewSize ?? 0,
      calculatedAggregateOutflow: String(d.totalOutflow ?? d.expectedTotalCost ?? 0),
      recommendedMarketBid: String(d.recommendedBid ?? d.targetBidPrice ?? 0),
      netYield: String(d.netYield ?? 0),
      // v2 columns
      estimateClass: d.estimateClass,
      projectType: d.projectType,
      executionCity: d.executionCity,
      clientType: d.clientType,
      contractType: d.contractType,
      directCostTotal: d.directCostTotal !== undefined ? String(d.directCostTotal) : undefined,
      indirectCostTotal: d.indirectCostTotal !== undefined ? String(d.indirectCostTotal) : undefined,
      expectedTotalCost: d.expectedTotalCost !== undefined ? String(d.expectedTotalCost) : undefined,
      aggressiveBidPrice: d.aggressiveBidPrice !== undefined ? String(d.aggressiveBidPrice) : undefined,
      targetBidPrice: d.targetBidPrice !== undefined ? String(d.targetBidPrice) : undefined,
      protectedBidPrice: d.protectedBidPrice !== undefined ? String(d.protectedBidPrice) : undefined,
      costPerSqm: d.costPerSqm !== undefined ? String(d.costPerSqm) : undefined,
      durationForecastDays: d.durationForecastDays,
      crewSize: d.crewSize,
      laborHoursTotal: d.laborHoursTotal !== undefined ? String(d.laborHoursTotal) : undefined,
      estimateConfidenceScore: d.estimateConfidenceScore,
      scheduleRiskScore: d.scheduleRiskScore !== undefined ? String(d.scheduleRiskScore) : undefined,
      costRiskScore: d.costRiskScore !== undefined ? String(d.costRiskScore) : undefined,
      contingencyTotal: d.contingencyTotal !== undefined ? String(d.contingencyTotal) : undefined,
      escalationTotal: d.escalationTotal !== undefined ? String(d.escalationTotal) : undefined,
      inputsSnapshot: d.inputsSnapshot,
      outputsSnapshot: d.outputsSnapshot,
      originUserId: parseInt(user.sub),
    }).returning();
    await audit({ actorId: parseInt(user.sub), eventType: "create", entityType: "estimation", entityId: row.estimationId });
    res.status(201).json(formatEstimation(row));
  } catch (err) {
    req.log.error({ err }, "createEstimation error");
    res.status(500).json({ error: "Internal server error." });
  }
});

router.get("/estimations/:id", requireAuth, async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id));
  if (isNaN(id)) { res.status(404).json({ error: "Invalid id." }); return; }
  try {
    const rows = await db
      .select({ estimation: operationalEstimations, approverName: securityProfiles.displayName })
      .from(operationalEstimations)
      .leftJoin(securityProfiles, eq(operationalEstimations.approvedByUserId, securityProfiles.profileId))
      .where(eq(operationalEstimations.estimationId, id))
      .limit(1);
    if (!rows.length) { res.status(404).json({ error: "Not found." }); return; }
    res.json(formatEstimation({ ...rows[0].estimation, approverName: rows[0].approverName }));
  } catch (err) {
    req.log.error({ err }, "getEstimation error");
    res.status(500).json({ error: "Internal server error." });
  }
});

const approveSchema = z.object({
  action: z.enum(["approve", "reject"]),
  note: z.string().nullable().optional(),
});

router.post("/estimations/:id/approve", requireCreator, async (req: Request, res: Response) => {
  const user = (req as AuthReq).user!;
  const id = parseInt(String(req.params.id));
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id." }); return; }
  const parsed = approveSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input." }); return; }
  const { action } = parsed.data;
  const newState = action === "approve" ? "Approved" : "Rejected";
  try {
    const [updated] = await db.update(operationalEstimations)
      .set({ ledgerApprovalState: newState, approvedByUserId: parseInt(user.sub), approvalTimestamp: new Date() })
      .where(eq(operationalEstimations.estimationId, id))
      .returning();
    if (!updated) { res.status(404).json({ error: "Not found." }); return; }
    await audit({ actorId: parseInt(user.sub), eventType: action, entityType: "estimation", entityId: id });
    res.json(formatEstimation(updated));
  } catch (err) {
    req.log.error({ err }, "approveEstimation error");
    res.status(500).json({ error: "Internal server error." });
  }
});

export default router;
