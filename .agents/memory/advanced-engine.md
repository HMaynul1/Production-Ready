---
name: Advanced estimation engine v2.0
description: 7-layer Riyadh risk-weighted engine location, key design decisions, and formula structure
---

**Location:** `artifacts/api-server/src/lib/calculations.ts` — `runAdvancedEstimation()`

**7 layers:**
- A: Project Identity (city cost index, estimate class → confidence score)
- B: Scope/Quantities (wastage adjustment, complexity score)
- C: Labor (crew mix × 10 productivity modifiers × loaded rates)
- D: Materials (escalation, import customs loading, bulk discount)
- E: Equipment + Temporary Works (daily rates × duration)
- F: Commercial/Indirect (supervision/office/depreciation/compliance/financing/warranty)
- G: Risk (Saudi-specific: weather, sandstorm, supply chain, import, design change, labor, payment, regulatory, complexity → contingency recommendation)

**City cost index:** Riyadh=1.0, Jeddah=1.05, Dammam=1.03, Jubail=1.08, Remote=1.15

**Base productivity (sqm/crew-day):** tiles=12, paint=25, gypsum=15, MEP=8, civil=10, joinery=6

**Shift factor:** normal=1.0, split=1.1, night=1.25, overtime=1.35

**Three bid scenarios:** aggressive (target − adj), target (expected × margin), protected (target + adj)

**DB storage:** new v2 columns on `operational_estimations` plus `inputs_snapshot` and `outputs_snapshot` JSONB columns for full audit trail.

**Why:** Spec required upgrading from single-total calculator to multi-layer engine. Saudi/GCC cost guidance emphasizes labor burden, equipment, import risk, climate, and phased contingency as the highest-impact cost drivers.
