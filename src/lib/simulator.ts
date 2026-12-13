import {
  CARBON_CREDIT_PATHWAYS,
  CarbonCreditPathway,
  CompanyESGProfile,
  DecarbonizationLever,
} from "@/data/esgData";

export type AccountingBasis = "market" | "location";

export interface LeverResult {
  lever: DecarbonizationLever;
  adoptionPct: number;
  abatedTons: number;
  annualCostUsd: number;
}

export interface CreditResult {
  pathway: CarbonCreditPathway;
  coveragePct: number; // % of residual 2030 emissions
  tons: number;
  annualCostUsd: number;
}

export interface TrajectoryPoint {
  year: number;
  bauMt: number;
  pathwayMt: number;
  netPathwayMt: number;
  targetMt: number;
}

export interface SimulationSummary {
  accountingBasis: AccountingBasis;
  baselineScope1: number;
  baselineScope2: number;
  baselineScope3: number;
  baselineTotal: number;
  projectedScope1: number;
  projectedScope2: number;
  projectedScope3: number;
  projectedTotal: number;
  totalAbatedTons: number;
  reductionPct: number;
  target2030Tons: number;
  gapToTargetTons: number; // positive = still above target, <= 0 = target met/exceeded
  meetsTarget: boolean;
  totalAnnualAbatementCostUsd: number;
  weightedAvgCostPerTon: number;
  carbonIntensityBaseline: number; // tCO2e per $M revenue
  carbonIntensityProjected: number;
  carbonTaxBaselineUsd: number;
  carbonTaxProjectedUsd: number;
  carbonTaxSavingsUsd: number;
  leverResults: LeverResult[];
  maccData: {
    id: string;
    name: string;
    shortName: string;
    abatedMt: number;
    abatedTons: number;
    costPerTonUsd: number;
    scope: string;
  }[];
  scope3Breakdown: {
    id: string;
    name: string;
    ghgCategory: string;
    baselineMt: number;
    projectedMt: number;
    abatedMt: number;
  }[];
  trajectory: TrajectoryPoint[];
  // Carbon Removals (CDR) & Offsets (BVCM)
  creditResults: CreditResult[];
  totalDurableCdrTons: number;
  totalNatureRemovalTons: number;
  totalAvoidanceOffsetTons: number;
  totalRemovalsTons: number; // durable + nature-based removals
  totalCreditsTons: number; // removals + avoidance offsets
  netEmissions2030Tons: number; // projectedTotal - totalRemovalsTons (can be negative = Carbon Negative)
  netEmissionsWithOffsetsTons: number; // projectedTotal - totalCreditsTons (voluntary neutrality view)
  totalAnnualCreditCostUsd: number;
  weightedCreditCostPerTon: number;
  durableCdrShareOfRemovalsPct: number;
  removalCoverageOfResidualPct: number;
  isNetZero: boolean;
  isCarbonNegative: boolean;
}

