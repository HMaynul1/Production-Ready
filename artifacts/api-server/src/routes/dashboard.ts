import { Router } from "express";
import { db, operationalEstimations, assetVouchers, payrollLedger, securityProfiles } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";
import type { Request, Response } from "express";

const router = Router();

router.get("/dashboard/summary", requireAuth, async (req: Request, res: Response) => {
  try {
    const [estStats] = await db.select({
      total: sql<number>`count(*)::int`,
      pending: sql<number>`count(*) filter (where ${operationalEstimations.ledgerApprovalState} = 'Pending Approval')::int`,
      approved: sql<number>`count(*) filter (where ${operationalEstimations.ledgerApprovalState} = 'Approved')::int`,
      totalBid: sql<number>`coalesce(sum(${operationalEstimations.recommendedMarketBid}), 0)::numeric`,
    }).from(operationalEstimations);

    const [voucherStats] = await db.select({
      total: sql<number>`count(*)::int`,
      pending: sql<number>`count(*) filter (where ${assetVouchers.verificationClearanceState} = 'Pending Approval')::int`,
      totalAmount: sql<number>`coalesce(sum(${assetVouchers.declaredMonetaryAmount}), 0)::numeric`,
    }).from(assetVouchers);

    const [payrollStats] = await db.select({
      totalPayout: sql<number>`coalesce(sum(${payrollLedger.totalGrossPayout}), 0)::numeric`,
    }).from(payrollLedger);

    const recentRows = await db
      .select({ estimation: operationalEstimations, approverName: securityProfiles.displayName })
      .from(operationalEstimations)
      .leftJoin(securityProfiles, eq(operationalEstimations.approvedByUserId, securityProfiles.profileId))
      .orderBy(desc(operationalEstimations.createdAt))
      .limit(5);

    const recentEstimations = recentRows.map(r => ({
      id: r.estimation.estimationId,
      projectTitle: r.estimation.projectIdentifierSlug,
      workType: r.estimation.executionScopeType,
      area: parseFloat(String(r.estimation.metricSurfaceArea)),
      totalOutflow: parseFloat(String(r.estimation.calculatedAggregateOutflow)),
      recommendedBid: parseFloat(String(r.estimation.recommendedMarketBid)),
      netYield: parseFloat(String(r.estimation.netYield)),
      approvalState: r.estimation.ledgerApprovalState,
      createdAt: r.estimation.createdAt?.toISOString() ?? new Date().toISOString(),
      approvedAt: r.estimation.approvalTimestamp?.toISOString() ?? null,
      approvedByName: r.approverName ?? null,
    }));

    res.json({
      totalEstimations: estStats.total ?? 0,
      pendingEstimations: estStats.pending ?? 0,
      approvedEstimations: estStats.approved ?? 0,
      totalBidValue: parseFloat(String(estStats.totalBid ?? 0)),
      totalVouchers: voucherStats.total ?? 0,
      pendingVouchers: voucherStats.pending ?? 0,
      totalVoucherAmount: parseFloat(String(voucherStats.totalAmount ?? 0)),
      totalPayroll: parseFloat(String(payrollStats.totalPayout ?? 0)),
      recentEstimations,
    });
  } catch (err) {
    req.log.error({ err }, "dashboard summary error");
    res.status(500).json({ error: "Internal server error." });
  }
});

export default router;
