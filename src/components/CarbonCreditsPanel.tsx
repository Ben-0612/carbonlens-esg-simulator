"use client";

import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trees,
} from "lucide-react";
import { SimulationSummary, formatMt, formatUsd } from "@/lib/simulator";

interface CarbonCreditsPanelProps {
  summary: SimulationSummary;
  onCoverageChange: (pathwayId: string, pct: number) => void;
  onApplyPreset: (preset: "oxford_net_zero" | "carbon_negative" | "clear") => void;
}

export default function CarbonCreditsPanel({
  summary,
  onCoverageChange,
  onApplyPreset,
}: CarbonCreditsPanelProps) {
  const durablePct = summary.durableCdrShareOfRemovalsPct;
  const durabilityStatus =
    summary.totalRemovalsTons <= 0
      ? { label: "No Removals Active", color: "bg-slate-100 text-slate-600" }
      : durablePct >= 50
      ? { label: "Oxford-Aligned High Durability", color: "bg-emerald-100 text-emerald-800" }
      : durablePct >= 20
      ? { label: "Transitioning Durability Mix", color: "bg-sky-100 text-sky-800" }
      : { label: "Low Durability (Reversal Risk)", color: "bg-amber-100 text-amber-800" };

  const badgeStyle = (category: string) => {
    if (category === "durable_cdr") {
      return "bg-sky-50 text-sky-800 border border-sky-200/80";
    }
    if (category === "nature_removal") {
      return "bg-emerald-50 text-emerald-800 border border-emerald-200/80";
    }
    return "bg-amber-50 text-amber-800 border border-amber-200/80";
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-5">
      {/* Header + Presets */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 border border-sky-200/70 flex items-center justify-center shrink-0">
            <Trees className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                Carbon Removals (CDR) & Offsets Portfolio
              </h2>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                SBTi Net-Zero & Oxford Principles
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Model permanent Carbon Dioxide Removal (CDR) to neutralize residual 2030 emissions, plus voluntary
              avoidance offsets (BVCM) tracked separately.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 no-print">
          <button
            onClick={() => onApplyPreset("oxford_net_zero")}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200/70 hover:bg-sky-100 transition"
          >
            <Sparkles className="w-3 h-3" />
            Oxford Net-Zero (100%)
          </button>
          <button
            onClick={() => onApplyPreset("carbon_negative")}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70 hover:bg-emerald-100 transition"
          >
            Carbon Negative (110%)
          </button>
          <button
            onClick={() => onApplyPreset("clear")}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition"
            title="Clear all carbon credits"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2-Column Content: Left = Pathway Sliders, Right = Net-Zero Balance & Guardrails */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sliders */}
        <div className="lg:col-span-7 space-y-3">
          {summary.creditResults.map(({ pathway, coveragePct, tons, annualCostUsd }) => (
            <div
              key={pathway.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-2 hover:border-sky-300/80 transition"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${badgeStyle(
                        pathway.category
                      )}`}
                    >
                      {pathway.categoryLabel}
                    </span>
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-slate-200/70 text-slate-700">
                      {pathway.durabilityLabel}
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                      ${pathway.costPerTonUsd}/t
                    </span>
                  </div>
                  <h3 className="text-xs font-semibold text-slate-900">{pathway.name}</h3>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-sm font-bold text-sky-700">{coveragePct}%</span>
                  <p className="text-[10px] text-slate-500">
                    {formatMt(tons)} · {formatUsd(annualCostUsd)}/yr
                  </p>
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={coveragePct}
                onChange={(e) => onCoverageChange(pathway.id, Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />

              <p className="text-[11px] text-slate-500 leading-relaxed">{pathway.description}</p>
            </div>
          ))}
        </div>

        {/* Right: Net-Zero Ledger, Oxford Integrity & SBTi Guardrails */}
        <div className="lg:col-span-5 space-y-4">
          {/* Net-Zero Balance Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                2030 Net-Zero Carbon Balance
              </h3>
              {summary.isCarbonNegative ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Carbon Negative
                </span>
              ) : summary.isNetZero ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Net-Zero Reached
                </span>
              ) : (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700">
                  {summary.removalCoverageOfResidualPct.toFixed(0)}% Neutralized
                </span>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-200/70">
                <span className="text-slate-600">Gross Residual 2030 Emissions</span>
                <span className="font-semibold text-slate-900">
                  {formatMt(summary.projectedTotal)}CO₂e
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-200/70">
                <span className="text-sky-800">− Durable CDR (DACCS / ERW / Biochar)</span>
                <span className="font-semibold text-sky-700">
                  -{formatMt(summary.totalDurableCdrTons)}CO₂e
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-200/70">
                <span className="text-emerald-800">− Nature-Based Removals (ARR)</span>
                <span className="font-semibold text-emerald-700">
                  -{formatMt(summary.totalNatureRemovalTons)}CO₂e
                </span>
              </div>
              <div className="flex items-center justify-between pt-1.5 text-sm">
                <span className="font-bold text-slate-900">Net 2030 Emissions</span>
                <span
                  className={`font-bold ${
                    summary.netEmissions2030Tons <= 0 ? "text-emerald-700" : "text-slate-900"
                  }`}
                >
                  {formatMt(summary.netEmissions2030Tons)}CO₂e
                </span>
              </div>
            </div>

            {/* Separate BVCM line */}
            <div className="rounded-lg bg-amber-50/70 border border-amber-200/70 p-2.5 flex items-center justify-between text-[11px]">
              <span className="text-amber-900 font-medium">
                Avoidance Offsets (BVCM · Reported Separately)
              </span>
              <span className="font-bold text-amber-800">
                {formatMt(summary.totalAvoidanceOffsetTons)}CO₂e
              </span>
            </div>

            {/* Spend Summary */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="rounded-lg bg-white border border-slate-200/80 p-2.5">
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Annual Credit Spend</p>
                <p className="text-base font-bold text-slate-900 mt-0.5">
                  {formatUsd(summary.totalAnnualCreditCostUsd)}/yr
                </p>
              </div>
              <div className="rounded-lg bg-white border border-slate-200/80 p-2.5">
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Blended Credit Price</p>
                <p className="text-base font-bold text-slate-900 mt-0.5">
                  ${summary.weightedCreditCostPerTon.toFixed(0)}/t
                </p>
              </div>
            </div>
          </div>

          {/* Oxford Principles Durability Meter */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-sky-600" />
                <h4 className="text-xs font-semibold text-slate-900">Removal Durability Mix</h4>
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${durabilityStatus.color}`}>
                {durabilityStatus.label}
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
              <div
                className="bg-sky-600 transition-all duration-300"
                style={{ width: `${Math.min(100, durablePct)}%` }}
                title="Durable CDR (100–1,000+ yr)"
              />
              <div
                className="bg-emerald-400 transition-all duration-300"
                style={{
                  width: `${summary.totalRemovalsTons > 0 ? Math.max(0, 100 - durablePct) : 0}%`,
                }}
                title="Nature-Based Removals (30–100 yr)"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Durable CDR: {durablePct.toFixed(0)}%</span>
              <span>
                Nature-Based: {summary.totalRemovalsTons > 0 ? (100 - durablePct).toFixed(0) : "0"}%
              </span>
            </div>
          </div>

          {/* SBTi Guardrails Callout */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-[11px] text-slate-600 leading-relaxed">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800">
              {!summary.meetsTarget && summary.totalRemovalsTons > 0 ? (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>SBTi Abatement-First Guardrail</span>
                </>
              ) : (
                <>
                  <Info className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>SBTi & Oxford Accounting Rules</span>
                </>
              )}
            </div>
            {!summary.meetsTarget && summary.totalRemovalsTons > 0 ? (
              <p className="text-amber-900">
                Gross 2030 emissions still exceed the corporate target by{" "}
                <strong>{formatMt(summary.gapToTargetTons)}</strong>. Under the{" "}
                <strong>SBTi Corporate Net-Zero Standard</strong>, carbon removals and offsets cannot replace
                value-chain abatement to meet near-term targets—prioritize cutting gross emissions first.
              </p>
            ) : (
              <p>
                Removals (Durable CDR + ARR) neutralize residual emissions toward Net-Zero. Avoidance credits
                (REDD+/cookstoves) are tracked strictly as <strong>Beyond Value Chain Mitigation (BVCM)</strong>{" "}
                and do not reduce Net-Zero inventory.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