export function runSimulation(
  company: CompanyESGProfile,
  adoptionByLever: Record<string, number>,
  accountingBasis: AccountingBasis,
  internalCarbonPriceUsd: number,
  creditCoverageByPathway: Record<string, number> = {}
): SimulationSummary {
  const baselineScope1 = company.scope1;
  const baselineScope2 =
    accountingBasis === "market" ? company.scope2MarketBased : company.scope2LocationBased;
  const baselineScope3 = company.scope3Categories.reduce((sum, c) => sum + c.emissions, 0);
  const baselineTotal = baselineScope1 + baselineScope2 + baselineScope3;

  // Track remaining pools cleanly so overlapping levers on the same pool combine multiplicatively
  let remainingScope1 = baselineScope1;
  let remainingScope2 = baselineScope2;
  const remainingCat: Record<string, number> = {};
  for (const cat of company.scope3Categories) {
    remainingCat[cat.id] = cat.emissions;
  }

  const leverResults: LeverResult[] = company.levers.map((lever) => {
    const adoptionPct = Math.max(0, Math.min(100, adoptionByLever[lever.id] ?? lever.defaultAdoption));
    const effectivePct = (adoptionPct / 100) * (lever.maxReductionPct / 100);
    let abatedTons = 0;

    if (lever.targetScope === "scope1") {
      abatedTons = remainingScope1 * effectivePct;
      remainingScope1 -= abatedTons;
    } else if (lever.targetScope === "scope2") {
      abatedTons = remainingScope2 * effectivePct;
      remainingScope2 -= abatedTons;
    } else if (lever.targetScope === "scope3" && lever.targetCategoryId) {
      const pool = remainingCat[lever.targetCategoryId] ?? 0;
      abatedTons = pool * effectivePct;
      remainingCat[lever.targetCategoryId] = Math.max(0, pool - abatedTons);
    }

    const annualCostUsd = abatedTons * lever.costPerTonUsd;
    return {
      lever,
      adoptionPct,
      abatedTons,
      annualCostUsd,
    };
  });

  const projectedScope1 = Math.max(0, remainingScope1);
  const projectedScope2 = Math.max(0, remainingScope2);
  const projectedScope3 = Object.values(remainingCat).reduce((sum, v) => sum + v, 0);
  const projectedTotal = projectedScope1 + projectedScope2 + projectedScope3;

  const totalAbatedTons = Math.max(0, baselineTotal - projectedTotal);
  const reductionPct = baselineTotal > 0 ? (totalAbatedTons / baselineTotal) * 100 : 0;

  const target2030Tons = baselineTotal * (1 - company.targetReductionPctVsCurrent / 100);
  const gapToTargetTons = projectedTotal - target2030Tons;
  const meetsTarget = gapToTargetTons <= 0;

  const totalAnnualAbatementCostUsd = leverResults.reduce((sum, r) => sum + r.annualCostUsd, 0);
  const weightedAvgCostPerTon =
    totalAbatedTons > 0 ? totalAnnualAbatementCostUsd / totalAbatedTons : 0;

  const revenueMillions = company.revenueBillionUsd * 1000;
  const carbonIntensityBaseline = revenueMillions > 0 ? baselineTotal / revenueMillions : 0;
  const carbonIntensityProjected = revenueMillions > 0 ? projectedTotal / revenueMillions : 0;

  const carbonTaxBaselineUsd = baselineTotal * internalCarbonPriceUsd;
  const carbonTaxProjectedUsd = projectedTotal * internalCarbonPriceUsd;
  const carbonTaxSavingsUsd = carbonTaxBaselineUsd - carbonTaxProjectedUsd;

  // MACC sorted from cheapest (most negative = biggest savings) to most expensive
  const maccData = [...leverResults]
    .sort((a, b) => a.lever.costPerTonUsd - b.lever.costPerTonUsd)
    .map((r) => ({
      id: r.lever.id,
      name: r.lever.name,
      shortName: r.lever.name.length > 26 ? r.lever.name.slice(0, 24) + "…" : r.lever.name,
      abatedMt: Number((r.abatedTons / 1_000_000).toFixed(3)),
      abatedTons: Math.round(r.abatedTons),
      costPerTonUsd: r.lever.costPerTonUsd,
      scope: r.lever.targetScope.toUpperCase(),
    }));

  const scope3Breakdown = company.scope3Categories.map((cat) => {
    const proj = remainingCat[cat.id] ?? cat.emissions;
    return {
      id: cat.id,
      name: cat.name,
      ghgCategory: cat.ghgCategory,
      baselineMt: Number((cat.emissions / 1_000_000).toFixed(3)),
      projectedMt: Number((proj / 1_000_000).toFixed(3)),
      abatedMt: Number(((cat.emissions - proj) / 1_000_000).toFixed(3)),
    };
  });

  // Carbon Removals (CDR) & Avoidance Offsets (BVCM) modeled as % of residual 2030 emissions
  const creditResults: CreditResult[] = CARBON_CREDIT_PATHWAYS.map((pathway) => {
    const coveragePct = Math.max(
      0,
      Math.min(100, creditCoverageByPathway[pathway.id] ?? pathway.defaultCoveragePct)
    );
    const tons = projectedTotal * (coveragePct / 100);
    const annualCostUsd = tons * pathway.costPerTonUsd;
    return {
      pathway,
      coveragePct,
      tons,
      annualCostUsd,
    };
  });

  const totalDurableCdrTons = creditResults
    .filter((r) => r.pathway.category === "durable_cdr")
    .reduce((sum, r) => sum + r.tons, 0);
  const totalNatureRemovalTons = creditResults
    .filter((r) => r.pathway.category === "nature_removal")
    .reduce((sum, r) => sum + r.tons, 0);
  const totalAvoidanceOffsetTons = creditResults
    .filter((r) => r.pathway.category === "avoidance_offset")
    .reduce((sum, r) => sum + r.tons, 0);

  const totalRemovalsTons = totalDurableCdrTons + totalNatureRemovalTons;
  const totalCreditsTons = totalRemovalsTons + totalAvoidanceOffsetTons;

  // Under SBTi Net-Zero Standard, only carbon removals neutralize residual emissions (avoidance = BVCM only)
  const netEmissions2030Tons = projectedTotal - totalRemovalsTons;
  const netEmissionsWithOffsetsTons = projectedTotal - totalCreditsTons;

  const totalAnnualCreditCostUsd = creditResults.reduce((sum, r) => sum + r.annualCostUsd, 0);
  const weightedCreditCostPerTon =
    totalCreditsTons > 0 ? totalAnnualCreditCostUsd / totalCreditsTons : 0;
  const durableCdrShareOfRemovalsPct =
    totalRemovalsTons > 0 ? (totalDurableCdrTons / totalRemovalsTons) * 100 : 0;
  const removalCoverageOfResidualPct =
    projectedTotal > 0 ? (totalRemovalsTons / projectedTotal) * 100 : 0;
  const isNetZero = netEmissions2030Tons <= 0;
  const isCarbonNegative = netEmissions2030Tons < -1000;

  // 2025 -> 2035 Trajectory (S-curve adoption reaching full modeled abatement by 2030, continuing modest progress to 2035)
  const startYear = 2025;
  const endYear = 2035;
  const trajectory: TrajectoryPoint[] = [];
  for (let year = startYear; year <= endYear; year++) {
    const t = year - startYear;
    const bauTons = baselineTotal * Math.pow(1 + company.bauAnnualGrowthPct / 100, t);

    // Smooth S-curve ramp from 0 in 2025 to 1.0 in 2030, then 1.12 by 2035
    let ramp = 0;
    if (year <= 2030) {
      const progress = t / 5;
      ramp = progress * progress * (3 - 2 * progress); // smoothstep
    } else {
      ramp = 1 + ((year - 2030) / 5) * 0.12;
    }

    const pathwayTons = Math.max(
      baselineTotal * 0.05,
      baselineTotal - totalAbatedTons * ramp + (bauTons - baselineTotal) * (1 - Math.min(1, ramp * 0.85))
    );

    // Removals ramp up slightly later (back-loaded curve reaching 100% of modeled 2030 CDR in 2030, 125% by 2035)
    const removalRamp = year <= 2030 ? Math.pow(t / 5, 1.6) : 1 + ((year - 2030) / 5) * 0.25;
    const netPathwayTons = pathwayTons - totalRemovalsTons * removalRamp;

    // Linear target glidepath from baseline (2025) to target2030 (2030), then toward 90% net-zero by 2035
    let targetTons: number;
    if (year <= 2030) {
      targetTons = baselineTotal - ((baselineTotal - target2030Tons) * t) / 5;
    } else {
      const target2035 = baselineTotal * 0.15;
      targetTons = target2030Tons - ((target2030Tons - target2035) * (year - 2030)) / 5;
    }

    trajectory.push({
      year,
      bauMt: Number((bauTons / 1_000_000).toFixed(2)),
      pathwayMt: Number((pathwayTons / 1_000_000).toFixed(2)),
      netPathwayMt: Number((netPathwayTons / 1_000_000).toFixed(2)),
      targetMt: Number((targetTons / 1_000_000).toFixed(2)),
    });
  }

  return {
    accountingBasis,
    baselineScope1,
    baselineScope2,
    baselineScope3,
    baselineTotal,
    projectedScope1,
    projectedScope2,
    projectedScope3,
    projectedTotal,
    totalAbatedTons,
    reductionPct,
    target2030Tons,
    gapToTargetTons,
    meetsTarget,
    totalAnnualAbatementCostUsd,
    weightedAvgCostPerTon,
    carbonIntensityBaseline,
    carbonIntensityProjected,
    carbonTaxBaselineUsd,
    carbonTaxProjectedUsd,
    carbonTaxSavingsUsd,
    leverResults,
    maccData,
    scope3Breakdown,
    trajectory,
    creditResults,
    totalDurableCdrTons,
    totalNatureRemovalTons,
    totalAvoidanceOffsetTons,
    totalRemovalsTons,
    totalCreditsTons,
    netEmissions2030Tons,
    netEmissionsWithOffsetsTons,
    totalAnnualCreditCostUsd,
    weightedCreditCostPerTon,
    durableCdrShareOfRemovalsPct,
    removalCoverageOfResidualPct,
    isNetZero,
    isCarbonNegative,
  };
}

