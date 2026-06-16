// Quantum Cube Estimation Engine v2.0
// "Riyadh Adaptive Risk-Weighted Project Controls Estimator"
// 7-layer advanced estimation engine for Saudi/GCC construction projects

export interface AdvancedEstimateInput {
  // ── LAYER A: Project Identity & Governance ──
  estimateClass: "conceptual" | "preliminary" | "detailed" | "bid";
  projectType: "residential" | "commercial" | "industrial" | "infrastructure" | "fit-out";
  executionCity: "Riyadh" | "Jeddah" | "Dammam" | "Jubail" | "Remote";
  clientType: "private" | "public" | "developer" | "internal";
  contractType: "lump_sum" | "unit_rate" | "cost_plus" | "GMP";
  inputConfidenceScore: number; // 0-100 user-supplied

  // ── LAYER B: Scope & Quantities ──
  workType: "tiles" | "paint" | "gypsum" | "MEP" | "civil" | "joinery";
  area: number; // sqm
  quantityWastagePct: number; // % extra for waste (default 5)
  designComplexityScore: number; // 1-10
  importedMaterialDependencyPct: number; // % of materials that are imported
  drawingCompletenessScore: number; // 1-10

  // ── LAYER C: Labor Engine ──
  foremanCount: number;
  technicianCount: number;
  helperCount: number;
  laborerCount: number;
  specialistCount: number;
  baseProductivityOverride: number; // sqm/crew-day, 0 = use default by workType
  shiftType: "normal" | "split" | "night" | "overtime";
  workfaceAccessFactor: number; // 0.5–1.5
  congestionFactor: number; // 0.5–1.5
  heightFactor: number; // 0.5–1.5
  reworkFactor: number; // 1.0–1.5
  weatherHeatFactor: number; // 0.5–1.0
  phasingFactor: number; // 0.8–1.0
  occupiedFacilityFactor: number; // 0.7–1.0
  crewAvailabilityFactor: number; // 0.8–1.0
  overtimeFactor: number; // 1.0–1.3
  absenteeismFactor: number; // 0.85–1.0
  wageForemanDay: number; // SAR/day
  wageTechnicianDay: number;
  wageHelperDay: number;
  wageLaborerDay: number;
  wageSpecialistDay: number;
  payrollBurdenPct: number; // % loading on wages
  insuranceBurdenPct: number; // % on wages
  foodCostPersonDay: number; // SAR/person/day
  transportCostPersonDay: number;
  accommodationCostPersonDay: number;
  visaMobilizationBurdenPerPerson: number; // SAR one-time spread across project

  // ── LAYER D: Materials ──
  materialUnitRate: number; // SAR/sqm base
  materialSource: "local" | "GCC" | "imported";
  materialEscalationPct: number; // % price escalation
  importCustomsPct: number; // % applied to imported materials
  freightCostTotal: number; // SAR fixed
  handlingCostTotal: number; // SAR fixed
  bulkDiscountPct: number; // % discount on materials

  // ── LAYER E: Equipment & Temporary Works ──
  equipmentDailyRate: number; // SAR/day
  equipmentFuelDay: number; // SAR/day
  equipmentOperatorDay: number; // SAR/day (if external)
  equipmentDeliveryCost: number; // SAR one-time
  equipmentStandbyAllowance: number; // SAR total
  scaffoldingCost: number; // SAR total
  protectionMaskingCost: number; // SAR total
  tempPowerCost: number; // SAR total
  tempLightingCost: number; // SAR total
  wasteDisposalCost: number; // SAR total

  // ── LAYER F: Commercial & Indirect ──
  supervisorDayRate: number; // SAR/day (on-site supervisor)
  officeDayRate: number; // SAR/day (admin/office overhead per day)
  depreciationDayRate: number; // SAR/day (asset depreciation)
  insurancePct: number; // % of direct cost
  bondPct: number; // % of direct cost
  retentionPct: number; // % held by client
  warrantyReservePct: number; // % reserved for post-completion
  paymentCycleDays: number; // days to receive payment
  financingCostPct: number; // % annual on outstanding receivables
  subcontractSharePct: number; // % of labor outsourced to sub
  targetMarginPct: number; // target profit margin %
  minAcceptableMarginPct: number;
  aggressiveBidAdjPct: number; // % to REDUCE from target for aggressive
  protectedBidAdjPct: number; // % to ADD to target for protected

