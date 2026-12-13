export type ScopeKey = "scope1" | "scope2" | "scope3";

export type CreditCategory = "durable_cdr" | "nature_removal" | "avoidance_offset";

export interface CarbonCreditPathway {
  id: string;
  name: string;
  shortName: string;
  category: CreditCategory;
  categoryLabel: string;
  durabilityLabel: string;
  costPerTonUsd: number;
  sbtiNeutralizationEligible: boolean;
  defaultCoveragePct: number; // % of residual 2030 emissions
  description: string;
  basis: string;
}

export const CARBON_CREDIT_PATHWAYS: CarbonCreditPathway[] = [
  {
    id: "cdr-daccs",
    name: "Direct Air Capture & Storage (DACCS)",
    shortName: "DACCS",
    category: "durable_cdr",
    categoryLabel: "Durable Tech CDR",
    durabilityLabel: "1,000+ yr storage",
    costPerTonUsd: 450,
    sbtiNeutralizationEligible: true,
    defaultCoveragePct: 0,
    description:
      "Engineered chemical capture of ambient CO₂ with permanent geological mineralization (e.g., Climeworks / 1PointFive).",
    basis: "IEA Direct Air Capture 2024 & Frontier Climate offtake benchmarks ($350–$600/t).",
  },
  {
    id: "cdr-erw",
    name: "Enhanced Rock Weathering (ERW)",
    shortName: "Enhanced Weathering",
    category: "durable_cdr",
    categoryLabel: "Durable Mineral CDR",
    durabilityLabel: "1,000+ yr storage",
    costPerTonUsd: 185,
    sbtiNeutralizationEligible: true,
    defaultCoveragePct: 0,
    description:
      "Spreading crushed silicate/basalt rock on croplands to accelerate natural bicarbonate carbon mineralization.",
    basis: "CDR.fyi & Frontier offtake market averages ($150–$230/tCO₂e).",
  },
  {
    id: "cdr-biochar",
    name: "Biochar Carbon Removal (BCR)",
    shortName: "Biochar CDR",
    category: "durable_cdr",
    categoryLabel: "Durable Biogenic CDR",
    durabilityLabel: "100–500 yr storage",
    costPerTonUsd: 145,
    sbtiNeutralizationEligible: true,
    defaultCoveragePct: 5,
    description:
      "Pyrolysis of agricultural/forestry waste biomass into recalcitrant carbon locked in soils (Puro.earth / Isometric verified).",
    basis: "CDR.fyi 2024–2025 delivered biochar credit pricing ($120–$180/tCO₂e).",
  },
  {
    id: "cdr-arr",
    name: "Afforestation & Reforestation (ARR)",
    shortName: "Reforestation (ARR)",
    category: "nature_removal",
    categoryLabel: "Nature-Based Removal",
    durabilityLabel: "30–100 yr (reversal risk)",
    costPerTonUsd: 35,
    sbtiNeutralizationEligible: false,
    defaultCoveragePct: 10,
    description:
      "High-integrity native tree planting and mangrove restoration; removes CO₂ but carries wildfire/permanence risk.",
    basis: "Ecosystem Marketplace & Sylvester high-integrity ARR benchmarks ($25–$50/t).",
  },
  {
    id: "offset-avoidance",
    name: "Avoidance Credits (REDD+ / Clean Energy BVCM)",
    shortName: "Avoidance (BVCM)",
    category: "avoidance_offset",
    categoryLabel: "Avoidance Offset (BVCM)",
    durabilityLabel: "Avoidance only",
    costPerTonUsd: 18,
    sbtiNeutralizationEligible: false,
    defaultCoveragePct: 0,
    description:
      "Avoided deforestation or clean cookstove credits. Valuable for Beyond Value Chain Mitigation (BVCM), but cannot neutralize residual emissions under SBTi.",
    basis: "ICVCM Core Carbon Principles (CCP) high-integrity avoidance market pricing ($12–$25/t).",
  },
];

export interface Scope3Category {
  id: string;
  name: string;
  ghgCategory: string;
  emissions: number; // metric tons CO2e (tCO2e)
}

