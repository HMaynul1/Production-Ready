// ============================================================
// Quantum Cube v3 — Riyadh Estimation Engine
// Formula source: Quantum Cube Architecture Blueprint
// ============================================================

import { PRODUCTIVITY } from "./constants.js";

/**
 * Run the Riyadh construction cost model.
 *
 * @param {object} d - validated input object
 * @returns {object} analytics output
 */
export function runEstimation(d) {
  const productivityFactor = PRODUCTIVITY[d.workType];

  // Workforce scaling
  const totalPeople = Math.max(2, Math.ceil(d.area / 35) + 2);
  const daysNeeded  = Math.ceil(d.area / productivityFactor);

  // Cost components
  const laborCosts     = (d.techSalary + d.laborSalary) * totalPeople * daysNeeded;
  const logisticsCosts = (d.transport + d.food + d.accommodation) * totalPeople * daysNeeded;
  const indirectCosts  = (d.supervisor + d.office + d.depreciation) * totalPeople * daysNeeded;
  const toolsCosts     = (d.tools / 30) * daysNeeded;
  const materialsCost  = d.area * d.materialCost;
  const complianceCosts = (d.retention + d.gov) * d.area;

  const totalOutflow =
    laborCosts + logisticsCosts + indirectCosts + toolsCosts + materialsCost + complianceCosts;

  const recommendedBid = totalOutflow * (1 + d.margin / 100);
  const netYield       = recommendedBid - totalOutflow;

  return {
    daysNeeded,
    totalPeople,
    breakdown: {
      laborCosts:      +laborCosts.toFixed(2),
      logisticsCosts:  +logisticsCosts.toFixed(2),
      indirectCosts:   +indirectCosts.toFixed(2),
      toolsCosts:      +toolsCosts.toFixed(2),
      materialsCost:   +materialsCost.toFixed(2),
      complianceCosts: +complianceCosts.toFixed(2),
    },
    totalOutflow:    +totalOutflow.toFixed(2),
    recommendedBid:  +recommendedBid.toFixed(2),
    netYield:        +netYield.toFixed(2),
  };
}
