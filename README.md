# CarbonLens ESG — Corporate Scope 1–3 Decarbonization Simulator

An interactive ESG & corporate carbon accounting web application built with **Next.js, TypeScript, Tailwind CSS, and Recharts**. It models GHG Protocol Scope 1, 2, and 3 decarbonization pathways using verified emissions disclosures from published corporate sustainability reports.

## Key Features
- **Verified Public Company Baselines:** Pre-loaded with official GHG disclosures from:
  - **Starbucks Corporation** (FY2025 Global Impact Report)
  - **Microsoft Corporation** (FY2024 Environmental Sustainability Report)
  - **Apple Inc.** (FY2024/25 Environmental Progress Report)
  - **Custom Enterprise Mode:** Enter any company's Scope 1–3 inventory to model an SBTi 1.5°C pathway.
- **Dual Scope 2 Accounting Toggle:** Switch between **Market-Based** and **Location-Based** Scope 2 reporting (GHG Protocol Scope 2 Guidance) to expose reliance on contractual RECs vs. physical grid decarbonization.
- **Marginal Abatement Cost Curve (MACC):** Ranks sector-specific engineering interventions from net-negative lifecycle savings ($<\$0/\text{tCO}_2\text{e}$) to hard-to-abate costs.
- **Internal Carbon Price Stress Test:** Quantifies annual financial exposure and avoided carbon tax liability from $\$0$ to $\$200/\text{tCO}_2\text{e}$ (e.g., EU ETS / CBAM scenarios).
- **2025–2035 Trajectory & Scope 3 Hotspots:** Interactive Recharts visualizations comparing Business-as-Usual (BAU), Modeled Decarbonization Pathway, and 2030 Corporate/SBTi targets.
- **One-Click Exports:** Download structured scenario data as **CSV** or print a clean **ESG Executive Brief (PDF)**.

## Local Development
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

## Free Deployment (Vercel)
1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new), import the repo, and click **Deploy**.
3. Add the live URL to your CV and LinkedIn Featured section.

## Sample CV Bullet Points
- *Engineered **CarbonLens ESG**, an interactive Scope 1–3 corporate decarbonization web app (Next.js, TypeScript, Recharts) grounded in published FY24–25 sustainability disclosures for Starbucks, Microsoft, and Apple.*
- *Implemented GHG Protocol dual Scope 2 accounting (market- vs. location-based), Marginal Abatement Cost Curves (MACC), and internal carbon price stress-testing ($\$0\text{–}\$200/\text{tCO}_2\text{e}$) with automated CSV and PDF executive brief exports.*