export interface DecarbonizationLever {
  id: string;
  name: string;
  description: string;
  targetScope: ScopeKey;
  targetCategoryId?: string; // if targeting a specific Scope 3 category
  maxReductionPct: number; // max realistic % reduction of the targeted pool at 100% slider
  costPerTonUsd: number; // $/tCO2e (negative = net cost savings over lifecycle)
  defaultAdoption: number; // 0-100 default slider value
  timeframe: "Near-term (2025-2027)" | "Mid-term (2027-2030)" | "Long-term (2030+)";
  confidence: "High" | "Medium" | "Emerging";
  engineeringBasis: string;
}

export interface CompanyESGProfile {
  id: string;
  name: string;
  ticker: string;
  sector: string;
  reportingYear: string;
  reportTitle: string;
  reportUrl: string;
  baselineYear: number;
  baselineYearEmissions: number; // tCO2e in corporate baseline year
  targetYear: number;
  targetDescription: string;
  targetReductionPctVsCurrent: number; // % reduction required from current footprint to hit 2030 target
  bauAnnualGrowthPct: number; // projected annual BAU emissions growth without action
  revenueBillionUsd: number; // for carbon intensity (tCO2e / $M revenue)
  scope1: number; // tCO2e
  scope2MarketBased: number; // tCO2e
  scope2LocationBased: number; // tCO2e
  scope3Categories: Scope3Category[];
  keyInsight: string;
  levers: DecarbonizationLever[];
}

