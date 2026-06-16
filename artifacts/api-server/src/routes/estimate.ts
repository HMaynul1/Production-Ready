import { Router } from "express";
import { z } from "zod/v4";
import { runEstimation } from "../lib/calculations.js";
import type { Request, Response } from "express";

const router = Router();

const estimateSchema = z.object({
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
});

router.post("/estimate", async (req: Request, res: Response) => {
  const parsed = estimateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input.", details: parsed.error.issues });
    return;
  }
  const result = runEstimation(parsed.data);
  res.json(result);
});

export default router;