  // ── LAYER G: Risk Profiles ──
  peakSummerExecution: boolean;
  exposedExternalWorks: boolean;
  indoorConditionedSpace: boolean;
  weatherRiskScore: number; // 0–10
  sandstormRiskScore: number; // 0–10
  supplyChainRiskScore: number; // 0–10
  importDelayRiskScore: number; // 0–10
  designChangeRiskScore: number; // 0–10
  laborShortageRiskScore: number; // 0–10
  clientPaymentRiskScore: number; // 0–10
  regulatoryRiskScore: number; // 0–10
  technicalComplexityRiskScore: number; // 0–10
  contingencyPct: number; // % applied on top of total cost
  globalEscalationPct: number; // % applied globally on top of all costs
}

export interface CostDriver {
  label: string;
  amount: number;
  pct: number;
}

export interface RiskFlag {
  label: string;
  score: number;
  description: string;
}

export interface AdvancedEstimateOutput {
  // Schedule
  crewSize: number;
  baseProductivityPerCrewDay: number;
  quantityAdjusted: number;
  durationForecastDays: number;
  laborHoursTotal: number;
  manpowerPeak: number;

  // Labor
  laborCostTotal: number;
  loadedLaborRatePerPersonDay: number;

  // Materials
  materialCostTotal: number;

  // Equipment & Temp Works
  equipmentCostTotal: number;
  tempWorksCostTotal: number;

  // Direct
  directCostTotal: number;

  // Indirect
  supervisionCostTotal: number;
  officeCostTotal: number;
  depreciationCostTotal: number;
  indirectCostTotal: number;

  // Compliance & Financial
  complianceCostTotal: number;
  financingCostTotal: number;
  retentionImpact: number;
  warrantyReserve: number;
  subcontractCost: number;

  // Risk & Adjustments
  contingencyTotal: number;
  escalationTotal: number;
  riskAllowanceTotal: number;

  // Final Totals
  expectedTotalCost: number;
  costPerSqm: number;

  // Bid Scenarios
  aggressiveBidPrice: number;
  targetBidPrice: number;
  protectedBidPrice: number;
  netYieldAtTarget: number;
  netYieldAtAggressive: number;

  // Intelligence Outputs
  estimateConfidenceScore: number;
  scheduleRiskScore: number;
  costRiskScore: number;
  recommendedContingencyPct: number;
  topCostDrivers: CostDriver[];
  topRiskFlags: RiskFlag[];

  // Legacy compat fields
  daysNeeded: number;
  totalPeople: number;
  totalOutflow: number;
  recommendedBid: number;
  netYield: number;
}

const BASE_PRODUCTIVITY: Record<string, number> = {
  tiles: 12,
  paint: 25,
  gypsum: 15,
  MEP: 8,
  civil: 10,
  joinery: 6,
};

const SHIFT_FACTOR: Record<string, number> = {
  normal: 1.0,
  split: 1.1,
  night: 1.25,
  overtime: 1.35,
};

const CITY_COST_INDEX: Record<string, number> = {
  Riyadh: 1.0,
  Jeddah: 1.05,
  Dammam: 1.03,
  Jubail: 1.08,
  Remote: 1.15,
};