export const COMPANY_PROFILES: CompanyESGProfile[] = [
  {
    id: "starbucks",
    name: "Starbucks Corporation",
    ticker: "NASDAQ: SBUX",
    sector: "Food & Beverage / Retail",
    reportingYear: "FY2025",
    reportTitle: "Starbucks FY2025 Global Impact Report",
    reportUrl: "https://about.starbucks.com/global-impact-report/",
    baselineYear: 2019,
    baselineYearEmissions: 12650000,
    targetYear: 2030,
    targetDescription: "50% absolute reduction in Scope 1, 2, and 3 GHG emissions by 2030 (vs. FY19 baseline)",
    targetReductionPctVsCurrent: 53.1,
    bauAnnualGrowthPct: 2.1,
    revenueBillionUsd: 36.2,
    scope1: 382447,
    scope2MarketBased: 173537,
    scope2LocationBased: 859842,
    scope3Categories: [
      {
        id: "sbux-cat1",
        name: "Purchased Goods & Services (Dairy, Coffee, Food & LUC)",
        ghgCategory: "Cat 1",
        emissions: 7317622,
      },
      {
        id: "sbux-cat14",
        name: "Franchises (Licensed Stores)",
        ghgCategory: "Cat 14",
        emissions: 1864232,
      },
      {
        id: "sbux-transport",
        name: "Upstream & Downstream Transportation",
        ghgCategory: "Cat 4 & 9",
        emissions: 1075446,
      },
      {
        id: "sbux-processing",
        name: "Processing, Waste & End-of-Life of Packaging",
        ghgCategory: "Cat 5, 10 & 12",
        emissions: 1039562,
      },
      {
        id: "sbux-other",
        name: "Capital Goods, Fuel/Energy & Investments",
        ghgCategory: "Cat 2, 3 & 15",
        emissions: 1643061,
      },
    ],
    keyInsight:
      "Scope 3 represents 95.9% of Starbucks' total footprint. Dairy and agricultural land-use change inside Category 1 alone exceed 7.3 MtCO2e—meaning operational Scope 1–2 cuts cannot meet the 2030 target without supply-chain dietary and farming interventions.",
    levers: [
      {
        id: "sbux-dairy",
        name: "Plant-Based Dairy Shift & Methane Feed Additives",
        description:
          "Expand default plant-based milk offerings and deploy enteric methane-reducing feed additives across dairy suppliers.",
        targetScope: "scope3",
        targetCategoryId: "sbux-cat1",
        maxReductionPct: 38,
        costPerTonUsd: 24,
        defaultAdoption: 45,
        timeframe: "Mid-term (2027-2030)",
        confidence: "Medium",
        engineeringBasis: "FAO & McKinsey dairy abatement curves (~30–45% dairy footprint reduction potential).",
      },
      {
        id: "sbux-regen-coffee",
        name: "Regenerative Coffee Agronomy & Zero-Deforestation",
        description:
          "Shade-grown agroforestry, precision fertilizer management, and deforestation-free sourcing across coffee origins.",
        targetScope: "scope3",
        targetCategoryId: "sbux-cat1",
        maxReductionPct: 18,
        costPerTonUsd: 35,
        defaultAdoption: 35,
        timeframe: "Mid-term (2027-2030)",
        confidence: "Medium",
        engineeringBasis: "IPCC AFOLU land-use change & soil carbon mitigation pathways.",
      },
      {
        id: "sbux-franchise-re",
        name: "Licensed Store (Franchise) Clean Energy Mandate",
        description:
          "Co-fund renewable electricity procurement and high-efficiency HVAC/refrigeration across licensed global stores.",
        targetScope: "scope3",
        targetCategoryId: "sbux-cat14",
        maxReductionPct: 60,
        costPerTonUsd: -12,
        defaultAdoption: 50,
        timeframe: "Near-term (2025-2027)",
        confidence: "High",
        engineeringBasis: "Net negative lifecycle cost from LED, heat-pump, and solar PPA utility savings.",
      },
      {
        id: "sbux-store-electrification",
        name: "Company-Operated Store Electrification & Roastery Efficiency",
        description:
          "Replace natural gas heating and roaster burners with electric heat pumps and biogas/electric thermal systems.",
        targetScope: "scope1",
        maxReductionPct: 65,
        costPerTonUsd: 42,
        defaultAdoption: 40,
        timeframe: "Mid-term (2027-2030)",
        confidence: "High",
        engineeringBasis: "Commercial building electrification benchmarks (NREL / IEA).",
      },
      {
        id: "sbux-scope2-ppa",
        name: "100% Additional Renewable Electricity PPAs",
        description:
          "Close remaining Scope 2 market-based gap across international company-operated stores via bundled VPPA/RECs.",
        targetScope: "scope2",
        maxReductionPct: 90,
        costPerTonUsd: 8,
        defaultAdoption: 75,
        timeframe: "Near-term (2025-2027)",
        confidence: "High",
        engineeringBasis: "Utility-scale solar/wind PPA green premium benchmarks.",
      },
      {
        id: "sbux-circular-pack",
        name: "Reusable Cup Infrastructure & Packaging Circularity",
        description:
          "Shift cold beverages to returnable/reusable cups and high-recycled-content compostable packaging.",
        targetScope: "scope3",
        targetCategoryId: "sbux-processing",
        maxReductionPct: 45,
        costPerTonUsd: -18,
        defaultAdoption: 35,
        timeframe: "Near-term (2025-2027)",
        confidence: "Medium",
        engineeringBasis: "Packaging material cost avoidance after reuse return-rate threshold (>5 uses).",
      },
      {
        id: "sbux-freight",
        name: "Low-Carbon Maritime & EV Regional Distribution",
        description:
          "Transition green coffee shipping to green methanol vessels and regional store deliveries to electric trucks.",
        targetScope: "scope3",
        targetCategoryId: "sbux-transport",
        maxReductionPct: 48,
        costPerTonUsd: 78,
        defaultAdoption: 30,
        timeframe: "Long-term (2030+)",
        confidence: "Emerging",
        engineeringBasis: "IEA Global EV Outlook & IMO green corridor shipping cost estimates.",
      },
    ],
  },
  {
    id: "microsoft",
    name: "Microsoft Corporation",
    ticker: "NASDAQ: MSFT",
    sector: "Cloud & Enterprise Technology",
    reportingYear: "FY2024",
    reportTitle: "Microsoft 2025 Environmental Sustainability Report (FY24 Data)",
    reportUrl: "https://www.microsoft.com/en-us/corporate-responsibility/sustainability/report",
    baselineYear: 2020,
    baselineYearEmissions: 12040000,
    targetYear: 2030,
    targetDescription: "Carbon Negative by 2030 (reduce Scope 1–3 by >50% + remove remaining emissions)",
    targetReductionPctVsCurrent: 60.0,
    bauAnnualGrowthPct: 6.5,
    revenueBillionUsd: 245.1,
    scope1: 143510,
    scope2MarketBased: 259090,
    scope2LocationBased: 9955368,
    scope3Categories: [
      {
        id: "msft-capital",
        name: "Capital Goods (Data Center Construction: Concrete, Steel, GPUs)",
        ghgCategory: "Cat 2",
        emissions: 6250000,
      },
      {
        id: "msft-purchased",
        name: "Purchased Goods & Cloud Hardware Supply Chain",
        ghgCategory: "Cat 1",
        emissions: 4600000,
      },
      {
        id: "msft-use",
        name: "Use of Sold Products (Devices, Consoles, Software Grid Load)",
        ghgCategory: "Cat 11",
        emissions: 2450000,
      },
      {
        id: "msft-other",
        name: "Fuel/Energy, Transport, Travel & End-of-Life",
        ghgCategory: "Cat 3, 4, 6 & 12",
        emissions: 1154000,
      },
    ],
    keyInsight:
      "Microsoft's total footprint rose 23.4% vs. FY2020 due to AI data center buildout. Notice the huge spread between Scope 2 Market-Based (0.26 Mt) and Location-Based (9.96 Mt) emissions—toggling accounting basis above reveals the true grid decarbonization challenge.",
    levers: [
      {
        id: "msft-lowcarbon-materials",
        name: "Low-Carbon Concrete, Green Steel & Modular Data Centers",
        description:
          "Mandate calcined-clay cement, EAF green steel, and timber/modular shells across new AI data center campuses.",
        targetScope: "scope3",
        targetCategoryId: "msft-capital",
        maxReductionPct: 45,
        costPerTonUsd: 85,
        defaultAdoption: 40,
        timeframe: "Mid-term (2027-2030)",
        confidence: "Medium",
        engineeringBasis: "RMI & Mission Possible Partnership green steel/cement abatement cost benchmarks.",
      },
      {
        id: "msft-supplier-re",
        name: "100% Zero-Carbon Electricity Mandate for Tier-1 Suppliers",
        description:
          "Require semiconductor, server, and cooling equipment suppliers to transition fabrication to verified clean energy.",
        targetScope: "scope3",
        targetCategoryId: "msft-purchased",
        maxReductionPct: 55,
        costPerTonUsd: 18,
        defaultAdoption: 55,
        timeframe: "Mid-term (2027-2030)",
        confidence: "High",
        engineeringBasis: "Corporate supply-chain PPA aggregation programs (e.g., Energize / Supplier Clean Energy).",
      },
      {
        id: "msft-247-cfe",
        name: "24/7 Carbon-Free Energy & Grid-Scale Storage",
        description:
          "Match hourly data center power demand with nuclear, geothermal, and battery-backed renewables rather than annual RECs.",
        targetScope: "scope2",
        maxReductionPct: 88,
        costPerTonUsd: 32,
        defaultAdoption: 65,
        timeframe: "Mid-term (2027-2030)",
        confidence: "High",
        engineeringBasis: "Princeton ZERO Lab 24/7 CFE hourly matching cost curves.",
      },
      {
        id: "msft-silicon-eff",
        name: "AI Chip Efficiency & Circular Server Reuse",
        description:
          "Extend server lifetimes from 4 to 6+ years and deploy custom high-efficiency silicon and liquid cooling.",
        targetScope: "scope3",
        targetCategoryId: "msft-capital",
        maxReductionPct: 28,
        costPerTonUsd: -30,
        defaultAdoption: 50,
        timeframe: "Near-term (2025-2027)",
        confidence: "High",
        engineeringBasis: "Capex deferral and lower PUE cooling power yield net financial savings.",
      },
      {
        id: "msft-product-eff",
        name: "Carbon-Aware Software Updates & Device Power Modes",
        description:
          "Schedule Windows/Xbox updates during low-carbon grid windows and optimize standby power draw.",
        targetScope: "scope3",
        targetCategoryId: "msft-use",
        maxReductionPct: 35,
        costPerTonUsd: -8,
        defaultAdoption: 60,
        timeframe: "Near-term (2025-2027)",
        confidence: "High",
        engineeringBasis: "WattTime / Green Software Foundation carbon-aware scheduling estimates.",
      },
      {
        id: "msft-hvo-backup",
        name: "HVO Renewable Diesel & Hydrogen Backup Generators",
        description:
          "Replace petroleum diesel in data center backup generators with HVO biodiesel and green hydrogen fuel cells.",
        targetScope: "scope1",
        maxReductionPct: 75,
        costPerTonUsd: 110,
        defaultAdoption: 45,
        timeframe: "Mid-term (2027-2030)",
        confidence: "Medium",
        engineeringBasis: "Data center backup fuel switching cost assessments.",
      },
    ],
  },
  {
    id: "apple",
    name: "Apple Inc.",
    ticker: "NASDAQ: AAPL",
    sector: "Consumer Electronics",
    reportingYear: "FY2024/25",
    reportTitle: "Apple Environmental Progress Report (2025 Cycle)",
    reportUrl: "https://www.apple.com/environment/",
    baselineYear: 2015,
    baselineYearEmissions: 38400000,
    targetYear: 2030,
    targetDescription: "Carbon Neutral across entire value chain by 2030 (75% gross reduction vs. 2015 + high-quality removals)",
    targetReductionPctVsCurrent: 37.5,
    bauAnnualGrowthPct: 1.5,
    revenueBillionUsd: 391.0,
    scope1: 55200,
    scope2MarketBased: 1100,
    scope2LocationBased: 1210200,
    scope3Categories: [
      {
        id: "aapl-mfg",
        name: "Product Manufacturing (Supply Chain & Materials)",
        ghgCategory: "Cat 1",
        emissions: 8150000,
      },
      {
        id: "aapl-use",
        name: "Customer Product Use (Device Charging Electricity)",
        ghgCategory: "Cat 11",
        emissions: 4120000,
      },
      {
        id: "aapl-transport",
        name: "Product Transport & Distribution (Air vs. Ocean Freight)",
        ghgCategory: "Cat 4 & 9",
        emissions: 2370000,
      },
      {
        id: "aapl-corp",
        name: "Corporate Scope 3 (Travel, Commuting, Cloud & End-of-Life)",
        ghgCategory: "Cat 3, 6, 7 & 12",
        emissions: 560000,
      },
    ],
    keyInsight:
      "Apple has already cut gross emissions >60% from its 2015 peak (38.4 MtCO2e) and runs corporate facilities on 100% renewable electricity. The remaining 'hard-to-abate' challenge is smelting/semiconductor supply chains, air freight, and customer grid charging.",
    levers: [
      {
        id: "aapl-supplier-clean",
        name: "100% Supplier Clean Energy & Fluorinated Gas Abatement",
        description:
          "Transition remaining Tier-1/Tier-2 assembly and semiconductor fabs to 100% wind/solar and install F-gas abatement units.",
        targetScope: "scope3",
        targetCategoryId: "aapl-mfg",
        maxReductionPct: 48,
        costPerTonUsd: 22,
        defaultAdoption: 60,
        timeframe: "Near-term (2025-2027)",
        confidence: "High",
        engineeringBasis: "Apple Supplier Clean Energy Program & semiconductor F-gas scrubber benchmarks.",
      },
      {
        id: "aapl-recycled-metals",
        name: "100% Recycled Aluminum, Cobalt & Low-Carbon Smelting",
        description:
          "Scale closed-loop recycled aluminum enclosures and inert-anode smelting (ELYSIS) across all product lines.",
        targetScope: "scope3",
        targetCategoryId: "aapl-mfg",
        maxReductionPct: 24,
        costPerTonUsd: 48,
        defaultAdoption: 50,
        timeframe: "Mid-term (2027-2030)",
        confidence: "Medium",
        engineeringBasis: "International Aluminium Institute low-carbon primary & secondary smelting curves.",
      },
      {
        id: "aapl-ocean-freight",
        name: "Air-to-Ocean Freight Shift & SAF Aviation Blending",
        description:
          "Shift high-volume product launches from air cargo to ocean shipping and procure Sustainable Aviation Fuel (SAF).",
        targetScope: "scope3",
        targetCategoryId: "aapl-transport",
        maxReductionPct: 58,
        costPerTonUsd: -25,
        defaultAdoption: 55,
        timeframe: "Near-term (2025-2027)",
        confidence: "High",
        engineeringBasis: "Ocean freight is 90%+ lower carbon and significantly cheaper per ton-km than air cargo.",
      },
      {
        id: "aapl-clean-charging",
        name: "Clean Energy Charging & Customer Grid Renewables",
        description:
          "Match 100% of customer device charging electricity via utility-scale renewable investments and smart charging.",
        targetScope: "scope3",
        targetCategoryId: "aapl-use",
        maxReductionPct: 50,
        costPerTonUsd: 16,
        defaultAdoption: 45,
        timeframe: "Mid-term (2027-2030)",
        confidence: "High",
        engineeringBasis: "Grid-scale solar/wind virtual PPA procurement benchmarks.",
      },
      {
        id: "aapl-scope1-elec",
        name: "Corporate Fleet Electrification & Campus Heat Pumps",
        description:
          "Eliminate natural gas boilers and internal combustion fleet vehicles across global corporate campuses.",
        targetScope: "scope1",
        maxReductionPct: 80,
        costPerTonUsd: 38,
        defaultAdoption: 65,
        timeframe: "Near-term (2025-2027)",
        confidence: "High",
        engineeringBasis: "Commercial HVAC electrification & EV fleet total cost of ownership models.",
      },
    ],
  },
];

