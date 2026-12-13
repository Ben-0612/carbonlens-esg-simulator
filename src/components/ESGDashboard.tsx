"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Building2,
  CheckCircle2,
  Download,
  Leaf,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  TrendingDown,
} from "lucide-react";
import {
  COMPANY_PROFILES,
  CompanyESGProfile,
  createCustomCompanyProfile,
} from "@/data/esgData";
import {
  AccountingBasis,
  formatMt,
  formatUsd,
  generateScenarioCsv,
  runSimulation,
} from "@/lib/simulator";
import ChartsPanel from "@/components/ChartsPanel";
import CarbonCreditsPanel from "@/components/CarbonCreditsPanel";
import MethodologyDrawer from "@/components/MethodologyDrawer";

export default function ESGDashboard() {
  const [selectedId, setSelectedId] = useState<string>("starbucks");
  const [accountingBasis, setAccountingBasis] = useState<AccountingBasis>("market");
  const [internalCarbonPrice, setInternalCarbonPrice] = useState<number>(85);
  const [isMethodologyOpen, setIsMethodologyOpen] = useState<boolean>(false);

  // Custom company state
  const [customInputs, setCustomInputs] = useState({
    name: "Apex Manufacturing Group",
    revenueBillionUsd: 4.5,
    scope1: 185000,
    scope2MarketBased: 95000,
    scope2LocationBased: 240000,
    scope3SupplyChain: 1850000,
    scope3OperationsAndLogistics: 620000,
  });

  const activeCompany: CompanyESGProfile = useMemo(() => {
    if (selectedId === "custom") {
      return createCustomCompanyProfile(customInputs);
    }
    return COMPANY_PROFILES.find((c) => c.id === selectedId) ?? COMPANY_PROFILES[0];
  }, [selectedId, customInputs]);

  // Adoption sliders keyed by lever.id
  const [adoptionByLever, setAdoptionByLever] = useState<Record<string, number>>({});

  // Carbon removal / offset sliders keyed by pathway.id (% of residual 2030 emissions)
  const [creditCoverageByPathway, setCreditCoverageByPathway] = useState<Record<string, number>>({});

  const summary = useMemo(
    () =>
      runSimulation(
        activeCompany,
        adoptionByLever,
        accountingBasis,
        internalCarbonPrice,
        creditCoverageByPathway
      ),
    [activeCompany, adoptionByLever, accountingBasis, internalCarbonPrice, creditCoverageByPathway]
  );

  const handleSliderChange = (leverId: string, value: number) => {
    setAdoptionByLever((prev) => ({ ...prev, [leverId]: value }));
  };

  const handleCreditCoverageChange = (pathwayId: string, pct: number) => {
    setCreditCoverageByPathway((prev) => ({ ...prev, [pathwayId]: pct }));
  };

  const handleApplyCreditPreset = (preset: "oxford_net_zero" | "carbon_negative" | "clear") => {
    if (preset === "oxford_net_zero") {
      setCreditCoverageByPathway({
        "cdr-daccs": 10,
        "cdr-erw": 15,
        "cdr-biochar": 35,
        "cdr-arr": 40,
        "offset-avoidance": 0,
      });
    } else if (preset === "carbon_negative") {
      setCreditCoverageByPathway({
        "cdr-daccs": 15,
        "cdr-erw": 20,
        "cdr-biochar": 40,
        "cdr-arr": 35,
        "offset-avoidance": 0,
      });
    } else {
      setCreditCoverageByPathway({
        "cdr-daccs": 0,
        "cdr-erw": 0,
        "cdr-biochar": 0,
        "cdr-arr": 0,
        "offset-avoidance": 0,
      });
    }
  };

  const handleResetLevers = () => {
    const resetMap: Record<string, number> = { ...adoptionByLever };
    for (const lever of activeCompany.levers) {
      resetMap[lever.id] = lever.defaultAdoption;
    }
    setAdoptionByLever(resetMap);
  };

  const handleMaxAmbition = () => {
    const maxMap: Record<string, number> = { ...adoptionByLever };
    for (const lever of activeCompany.levers) {
      maxMap[lever.id] = 100;
    }
    setAdoptionByLever(maxMap);
  };

  const handleExportCsv = () => {
    const csv = generateScenarioCsv(activeCompany, summary, internalCarbonPrice);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${activeCompany.id}-esg-scenario-2030.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#f8faf9] text-slate-900">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-slate-900">CarbonLens ESG</h1>
                <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  GHG Protocol Scope 1–3
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Corporate Decarbonization & Net-Zero 2030 Pathway Simulator
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 no-print">
            <button
              onClick={() => setIsMethodologyOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Methodology</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print ESG Brief</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Company Selector + Accounting Controls Bar */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Company Pills */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Select Published Sustainability Report
              </span>
              <div className="flex flex-wrap gap-2">
                {COMPANY_PROFILES.map((c) => {
                  const active = selectedId === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setSelectedId(c.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition border flex items-center gap-2 ${
                        active
                          ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5 opacity-80" />
                      <span>{c.name.split(" ")[0]}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                          active ? "bg-white/15 text-slate-200" : "bg-slate-200/70 text-slate-600"
                        }`}
                      >
                        {c.reportingYear}
                      </span>
                    </button>
                  );
                })}
                <button
                  onClick={() => setSelectedId("custom")}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition border flex items-center gap-2 ${
                    selectedId === "custom"
                      ? "bg-emerald-700 text-white border-emerald-700 shadow-xs"
                      : "bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100/70"
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Custom Company</span>
                </button>
              </div>
            </div>

            {/* Scope 2 Accounting Toggle & Carbon Price */}
            <div className="flex flex-wrap items-center gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
              <div className="space-y-1">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Scope 2 Basis
                </span>
                <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/70">
                  <button
                    onClick={() => setAccountingBasis("market")}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                      accountingBasis === "market"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Market-Based
                  </button>
                  <button
                    onClick={() => setAccountingBasis("location")}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                      accountingBasis === "location"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Location-Based
                  </button>
                </div>
              </div>

              <div className="space-y-1 min-w-[190px]">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold uppercase tracking-wider text-slate-400">
                    Carbon Price Stress Test
                  </span>
                  <span className="font-bold text-slate-900">${internalCarbonPrice}/t</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={200}
                  step={5}
                  value={internalCarbonPrice}
                  onChange={(e) => setInternalCarbonPrice(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Custom Company Inputs */}
          {selectedId === "custom" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-200/80">
              <label className="text-xs space-y-1">
                <span className="font-medium text-slate-600">Company Name</span>
                <input
                  type="text"
                  value={customInputs.name}
                  onChange={(e) => setCustomInputs((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="font-medium text-slate-600">Scope 1 (tCO₂e)</span>
                <input
                  type="number"
                  min={0}
                  value={customInputs.scope1}
                  onChange={(e) => setCustomInputs((p) => ({ ...p, scope1: Number(e.target.value) }))}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="font-medium text-slate-600">Scope 2 Market-Based (tCO₂e)</span>
                <input
                  type="number"
                  min={0}
                  value={customInputs.scope2MarketBased}
                  onChange={(e) =>
                    setCustomInputs((p) => ({ ...p, scope2MarketBased: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="font-medium text-slate-600">Scope 3 Supply Chain (tCO₂e)</span>
                <input
                  type="number"
                  min={0}
                  value={customInputs.scope3SupplyChain}
                  onChange={(e) =>
                    setCustomInputs((p) => ({ ...p, scope3SupplyChain: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </label>
            </div>
          )}

          {/* Analyst Insight Callout */}
          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 px-4 py-3 flex items-start gap-3">
            <TrendingDown className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
            <div className="text-xs text-emerald-950 leading-relaxed">
              <span className="font-semibold">
                {activeCompany.name} ({activeCompany.ticker}) — {activeCompany.sector}:
              </span>{" "}
              {activeCompany.keyInsight}
            </div>
          </div>
        </section>

        {/* Executive KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1: Baseline */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-1.5">
            <p className="text-xs font-medium text-slate-500">
              Baseline Footprint ({activeCompany.reportingYear})
            </p>
            <p className="text-2xl font-bold text-slate-900">{formatMt(summary.baselineTotal)}CO₂e</p>
            <p className="text-[11px] text-slate-500">
              S1: {formatMt(summary.baselineScope1)} · S2: {formatMt(summary.baselineScope2)} · S3:{" "}
              {formatMt(summary.baselineScope3)}
            </p>
          </div>

          {/* KPI 2: Projected 2030 & Net After CDR */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Simulated 2030 Footprint</p>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                -{summary.reductionPct.toFixed(1)}% gross
              </span>
            </div>
            <p className="text-2xl font-bold text-emerald-700">
              {formatMt(summary.projectedTotal)}CO₂e
            </p>
            <p className="text-[11px] text-slate-500">
              {summary.totalRemovalsTons > 0 ? (
                <>
                  Net after CDR:{" "}
                  <strong className="text-sky-700">{formatMt(summary.netEmissions2030Tons)}CO₂e</strong>{" "}
                  ({summary.removalCoverageOfResidualPct.toFixed(0)}% neutralized)
                </>
              ) : (
                <>
                  Abated: <strong className="text-slate-700">{formatMt(summary.totalAbatedTons)}CO₂e</strong>{" "}
                  ({summary.carbonIntensityProjected.toFixed(1)} t/$M rev)
                </>
              )}
            </p>
          </div>

          {/* KPI 3: 2030 Target Gap */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">2030 Target Status</p>
              {summary.meetsTarget ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-500" />
              )}
            </div>
            <p
              className={`text-2xl font-bold ${
                summary.meetsTarget ? "text-emerald-700" : "text-amber-600"
              }`}
            >
              {summary.meetsTarget
                ? "Target Met"
                : `${formatMt(summary.gapToTargetTons)} Gap`}
            </p>
            <p className="text-[11px] text-slate-500">
              Target ceiling: {formatMt(summary.target2030Tons)}CO₂e (-
              {activeCompany.targetReductionPctVsCurrent.toFixed(0)}%)
            </p>
          </div>

          {/* KPI 4: Economics & Carbon Price Exposure */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-1.5">
            <p className="text-xs font-medium text-slate-500">
              Weighted Abatement Cost & Carbon Risk
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {summary.weightedAvgCostPerTon >= 0 ? "$" : "-$"}
              {Math.abs(summary.weightedAvgCostPerTon).toFixed(0)}
              <span className="text-sm font-medium text-slate-500">/tCO₂e</span>
            </p>
            <p className="text-[11px] text-slate-500">
              Carbon tax avoided (@${internalCarbonPrice}/t):{" "}
              <strong className="text-emerald-700">{formatUsd(summary.carbonTaxSavingsUsd)}/yr</strong>
            </p>
          </div>
        </section>

        {/* Main 2-Column Workspace: Left = Levers, Right = Charts */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Interactive Decarbonization Levers */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Decarbonization Levers</h2>
                <p className="text-xs text-slate-500">
                  Adjust 2030 deployment intensity (0–100%)
                </p>
              </div>
              <div className="flex items-center gap-1.5 no-print">
                <button
                  onClick={handleMaxAmbition}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
                >
                  Max 100%
                </button>
                <button
                  onClick={handleResetLevers}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition"
                  title="Reset to default scenario"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {summary.leverResults.map(({ lever, adoptionPct, abatedTons }) => (
                <div
                  key={lever.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-2 hover:border-emerald-300/80 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-slate-200/80 text-slate-700">
                          {lever.targetScope.toUpperCase()}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                            lever.costPerTonUsd < 0
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-50 text-amber-800 border border-amber-200/60"
                          }`}
                        >
                          {lever.costPerTonUsd < 0
                            ? `Saves $${Math.abs(lever.costPerTonUsd)}/t`
                            : `$${lever.costPerTonUsd}/t`}
                        </span>
                      </div>
                      <h3 className="text-xs font-semibold text-slate-900 leading-snug pt-0.5">
                        {lever.name}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-bold text-emerald-700">{adoptionPct}%</span>
                      <p className="text-[10px] text-slate-500">-{formatMt(abatedTons)}</p>
                    </div>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={adoptionPct}
                    onChange={(e) => handleSliderChange(lever.id, Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />

                  <p className="text-[11px] text-slate-500 leading-relaxed">{lever.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Charts & Visual Analytics */}
          <div className="lg:col-span-7">
            <ChartsPanel summary={summary} companyName={activeCompany.name} />
          </div>
        </section>

        {/* Carbon Removals (CDR) & Offsets Module */}
        <CarbonCreditsPanel
          summary={summary}
          onCoverageChange={handleCreditCoverageChange}
          onApplyPreset={handleApplyCreditPreset}
        />

        {/* Footer */}
        <footer className="text-center text-xs text-slate-400 py-4 border-t border-slate-200/70">
          Built with Next.js, Tailwind CSS & Recharts · Aligned with the GHG Protocol Corporate Standard & SBTi
          1.5°C Framework · Data sourced from published {activeCompany.reportTitle}.
        </footer>
      </main>

      <MethodologyDrawer
        isOpen={isMethodologyOpen}
        onClose={() => setIsMethodologyOpen(false)}
        company={activeCompany}
      />
    </div>
  );
}
