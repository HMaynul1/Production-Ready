import { Router } from "express";
import { z } from "zod/v4";
import { runAdvancedEstimation } from "../lib/calculations.js";
import type { Request, Response } from "express";

const router = Router();

const advancedEstimateSchema = z.object({
  // Layer A
  estimateClass: z.enum(["conceptual", "preliminary", "detailed", "bid"]),
  projectType: z.enum(["residential", "commercial", "industrial", "infrastructure", "fit-out"]),
  executionCity: z.enum(["Riyadh", "Jeddah", "Dammam", "Jubail", "Remote"]),
  clientType: z.enum(["private", "public", "developer", "internal"]),
  contractType: z.enum(["lump_sum", "unit_rate", "cost_plus", "GMP"]),
  inputConfidenceScore: z.number().min(0).max(100),
  // Layer B
  workType: z.enum(["tiles", "paint", "gypsum", "MEP", "civil", "joinery"]),
  area: z.number().positive(),
  quantityWastagePct: z.number().min(0).max(50),
  designComplexityScore: z.number().min(1).max(10),
  importedMaterialDependencyPct: z.number().min(0).max(100),
  drawingCompletenessScore: z.number().min(1).max(10),
  // Layer C
  foremanCount: z.number().min(0),
  technicianCount: z.number().min(0),
  helperCount: z.number().min(0),
  laborerCount: z.number().min(0),
  specialistCount: z.number().min(0),
  baseProductivityOverride: z.number().min(0),
  shiftType: z.enum(["normal", "split", "night", "overtime"]),
  workfaceAccessFactor: z.number().min(0.1).max(2),
  congestionFactor: z.number().min(0.1).max(2),
  heightFactor: z.number().min(0.1).max(2),
  reworkFactor: z.number().min(1).max(3),
  weatherHeatFactor: z.number().min(0.1).max(1.5),
  phasingFactor: z.number().min(0.1).max(1.5),
  occupiedFacilityFactor: z.number().min(0.1).max(1.5),
  crewAvailabilityFactor: z.number().min(0.1).max(1.5),
  overtimeFactor: z.number().min(0.5).max(2),
  absenteeismFactor: z.number().min(0.5).max(1.5),
  wageForemanDay: z.number().min(0),
  wageTechnicianDay: z.number().min(0),
  wageHelperDay: z.number().min(0),
  wageLaborerDay: z.number().min(0),
  wageSpecialistDay: z.number().min(0),
  payrollBurdenPct: z.number().min(0).max(100),
  insuranceBurdenPct: z.number().min(0).max(50),
  foodCostPersonDay: z.number().min(0),
  transportCostPersonDay: z.number().min(0),
  accommodationCostPersonDay: z.number().min(0),
  visaMobilizationBurdenPerPerson: z.number().min(0),
  // Layer D
  materialUnitRate: z.number().min(0),
  materialSource: z.enum(["local", "GCC", "imported"]),
  materialEscalationPct: z.number().min(0).max(100),
  importCustomsPct: z.number().min(0).max(100),
  freightCostTotal: z.number().min(0),
  handlingCostTotal: z.number().min(0),
  bulkDiscountPct: z.number().min(0).max(50),
  // Layer E
  equipmentDailyRate: z.number().min(0),
  equipmentFuelDay: z.number().min(0),
  equipmentOperatorDay: z.number().min(0),
  equipmentDeliveryCost: z.number().min(0),
  equipmentStandbyAllowance: z.number().min(0),
  scaffoldingCost: z.number().min(0),
  protectionMaskingCost: z.number().min(0),
  tempPowerCost: z.number().min(0),
  tempLightingCost: z.number().min(0),
  wasteDisposalCost: z.number().min(0),
  // Layer F
  supervisorDayRate: z.number().min(0),
  officeDayRate: z.number().min(0),
  depreciationDayRate: z.number().min(0),
  insurancePct: z.number().min(0).max(20),
  bondPct: z.number().min(0).max(20),
  retentionPct: z.number().min(0).max(50),
  warrantyReservePct: z.number().min(0).max(20),
  paymentCycleDays: z.number().min(0),
  financingCostPct: z.number().min(0).max(50),
  subcontractSharePct: z.number().min(0).max(100),
  targetMarginPct: z.number().min(0).max(200),
  minAcceptableMarginPct: z.number().min(0).max(200),
  aggressiveBidAdjPct: z.number().min(0).max(50),
  protectedBidAdjPct: z.number().min(0).max(50),
  // Layer G
  peakSummerExecution: z.boolean(),
  exposedExternalWorks: z.boolean(),
  indoorConditionedSpace: z.boolean(),
  weatherRiskScore: z.number().min(0).max(10),
  sandstormRiskScore: z.number().min(0).max(10),
  supplyChainRiskScore: z.number().min(0).max(10),
  importDelayRiskScore: z.number().min(0).max(10),
  designChangeRiskScore: z.number().min(0).max(10),
  laborShortageRiskScore: z.number().min(0).max(10),
  clientPaymentRiskScore: z.number().min(0).max(10),
  regulatoryRiskScore: z.number().min(0).max(10),
  technicalComplexityRiskScore: z.number().min(0).max(10),
  contingencyPct: z.number().min(0).max(50),
  globalEscalationPct: z.number().min(0).max(50),
});

router.post("/estimate", async (req: Request, res: Response) => {
  const parsed = advancedEstimateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input.", details: parsed.error.issues });
    return;
  }
  const result = runAdvancedEstimation(parsed.data);
  res.json(result);
});

export default router;