export function createCustomCompanyProfile(params: {
  name: string;
  revenueBillionUsd: number;
  scope1: number;
  scope2MarketBased: number;
  scope2LocationBased: number;
  scope3SupplyChain: number;
  scope3OperationsAndLogistics: number;
}): CompanyESGProfile {
  return {
    id: "custom",
    name: params.name || "Custom Enterprise",
    ticker: "CUSTOM MODEL",
    sector: "User-Defined Entity",
    reportingYear: "FY2025",
    reportTitle: "Custom User-Entered GHG Inventory",
    reportUrl: "https://ghgprotocol.org/corporate-standard",
    baselineYear: 2025,
    baselineYearEmissions:
      params.scope1 +
      params.scope2MarketBased +
      params.scope3SupplyChain +
      params.scope3OperationsAndLogistics,
    targetYear: 2030,
    targetDescription: "SBTi 1.5°C aligned benchmark: 42% absolute reduction across Scope 1–3 by 2030",
    targetReductionPctVsCurrent: 42.0,
    bauAnnualGrowthPct: 2.5,
    revenueBillionUsd: Math.max(0.01, params.revenueBillionUsd),
    scope1: params.scope1,
    scope2MarketBased: params.scope2MarketBased,
    scope2LocationBased: params.scope2LocationBased,
    scope3Categories: [
      {
        id: "custom-supply",
        name: "Upstream Supply Chain & Purchased Goods",
        ghgCategory: "Cat 1 & 2",
        emissions: params.scope3SupplyChain,
      },
      {
        id: "custom-ops",
        name: "Transport, Waste, Commuting & Product Lifecycle",
        ghgCategory: "Cat 4–12",
        emissions: params.scope3OperationsAndLogistics,
      },
    ],
    keyInsight:
      "Custom GHG Protocol inventory modeled against the SBTi 1.5°C near-term benchmark (42% reduction by 2030). Adjust levers below to test abatement feasibility and internal carbon price exposure.",
    levers: [
      {
        id: "custom-s1",
        name: "Fleet Electrification & Facility Heat Pumps",
        description: "Electrify direct fuel combustion in owned vehicles and building heating.",
        targetScope: "scope1",
        maxReductionPct: 70,
        costPerTonUsd: 35,
        defaultAdoption: 50,
        timeframe: "Near-term (2025-2027)",
        confidence: "High",
        engineeringBasis: "EPA/NREL commercial electrification benchmarks.",
      },
      {
        id: "custom-s2",
        name: "100% Renewable Electricity PPAs & LED/HVAC Efficiency",
        description: "Procure bundled renewable electricity and cut facility kWh load by 15%.",
        targetScope: "scope2",
        maxReductionPct: 90,
        costPerTonUsd: -10,
        defaultAdoption: 70,
        timeframe: "Near-term (2025-2027)",
        confidence: "High",
        engineeringBasis: "Energy efficiency + utility-scale renewable PPA net savings.",
      },
      {
        id: "custom-s3-supply",
        name: "Supplier Clean Energy & Low-Carbon Material Specs",
        description: "Engage top 80% of suppliers by spend to adopt renewable power and recycled inputs.",
        targetScope: "scope3",
        targetCategoryId: "custom-supply",
        maxReductionPct: 45,
        costPerTonUsd: 28,
        defaultAdoption: 45,
        timeframe: "Mid-term (2027-2030)",
        confidence: "Medium",
        engineeringBasis: "GHG Protocol Scope 3 supplier engagement benchmarks.",
      },
      {
        id: "custom-s3-logistics",
        name: "Logistics Optimization, Modal Shift & Waste Diversion",
        description: "Shift freight to rail/ocean, optimize routing, and divert operational waste from landfill.",
        targetScope: "scope3",
        targetCategoryId: "custom-ops",
        maxReductionPct: 40,
        costPerTonUsd: -15,
        defaultAdoption: 40,
        timeframe: "Near-term (2025-2027)",
        confidence: "High",
        engineeringBasis: "DEFRA freight conversion factors & landfill diversion cost avoidance.",
      },
    ],
  };
}
