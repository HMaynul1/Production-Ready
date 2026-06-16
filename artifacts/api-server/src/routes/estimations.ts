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

const createSchema = z.object({
  projectTitle: z.string().min(1),
  workType: z.enum(["tiles", "paint", "gypsum"]),
  area: z.number().positive(),
  techSalary: z.number().min(0),
  laborSalary: z.number().min(0),
  transport: z.number().min(0),
  food: z.number().min(0),
  accommodation: z.number().min(0),
  tools: z.number().min(0),
  supervisor: z.number().min(0),
  office: z.number().min(0),
  depreciation: z.number().min(0),
  retention: z.number().min(0),
  gov: z.number().min(0),
  materialCost: z.number().min(0),
  margin: z.number().min(0).max(200),
  daysNeeded: z.number().int().positive(),
  totalPeople: z.number().int().positive(),
  totalOutflow: z.number(),
  recommendedBid: z.number(),
  netYield: z.number(),
});

router.post("/estimations", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthReq).user!;
  const parsed = createSchema.safeParse(req.body);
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
      rateTechnicianDay: String(d.techSalary),
      rateLaborDay: String(d.laborSalary),
      logisticsTransportDay: String(d.transport),
      logisticsFoodDay: String(d.food),
      logisticsHousingDay: String(d.accommodation),
      capitalToolingMonth: String(d.tools),
      managementSupervisorDay: String(d.supervisor),
      administrationOfficeDay: String(d.office),
      assetDepreciationDay: String(d.depreciation),
      withholdingRetentionSqm: String(d.retention),
      regulatoryComplianceSqm: String(d.gov),
      procurementMaterialSqm: String(d.materialCost),
      targetMarginPercentage: String(d.margin),
      calculatedDaysNeeded: d.daysNeeded,
      calculatedTotalPeople: d.totalPeople,
      calculatedAggregateOutflow: String(d.totalOutflow),
      recommendedMarketBid: String(d.recommendedBid),
      netYield: String(d.netYield),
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
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id." }); return; }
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
