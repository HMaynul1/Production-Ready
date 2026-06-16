import { Router } from "express";
import { db, payrollLedger } from "@workspace/db";
import { desc } from "drizzle-orm";
import { z } from "zod/v4";
import { requireAuth } from "../lib/auth.js";
import type { Request, Response } from "express";
import type { SessionPayload } from "../lib/auth.js";

const router = Router();

type AuthReq = Request & { user?: SessionPayload };

function formatEntry(e: typeof payrollLedger.$inferSelect) {
  return {
    id: e.entryId,
    workerName: e.workerName,
    roleDesignation: e.roleDesignation,
    dailyRate: parseFloat(String(e.dailyRateApplied)),
    daysTracked: parseFloat(String(e.daysTracked)),
    totalPayout: parseFloat(String(e.totalGrossPayout)),
    approvalState: e.approvalSignature,
    estimationId: e.linkedEstimationId ?? null,
    createdAt: e.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

router.get("/payroll", requireAuth, async (req: Request, res: Response) => {
  try {
    const rows = await db.select().from(payrollLedger).orderBy(desc(payrollLedger.createdAt));
    res.json(rows.map(formatEntry));
  } catch (err) {
    req.log.error({ err }, "listPayroll error");
    res.status(500).json({ error: "Internal server error." });
  }
});

const createSchema = z.object({
  workerName: z.string().min(1),
  roleDesignation: z.string().min(1),
  dailyRate: z.number().min(0),
  daysTracked: z.number().min(0),
  estimationId: z.number().int().nullable().optional(),
});

router.post("/payroll", requireAuth, async (req: Request, res: Response) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input." }); return; }
  const d = parsed.data;
  const totalGrossPayout = d.dailyRate * d.daysTracked;
  try {
    const [row] = await db.insert(payrollLedger).values({
      workerName: d.workerName,
      roleDesignation: d.roleDesignation,
      dailyRateApplied: String(d.dailyRate),
      daysTracked: String(d.daysTracked),
      totalGrossPayout: String(totalGrossPayout),
      linkedEstimationId: d.estimationId ?? null,
    }).returning();
    res.status(201).json(formatEntry(row));
  } catch (err) {
    req.log.error({ err }, "createPayroll error");
    res.status(500).json({ error: "Internal server error." });
  }
});

export default router;
