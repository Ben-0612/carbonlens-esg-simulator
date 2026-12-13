"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SimulationSummary } from "@/lib/simulator";

interface ChartsPanelProps {
  summary: SimulationSummary;
  companyName: string;
}

export default function ChartsPanel({ summary, companyName }: ChartsPanelProps) {
  return (
    <div className="space-y-6">
      {/* Chart 1: 2025-2035 Emissions Trajectory */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Decarbonization Trajectory (2025–2035)
            </h3>
            <p className="text-xs text-slate-500">
              Gross BAU vs. Modeled Abatement Pathway vs. Net Pathway (After CDR Removals) vs. Target
            </p>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70 self-start">
            {summary.accountingBasis === "market" ? "Market-Based Scope 2" : "Location-Based Scope 2"}
          </span>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={summary.trajectory} margin={{ top: 22, right: 16, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="bauGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="pathwayGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="year" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                unit=" Mt"
                width={58}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e2e8f0",
                  borderRadius: "12px",
                  fontSize: "12px",
                  boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
                }}
                formatter={(value: number, name: string) => [`${value.toFixed(2)} MtCO₂e`, name]}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              <ReferenceLine
                x={2030}
                stroke="#0f172a"
                strokeDasharray="4 4"
                label={{ value: "2030 Target", position: "top", fontSize: 11, fill: "#334155" }}
              />
              <ReferenceLine y={0} stroke="#cbd5e1" strokeWidth={1} />
              <Area
                type="monotone"
                dataKey="bauMt"
                name="Business-as-Usual (BAU)"
                stroke="#64748b"
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="url(#bauGrad)"
              />
              <Area
                type="monotone"
                dataKey="pathwayMt"
                name={`${companyName.split(" ")[0]} Gross Pathway`}
                stroke="#059669"
                strokeWidth={2.5}
                fill="url(#pathwayGrad)"
              />
              {summary.totalRemovalsTons > 0 && (
                <Area
                  type="monotone"
                  dataKey="netPathwayMt"
                  name="Net Pathway (After CDR)"
                  stroke="#0284c7"
                  strokeWidth={2.5}
                  strokeDasharray="3 3"
                  fill="none"
                />
              )}
              <Area
                type="monotone"
                dataKey="targetMt"
                name="Corporate / SBTi Target"
                stroke="#d97706"
                strokeWidth={2}
                fill="none"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts 2 & 3 side-by-side on large screens */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Chart 2: Marginal Abatement Cost Curve (MACC) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">
              Marginal Abatement Cost Curve (MACC)
            </h3>
            <p className="text-xs text-slate-500">
              Levers ranked from lowest cost (negative = net financial savings) to highest cost ($/tCO₂e)
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={summary.maccData}
                margin={{ top: 10, right: 12, left: 22, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="shortName"
                  angle={-22}
                  textAnchor="end"
                  interval={0}
                  tick={{ fontSize: 10, fill: "#475569" }}
                  height={56}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                  width={48}
                />
                <ReferenceLine y={0} stroke="#334155" strokeWidth={1.2} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number, _name, item) => [
                    `$${value}/tCO₂e (${item.payload.abatedMt.toFixed(2)} Mt abated)`,
                    item.payload.name,
                  ]}
                />
                <Bar dataKey="costPerTonUsd" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {summary.maccData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={
                        entry.costPerTonUsd < 0
                          ? "#059669"
                          : entry.costPerTonUsd <= 35
                          ? "#0ea5e9"
                          : entry.costPerTonUsd <= 70
                          ? "#f59e0b"
                          : "#e11d48"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" /> Net Savings (&lt;$0/t)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-sky-500" /> Low Cost ($1–$35/t)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" /> Moderate ($36–$70/t)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-600" /> Hard-to-Abate (&gt;$70/t)
            </span>
          </div>
        </div>

        {/* Chart 3: Scope 3 Category Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">
              Scope 3 Value-Chain Hotspots (MtCO₂e)
            </h3>
            <p className="text-xs text-slate-500">
              Baseline vs. post-intervention residual emissions across major GHG Protocol Scope 3 categories
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={summary.scope3Breakdown}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  unit=" Mt"
                />
                <YAxis
                  type="category"
                  dataKey="ghgCategory"
                  tick={{ fontSize: 11, fill: "#334155", fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  width={78}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number, name: string) => [`${value.toFixed(2)} MtCO₂e`, name]}
                  labelFormatter={(label, payload) =>
                    payload && payload[0] ? `${label}: ${payload[0].payload.name}` : label
                  }
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="baselineMt" name="Baseline (Mt)" fill="#cbd5e1" radius={[0, 4, 4, 0]} barSize={14} />
                <Bar dataKey="projectedMt" name="Projected 2030 (Mt)" fill="#059669" radius={[0, 4, 4, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
