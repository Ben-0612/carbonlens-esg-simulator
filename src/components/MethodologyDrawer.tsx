"use client";

import React from "react";
import { BookOpen, ExternalLink, X } from "lucide-react";
import { CompanyESGProfile } from "@/data/esgData";

interface MethodologyDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  company: CompanyESGProfile;
}

export default function MethodologyDrawer({ isOpen, onClose, company }: MethodologyDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white w-full max-w-xl h-full overflow-y-auto shadow-2xl border-l border-slate-200 p-6 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-start justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Methodology & Data Sources</h2>
                <p className="text-xs text-slate-500">GHG Protocol Corporate Standard & SBTi Alignment</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              aria-label="Close methodology drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">1. Active Company Data Source</h3>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 space-y-1.5">
              <p>
                <span className="font-semibold text-slate-900">Entity:</span> {company.name} ({company.ticker})
              </p>
              <p>
                <span className="font-semibold text-slate-900">Source Report:</span> {company.reportTitle}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Official Target:</span> {company.targetDescription}
              </p>
              <a
                href={company.reportUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-medium pt-1"
              >
                View official report <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">
              2. Market-Based vs. Location-Based Scope 2
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Under the <strong>GHG Protocol Scope 2 Guidance</strong>, companies dual-report indirect electricity
              emissions:
            </p>
            <ul className="text-xs text-slate-600 list-disc pl-5 space-y-1">
              <li>
                <strong>Location-Based:</strong> Reflects the average carbon intensity of the physical regional grids
                where operations consume electricity.
              </li>
              <li>
                <strong>Market-Based:</strong> Reflects contractual clean energy instruments (PPAs, RECs, green tariffs).
                Toggling between the two exposes reliance on unbundled RECs vs. physical grid decarbonization.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">
              3. Abatement Modeling & Overlapping Levers
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Each lever targets a specific GHG scope or Scope 3 category pool with a literature-grounded maximum
              technical abatement potential. When multiple levers target the same emissions pool (e.g., Dairy Shift and
              Regenerative Coffee inside Scope 3 Cat 1), reductions are applied sequentially to the remaining pool so
              abatement is never double-counted.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">
              4. Marginal Abatement Cost Curve (MACC) & Carbon Pricing
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Unit abatement costs ($/tCO₂e) draw from public engineering benchmarks (IEA, NREL, McKinsey, RMI, FAO).
              Negative-cost levers represent lifecycle net savings (e.g., energy efficiency or air-to-ocean modal shift).
              The <strong>Internal Carbon Price</strong> slider stress-tests financial exposure under regimes like EU
              ETS / CBAM or corporate shadow carbon pricing.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">
              5. Carbon Removals (CDR), Offsets & SBTi Net-Zero Guardrails
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Following the <strong>SBTi Corporate Net-Zero Standard</strong> and the{" "}
              <strong>Oxford Principles for Net Zero Aligned Carbon Offsetting</strong>:
            </p>
            <ul className="text-xs text-slate-600 list-disc pl-5 space-y-1">
              <li>
                <strong>Abatement First:</strong> Near-term 2030 corporate targets must be met through gross value-chain
                emissions reductions—credits cannot substitute for abatement.
              </li>
              <li>
                <strong>Durable CDR vs. Nature-Based Removals:</strong> Permanent storage pathways (DACCS, Enhanced Rock
                Weathering, Biochar: 100–1,000+ yr) neutralize residual emissions with minimal reversal risk, whereas
                Afforestation/Reforestation (ARR: 30–100 yr) carries wildfire/permanence risk.
              </li>
              <li>
                <strong>Avoidance Offsets (BVCM):</strong> Credits such as REDD+ or clean cookstoves are tracked
                separately as <em>Beyond Value Chain Mitigation (BVCM)</em> and do not subtract from Net-Zero inventory.
              </li>
            </ul>
          </section>
        </div>

        <div className="pt-6 border-t border-slate-200 mt-6">
          <button
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
          >
            Back to Simulator
          </button>
        </div>
      </div>
    </div>
  );
}
