const PRODUCTIVITY: Record<string, number> = {
  tiles: 12,
  paint: 25,
  gypsum: 15,
};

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
