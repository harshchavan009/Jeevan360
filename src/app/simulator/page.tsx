"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, Info, Lock } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { simulateRunway } from "@/lib/calculations";
import { formatINR, formatINRCompact } from "@/lib/format";

export default function PublicSimulatorPage() {
  const [scenarioACover, setScenarioACover] = useState(4000000);
  const [scenarioBCover, setScenarioBCover] = useState(11000000);
  const [savings, setSavings] = useState(1200000);
  const [liabilities, setLiabilities] = useState(3500000);
  const [monthlyExpense, setMonthlyExpense] = useState(55000);
  const [inflationPct, setInflationPct] = useState(6);
  const [returnPct, setReturnPct] = useState(7);
  const [horizonYears, setHorizonYears] = useState(20);

  const simA = useMemo(
    () =>
      simulateRunway({
        label: "Scenario A",
        startingCorpus: savings + scenarioACover,
        liabilitiesToClear: liabilities,
        monthlyExpense,
        inflationRatePct: inflationPct,
        expectedReturnPct: returnPct,
        horizonYears,
        otherAnnualSupport: 0,
      }),
    [savings, scenarioACover, liabilities, monthlyExpense, inflationPct, returnPct, horizonYears]
  );

  const simB = useMemo(
    () =>
      simulateRunway({
        label: "Scenario B",
        startingCorpus: savings + scenarioBCover,
        liabilitiesToClear: liabilities,
        monthlyExpense,
        inflationRatePct: inflationPct,
        expectedReturnPct: returnPct,
        horizonYears,
        otherAnnualSupport: 0,
      }),
    [savings, scenarioBCover, liabilities, monthlyExpense, inflationPct, returnPct, horizonYears]
  );

  const chartData = useMemo(
    () =>
      simA.series.map((point, idx) => ({
        year: `Yr ${point.year}`,
        scenarioA: point.corpusRemaining,
        scenarioB: simB.series[idx]?.corpusRemaining ?? 0,
      })),
    [simA, simB]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />

      <main className="flex-1 container-page py-12 space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--color-border)] pb-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
              Interactive Preview
            </p>
            <h1 className="text-3xl font-extrabold text-[var(--color-navy)]">
              Family Financial Runway Simulator
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-text-secondary)]">
              Compare how long a household corpus could sustain monthly expenses after clearing
              liabilities. No account is needed to explore this preview.
            </p>
          </div>
          <Link href="/login?next=/app/simulator" className="btn-primary !text-xs !py-2.5 shrink-0">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Sign in to save & open full workspace
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-4 surface-panel p-5 bg-white space-y-5">
            <h2 className="text-base font-bold text-[var(--color-navy)]">Adjust assumptions</h2>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="pub-sim-a" className="text-[var(--color-navy)]">Scenario A life cover</label>
                <span className="tabular-nums font-bold text-[#D99A35]">
                  {formatINRCompact(scenarioACover)}
                </span>
              </div>
              <input
                id="pub-sim-a"
                type="range"
                min={0}
                max={25000000}
                step={500000}
                value={scenarioACover}
                onChange={(e) => setScenarioACover(Number(e.target.value))}
                className="w-full accent-[#D99A35]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="pub-sim-b" className="text-[var(--color-navy)]">Scenario B life cover</label>
                <span className="tabular-nums font-bold text-[var(--color-teal)]">
                  {formatINRCompact(scenarioBCover)}
                </span>
              </div>
              <input
                id="pub-sim-b"
                type="range"
                min={0}
                max={30000000}
                step={500000}
                value={scenarioBCover}
                onChange={(e) => setScenarioBCover(Number(e.target.value))}
                className="w-full accent-[#0D7A6E]"
              />
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[var(--color-border)]">
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="pub-sim-exp" className="text-[var(--color-navy)]">Monthly household expense</label>
                <span className="tabular-nums">{formatINR(monthlyExpense)}</span>
              </div>
              <input
                id="pub-sim-exp"
                type="range"
                min={15000}
                max={250000}
                step={5000}
                value={monthlyExpense}
                onChange={(e) => setMonthlyExpense(Number(e.target.value))}
                className="w-full accent-[#0F2942]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="pub-sim-liab" className="text-[var(--color-navy)]">Liabilities to clear</label>
                <span className="tabular-nums">{formatINRCompact(liabilities)}</span>
              </div>
              <input
                id="pub-sim-liab"
                type="range"
                min={0}
                max={15000000}
                step={250000}
                value={liabilities}
                onChange={(e) => setLiabilities(Number(e.target.value))}
                className="w-full accent-[#0F2942]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="pub-sim-sav" className="text-[var(--color-navy)]">Existing family savings</label>
                <span className="tabular-nums">{formatINRCompact(savings)}</span>
              </div>
              <input
                id="pub-sim-sav"
                type="range"
                min={0}
                max={15000000}
                step={200000}
                value={savings}
                onChange={(e) => setSavings(Number(e.target.value))}
                className="w-full accent-[#0F2942]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--color-border)]">
              <div className="space-y-1">
                <label htmlFor="pub-sim-inf" className="block text-[11px] font-medium text-[var(--color-text-secondary)]">
                  Inflation %
                </label>
                <input
                  id="pub-sim-inf"
                  type="number"
                  min={0}
                  max={15}
                  step={0.5}
                  value={inflationPct}
                  onChange={(e) => setInflationPct(Number(e.target.value))}
                  className="field-input !py-1.5 !text-xs tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="pub-sim-ret" className="block text-[11px] font-medium text-[var(--color-text-secondary)]">
                  Return %
                </label>
                <input
                  id="pub-sim-ret"
                  type="number"
                  min={0}
                  max={15}
                  step={0.5}
                  value={returnPct}
                  onChange={(e) => setReturnPct(Number(e.target.value))}
                  className="field-input !py-1.5 !text-xs tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="pub-sim-hor" className="block text-[11px] font-medium text-[var(--color-text-secondary)]">
                  Years
                </label>
                <input
                  id="pub-sim-hor"
                  type="number"
                  min={5}
                  max={40}
                  value={horizonYears}
                  onChange={(e) => setHorizonYears(Math.max(5, Math.min(40, Number(e.target.value) || 20)))}
                  className="field-input !py-1.5 !text-xs tabular-nums"
                />
              </div>
            </div>
          </section>

          <section className="lg:col-span-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="surface-panel p-5 bg-white border-l-4 border-l-[#D99A35] space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#D99A35]">
                  Scenario A ({formatINRCompact(scenarioACover)} cover)
                </p>
                <p className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)]">
                  {simA.sustainedFullHorizon
                    ? `Sustains ${horizonYears}+ yrs`
                    : `${simA.runwayYears} yrs runway`}
                </p>
                <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                  Cumulative shortfall: {formatINR(simA.totalShortfall)}
                </p>
              </div>
              <div className="surface-panel p-5 bg-white border-l-4 border-l-[#0D7A6E] space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
                  Scenario B ({formatINRCompact(scenarioBCover)} cover)
                </p>
                <p className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)]">
                  {simB.sustainedFullHorizon
                    ? `Sustains ${horizonYears}+ yrs`
                    : `${simB.runwayYears} yrs runway`}
                </p>
                <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                  Cumulative shortfall: {formatINR(simB.totalShortfall)}
                </p>
              </div>
            </div>

            <div className="surface-panel p-5 bg-white space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[var(--color-navy)]">
                  Projected remaining corpus over {horizonYears} years
                </h2>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-[4px] bg-[var(--color-subtle)] text-[var(--color-text-secondary)]">
                  Educational preview
                </span>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#475569" }} />
                    <YAxis
                      tickFormatter={(v) => formatINRCompact(Number(v))}
                      tick={{ fontSize: 11, fill: "#475569" }}
                      width={72}
                    />
                    <Tooltip
                      formatter={(val: number | string) => formatINR(Number(val))}
                      contentStyle={{
                        borderRadius: "6px",
                        border: "1px solid #D8E0E8",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Line
                      type="monotone"
                      dataKey="scenarioA"
                      name="Scenario A corpus"
                      stroke="#D99A35"
                      strokeWidth={2.5}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="scenarioB"
                      name="Scenario B corpus"
                      stroke="#0D7A6E"
                      strokeWidth={2.5}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-[var(--color-text-muted)] flex items-start gap-1.5 pt-2 border-t border-[var(--color-border)]">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Hypothetical projection calculated in your browser using the selected inflation
                  and return assumptions. No policy payout or investment return is guaranteed.
                </span>
              </p>
            </div>

            <div className="surface-panel p-5 bg-[var(--color-navy)] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">Want to save your own plan?</h3>
                <p className="text-xs text-white/75">
                  Create a free private workspace to run the full Protection Planner, decode policy
                  PDFs, and store family documents securely.
                </p>
              </div>
              <Link href="/register" className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#087F68] hover:bg-[#066956] text-white text-xs font-semibold px-4 py-2.5 shrink-0">
                Create free account <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