export function formatMt(tons: number): string {
  const abs = Math.abs(tons);
  if (abs < 0.5) {
    return "0 t";
  }
  const sign = tons < 0 ? "-" : "";
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(2)} Mt`;
  }
  if (abs >= 1_000) {
    return `${sign}${(abs / 1_000).toFixed(1)} kt`;
  }
  return `${sign}${Math.round(abs).toLocaleString()} t`;
}

export function formatUsd(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  }
  if (abs >= 1_000_000) {
    return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}$${(abs / 1_000).toFixed(0)}k`;
  }
  return `${sign}$${Math.round(abs)}`;
}

export function generateScenarioCsv(
  company: CompanyESGProfile,
  summary: SimulationSummary,
  internalCarbonPriceUsd: number
): string {
  const rows: string[][] = [
    ["ESG Decarbonization Scenario Export", company.name, company.reportingYear],
    ["Scope 2 Accounting Basis", summary.accountingBasis === "market" ? "Market-Based" : "Location-Based", ""],
    ["Internal Carbon Price ($/tCO2e)", String(internalCarbonPriceUsd), ""],
    [],
    ["Metric", "Baseline (tCO2e)", "Simulated 2030 (tCO2e)", "Change (%)"],
    [
      "Scope 1",
      String(Math.round(summary.baselineScope1)),
      String(Math.round(summary.projectedScope1)),
      `${(((summary.projectedScope1 - summary.baselineScope1) / Math.max(1, summary.baselineScope1)) * 100).toFixed(1)}%`,
    ],
    [
      "Scope 2",
      String(Math.round(summary.baselineScope2)),
      String(Math.round(summary.projectedScope2)),
      `${(((summary.projectedScope2 - summary.baselineScope2) / Math.max(1, summary.baselineScope2)) * 100).toFixed(1)}%`,
    ],
    [
      "Scope 3",
      String(Math.round(summary.baselineScope3)),
      String(Math.round(summary.projectedScope3)),
      `${(((summary.projectedScope3 - summary.baselineScope3) / Math.max(1, summary.baselineScope3)) * 100).toFixed(1)}%`,
    ],
    [
      "Total Gross Footprint",
      String(Math.round(summary.baselineTotal)),
      String(Math.round(summary.projectedTotal)),
      `-${summary.reductionPct.toFixed(1)}%`,
    ],
    [
      "Carbon Removals (CDR - Durable + Nature)",
      "0",
      String(-Math.round(summary.totalRemovalsTons)),
      `${summary.removalCoverageOfResidualPct.toFixed(1)}% of residual`,
    ],
    [
      "Net 2030 Footprint (After Removals)",
      String(Math.round(summary.baselineTotal)),
      String(Math.round(summary.netEmissions2030Tons)),
      summary.isCarbonNegative ? "Carbon Negative" : summary.isNetZero ? "Net Zero" : "Residual Positive",
    ],
    [
      "Avoidance Offsets (BVCM - Separate from SBTi Net-Zero)",
      "0",
      String(Math.round(summary.totalAvoidanceOffsetTons)),
      "BVCM Only",
    ],
    [],
    ["Lever Name", "Target Scope", "Adoption (%)", "Abated (tCO2e)", "Cost ($/tCO2e)", "Annualized Cost ($ USD)"],
    ...summary.leverResults.map((r) => [
      `"${r.lever.name}"`,
      r.lever.targetScope.toUpperCase(),
      String(r.adoptionPct),
      String(Math.round(r.abatedTons)),
      String(r.lever.costPerTonUsd),
      String(Math.round(r.annualCostUsd)),
    ]),
    [],
    [
      "CDR / Offset Pathway",
      "Category",
      "Residual Coverage (%)",
      "Volume (tCO2e)",
      "Price ($/tCO2e)",
      "Annual Spend ($ USD)",
    ],
    ...summary.creditResults.map((c) => [
      `"${c.pathway.name}"`,
      `"${c.pathway.categoryLabel}"`,
      String(c.coveragePct),
      String(Math.round(c.tons)),
      String(c.pathway.costPerTonUsd),
      String(Math.round(c.annualCostUsd)),
    ]),
  ];

  return rows.map((row) => row.join(",")).join("\n");
}