const ESTIMATE_CLASS_CONFIDENCE: Record<string, number> = {
  conceptual: 30,
  preliminary: 55,
  detailed: 75,
  bid: 90,
};

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function runAdvancedEstimation(d: AdvancedEstimateInput): AdvancedEstimateOutput {
  const cityIndex = CITY_COST_INDEX[d.executionCity] ?? 1.0;

  // ── LAYER B: Quantity ──
  const quantityAdjusted = d.area * (1 + d.quantityWastagePct / 100);

  // ── LAYER C: Labor ──
  const crewSize = d.foremanCount + d.technicianCount + d.helperCount + d.laborerCount + d.specialistCount;
  const effectiveCrewSize = Math.max(crewSize, 2);

  const baseProductivity =
    d.baseProductivityOverride > 0 ? d.baseProductivityOverride : BASE_PRODUCTIVITY[d.workType] ?? 12;

  // Activity hours at base conditions
  const hoursPerCrewDay = 8;
  const baseActivityCrewDays = quantityAdjusted / baseProductivity;
  const baseActivityHours = baseActivityCrewDays * hoursPerCrewDay;

  // Apply all productivity modifiers
  const adjustedHours =
    baseActivityHours *
    d.workfaceAccessFactor *
    d.congestionFactor *
    d.heightFactor *
    d.reworkFactor *
    d.weatherHeatFactor *
    d.phasingFactor *
    d.occupiedFacilityFactor *
    d.crewAvailabilityFactor *
    d.overtimeFactor *
    d.absenteeismFactor;

  const shiftFactor = SHIFT_FACTOR[d.shiftType] ?? 1.0;
  const adjustedHoursWithShift = adjustedHours * shiftFactor;

  const durationForecastDays = Math.ceil(adjustedHoursWithShift / hoursPerCrewDay / effectiveCrewSize);
  const laborHoursTotal = adjustedHoursWithShift;

  // Loaded daily wage per person (weighted by crew mix)
  const rawDailyWageSum =
    d.wageForemanDay * d.foremanCount +
    d.wageTechnicianDay * d.technicianCount +
    d.wageHelperDay * d.helperCount +
    d.wageLaborerDay * d.laborerCount +
    d.wageSpecialistDay * d.specialistCount;
  const rawWagePerPersonDay = rawDailyWageSum / effectiveCrewSize;

  // Apply city index and burdens
  const wageWithBurdens =
    rawWagePerPersonDay *
    cityIndex *
    (1 + d.payrollBurdenPct / 100) *
    (1 + d.insuranceBurdenPct / 100);

  // Daily allowances per person
  const dailyAllowances = d.foodCostPersonDay + d.transportCostPersonDay + d.accommodationCostPersonDay;

  const loadedLaborRatePerPersonDay = wageWithBurdens + dailyAllowances;

  // Visa/mobilization spread across project
  const visaTotal = d.visaMobilizationBurdenPerPerson * effectiveCrewSize;

  const laborCostTotal = r2(
    loadedLaborRatePerPersonDay * effectiveCrewSize * durationForecastDays + visaTotal
  );

  // ── LAYER D: Materials ──
  const grossMaterialCost = d.materialUnitRate * quantityAdjusted * cityIndex;
  const afterDiscount = grossMaterialCost * (1 - d.bulkDiscountPct / 100);

  // Import loading
  const importedFraction = d.importedMaterialDependencyPct / 100;
  const importLoading =
    afterDiscount * importedFraction * (d.importCustomsPct / 100);

  const afterImport = afterDiscount + importLoading;
  const afterEscalation = afterImport * (1 + d.materialEscalationPct / 100);
  const materialCostTotal = r2(afterEscalation + d.freightCostTotal + d.handlingCostTotal);

  // ── LAYER E: Equipment & Temporary Works ──
  const equipmentCostTotal = r2(
    d.equipmentDailyRate * durationForecastDays +
    d.equipmentFuelDay * durationForecastDays +
    d.equipmentOperatorDay * durationForecastDays +
    d.equipmentDeliveryCost +
    d.equipmentStandbyAllowance
  );

  const tempWorksCostTotal = r2(
    d.scaffoldingCost +
    d.protectionMaskingCost +
    d.tempPowerCost +
    d.tempLightingCost +
    d.wasteDisposalCost
  );

  // ── LAYER F: Indirect & Commercial ──
  const supervisionCostTotal = r2(d.supervisorDayRate * durationForecastDays * cityIndex);
  const officeCostTotal = r2(d.officeDayRate * durationForecastDays);
  const depreciationCostTotal = r2(d.depreciationDayRate * durationForecastDays);
  const indirectCostTotal = supervisionCostTotal + officeCostTotal + depreciationCostTotal;

  const directCostTotal = r2(laborCostTotal + materialCostTotal + equipmentCostTotal + tempWorksCostTotal);

  // Compliance (applied on direct cost)
  const complianceCostTotal = r2(directCostTotal * (d.insurancePct + d.bondPct) / 100);

  // Subcontract loading — subcontractors often cost 15-20% more than direct hire
  const subcontractCost = r2(laborCostTotal * d.subcontractSharePct / 100 * 0.15);

  // Financing cost — annualized on total exposure during payment delay
  const annualFinancingRate = d.financingCostPct / 100;
  const outstandingDays = durationForecastDays + d.paymentCycleDays;
  const financingCostTotal = r2(
    (directCostTotal + indirectCostTotal) * annualFinancingRate * (outstandingDays / 365)
  );

  // Warranty reserve on final price estimate (computed post-margin below)
  const preTotalForWarranty = directCostTotal + indirectCostTotal + complianceCostTotal + financingCostTotal + subcontractCost;

  // ── LAYER G: Risk, Contingency, Escalation ──
  const riskScores = [
    d.weatherRiskScore,
    d.sandstormRiskScore,
    d.supplyChainRiskScore,
    d.importDelayRiskScore,
    d.designChangeRiskScore,
    d.laborShortageRiskScore,
    d.clientPaymentRiskScore,
    d.regulatoryRiskScore,
    d.technicalComplexityRiskScore,
  ];
  const avgRiskScore = riskScores.reduce((a, b) => a + b, 0) / riskScores.length;

  // Summer execution heat impact (if not indoor, peak summer adds extra buffer)
  const summerPenalty = d.peakSummerExecution && d.exposedExternalWorks && !d.indoorConditionedSpace ? 0.05 : 0;

  // Auto-recommend contingency from risk score
  const recommendedContingencyPct = Math.min(25, Math.round(avgRiskScore * 2 + summerPenalty * 100));
  const effectiveContingencyPct = Math.max(d.contingencyPct, recommendedContingencyPct * 0.5);

  const contingencyTotal = r2(preTotalForWarranty * effectiveContingencyPct / 100);
  const escalationTotal = r2(preTotalForWarranty * d.globalEscalationPct / 100);

  // Probability-weighted risk allowance (avg risk score drives an extra factor)
  const riskAllowanceTotal = r2(preTotalForWarranty * (avgRiskScore / 100) * 2.5);

  const expectedTotalCost = r2(
    preTotalForWarranty + contingencyTotal + escalationTotal + riskAllowanceTotal
  );

  const retentionImpact = r2(expectedTotalCost * d.retentionPct / 100);
  const warrantyReserve = r2(expectedTotalCost * d.warrantyReservePct / 100);

  const costPerSqm = r2(expectedTotalCost / d.area);

  // ── Bid Scenarios ──
  const targetBidPrice = r2(expectedTotalCost * (1 + d.targetMarginPct / 100) + warrantyReserve);
  const aggressiveMarginPct = Math.max(d.minAcceptableMarginPct, d.targetMarginPct - d.aggressiveBidAdjPct);
  const aggressiveBidPrice = r2(expectedTotalCost * (1 + aggressiveMarginPct / 100) + warrantyReserve);
  const protectedBidPrice = r2(expectedTotalCost * (1 + (d.targetMarginPct + d.protectedBidAdjPct) / 100) + warrantyReserve);

  const netYieldAtTarget = r2(targetBidPrice - expectedTotalCost - warrantyReserve);
  const netYieldAtAggressive = r2(aggressiveBidPrice - expectedTotalCost - warrantyReserve);

  // ── Intelligence: Estimate Confidence ──
  const classConfidence = ESTIMATE_CLASS_CONFIDENCE[d.estimateClass] ?? 50;
  const drawingFactor = d.drawingCompletenessScore / 10;
  const complexityPenalty = (10 - d.designComplexityScore) / 10 * 10;
  const estimateConfidenceScore = Math.round(
    Math.min(100, Math.max(10,
      (classConfidence * 0.5) +
      (d.inputConfidenceScore * 0.3) +
      (drawingFactor * 15) -
      complexityPenalty -
      (avgRiskScore * 1.5)
    ))
  );

  // ── Intelligence: Risk Scores ──
  const scheduleRiskScore = r2(
    (d.weatherRiskScore * 0.25 +
    d.sandstormRiskScore * 0.2 +
    d.laborShortageRiskScore * 0.25 +
    d.designChangeRiskScore * 0.15 +
    d.technicalComplexityRiskScore * 0.15) * (d.peakSummerExecution ? 1.2 : 1.0)
  );

  const costRiskScore = r2(
    (d.supplyChainRiskScore * 0.25 +
    d.importDelayRiskScore * 0.2 +
    d.clientPaymentRiskScore * 0.2 +
    d.regulatoryRiskScore * 0.15 +
    d.designChangeRiskScore * 0.1 +
    d.technicalComplexityRiskScore * 0.1)
  );

  // ── Top Cost Drivers ──
  const allDrivers: CostDriver[] = [
    { label: "Labor (Total)", amount: laborCostTotal, pct: 0 },
    { label: "Materials", amount: materialCostTotal, pct: 0 },
    { label: "Equipment", amount: equipmentCostTotal, pct: 0 },
    { label: "Temporary Works", amount: tempWorksCostTotal, pct: 0 },
    { label: "Supervision", amount: supervisionCostTotal, pct: 0 },
    { label: "Office & Admin", amount: officeCostTotal, pct: 0 },
    { label: "Depreciation", amount: depreciationCostTotal, pct: 0 },
    { label: "Compliance (Ins/Bond)", amount: complianceCostTotal, pct: 0 },
    { label: "Financing Cost", amount: financingCostTotal, pct: 0 },
    { label: "Contingency", amount: contingencyTotal, pct: 0 },
    { label: "Escalation", amount: escalationTotal, pct: 0 },
    { label: "Risk Allowance", amount: riskAllowanceTotal, pct: 0 },
  ].map(d => ({ ...d, pct: r2(d.amount / expectedTotalCost * 100) }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10);

  // ── Top Risk Flags ──
  const allRiskFlags: RiskFlag[] = [
    { label: "Weather / Climate", score: d.weatherRiskScore, description: d.peakSummerExecution ? "Peak summer execution — extreme heat productivity impact" : "Weather conditions moderate" },
    { label: "Sandstorm Risk", score: d.sandstormRiskScore, description: d.exposedExternalWorks ? "External exposed works heighten sandstorm disruption risk" : "Indoor scope reduces sandstorm exposure" },
    { label: "Supply Chain", score: d.supplyChainRiskScore, description: `${d.importedMaterialDependencyPct}% imported material dependency` },
    { label: "Import Delays", score: d.importDelayRiskScore, description: d.materialSource === "imported" ? "Imported-material sourcing adds lead-time and customs risk" : "Local/GCC supply reduces import risk" },
    { label: "Design Changes", score: d.designChangeRiskScore, description: `Drawing completeness ${d.drawingCompletenessScore}/10` },
    { label: "Labor Shortage", score: d.laborShortageRiskScore, description: "Crew availability and skill concentration risk" },
    { label: "Client Payment", score: d.clientPaymentRiskScore, description: `${d.paymentCycleDays}-day payment cycle, ${d.retentionPct}% retention held` },
    { label: "Regulatory", score: d.regulatoryRiskScore, description: "Permit, compliance, and government requirement risk" },
    { label: "Technical Complexity", score: d.technicalComplexityRiskScore, description: `Design complexity ${d.designComplexityScore}/10` },
  ].sort((a, b) => b.score - a.score).slice(0, 5);

  return {
    crewSize: effectiveCrewSize,
    baseProductivityPerCrewDay: baseProductivity,
    quantityAdjusted: r2(quantityAdjusted),
    durationForecastDays,
    laborHoursTotal: r2(laborHoursTotal),
    manpowerPeak: effectiveCrewSize,
    laborCostTotal,
    loadedLaborRatePerPersonDay: r2(loadedLaborRatePerPersonDay),
    materialCostTotal,
    equipmentCostTotal,
    tempWorksCostTotal,
    directCostTotal,
    supervisionCostTotal,
    officeCostTotal,
    depreciationCostTotal,
    indirectCostTotal: r2(indirectCostTotal),
    complianceCostTotal,
    financingCostTotal,
    retentionImpact,
    warrantyReserve,
    subcontractCost,
    contingencyTotal,
    escalationTotal,
    riskAllowanceTotal,
    expectedTotalCost,
    costPerSqm,
    aggressiveBidPrice,
    targetBidPrice,
    protectedBidPrice,
    netYieldAtTarget,
    netYieldAtAggressive,
    estimateConfidenceScore,
    scheduleRiskScore,
    costRiskScore,
    recommendedContingencyPct,
    topCostDrivers: allDrivers,
    topRiskFlags: allRiskFlags,
    // Legacy compat
    daysNeeded: durationForecastDays,
    totalPeople: effectiveCrewSize,
    totalOutflow: expectedTotalCost,
    recommendedBid: targetBidPrice,
    netYield: netYieldAtTarget,
  };
}

// Legacy v1 engine (kept for backward compatibility)
export interface EstimationInputs {
  workType: string;
  area: number;
  techSalary: number;
  laborSalary: number;
  transport: number;
  food: number;
  accommodation: number;
  tools: number;
  supervisor: number;
  office: number;
  depreciation: number;
  retention: number;
  gov: number;
  materialCost: number;
  margin: number;
}

export interface EstimationOutput {
  daysNeeded: number;
  totalPeople: number;
  laborCosts: number;
  logisticsCosts: number;
  indirectCosts: number;
  toolsCosts: number;
  materialsCost: number;
  complianceCosts: number;
  totalOutflow: number;
  recommendedBid: number;
  netYield: number;
}

const PRODUCTIVITY: Record<string, number> = {
  tiles: 12,
  paint: 25,
  gypsum: 15,
};

export function runEstimation(d: EstimationInputs): EstimationOutput {
  const productivityFactor = PRODUCTIVITY[d.workType] ?? 12;
  const totalPeople = Math.max(2, Math.ceil(d.area / 35) + 2);
  const daysNeeded = Math.ceil(d.area / productivityFactor);
  const laborCosts = (d.techSalary + d.laborSalary) * totalPeople * daysNeeded;
  const logisticsCosts = (d.transport + d.food + d.accommodation) * totalPeople * daysNeeded;
  const indirectCosts = (d.supervisor + d.office + d.depreciation) * totalPeople * daysNeeded;
  const toolsCosts = (d.tools / 30) * daysNeeded;
  const materialsCost = d.area * d.materialCost;
  const complianceCosts = (d.retention + d.gov) * d.area;
  const totalOutflow = laborCosts + logisticsCosts + indirectCosts + toolsCosts + materialsCost + complianceCosts;
  const recommendedBid = totalOutflow * (1 + d.margin / 100);
  const netYield = recommendedBid - totalOutflow;
  return {
    daysNeeded,
    totalPeople,
    laborCosts: +laborCosts.toFixed(2),
    logisticsCosts: +logisticsCosts.toFixed(2),
    indirectCosts: +indirectCosts.toFixed(2),
    toolsCosts: +toolsCosts.toFixed(2),
    materialsCost: +materialsCost.toFixed(2),
    complianceCosts: +complianceCosts.toFixed(2),
    totalOutflow: +totalOutflow.toFixed(2),
    recommendedBid: +recommendedBid.toFixed(2),
    netYield: +netYield.toFixed(2),
  };
}
