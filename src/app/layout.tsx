import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CarbonLens ESG | Corporate Scope 1–3 Decarbonization Simulator",
  description:
    "Interactive corporate GHG Protocol Scope 1–3 emissions simulator, Marginal Abatement Cost Curve (MACC), and Net-Zero 2030 pathway analyzer built on published sustainability reports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
