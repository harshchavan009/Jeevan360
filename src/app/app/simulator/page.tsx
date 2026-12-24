"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle2, Info, Save, Trash2 } from "lucide-react";
import {
  SCENARIO_PRESETS,
  formatRunwayYearsMonths,
  simulateRunway,
  type ScenarioPresetId,
} from "@/lib/calculations";
import { formatINR, formatINRCompact, formatShortDate } from "@/lib/format";
import type { StoredAssessment, StoredSimulation } from "@/lib/server-store";

export default function SimulatorPage() {
  const [sourceAssessment, setSourceAssessment] = useState<StoredAssessment | null>(null);
  const [savedSims, setSavedSims] = useState<StoredSimulation[]>([]);
  const [presetId, setPresetId] = useState<ScenarioPresetId>("primary_earner_unavailable");
  const [simLabel, setSimLabel] = useState("Household Runway Comparison");

  const [scenarioACover, setScenarioACover] = useState(2500000);
  const [additionalCoverB, setAdditionalCoverB] = useState(10000000);
  const [savings, setSavings] = useState(500000);
  const [liabilities, setLiabilities] = useState(2500000);
  const [monthlyExpense, setMonthlyExpense] = useState(50000);
  const [inflationPct, setInflationPct] = useState(6);
  const [returnPct, setReturnPct] = useState(7.5);
  const [horizonYears, setHorizonYears] = useState(20);
  const [otherAnnualSupport] = useState(120000);
  const [sourceLabel, setSourceLabel] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const loadContext = useCallback(async () => {
    const [assRes, simRes, draftRes] = await Promise.all([
      fetch("/api/assessments", { cache: "no-store" }),
      fetch("/api/simulations", { cache: "no-store" }),
      fetch("/api/planner-draft", { cache: "no-store" }),
    ]);
    let loadedFromAssessment = false;
    if (assRes.ok) {
      const { assessments } = (await assRes.json()) as { assessments: StoredAssessment[] };
      const latest = assessments[0] ?? null;
      setSourceAssessment(latest);
      if (latest) {
        loadedFromAssessment = true;
        setSourceLabel(`Based on your assessment of ${formatShortDate(latest.createdAt)} (${latest.label})`);
        setScenarioACover(latest.breakdown.existingCoverTotal);
        setAdditionalCoverB(Math.max(2000000, latest.breakdown.protectionGap));
        setSavings(latest.breakdown.resourcesTotal);
        setLiabilities(latest.breakdown.liabilitiesTotal);
        setMonthlyExpense(latest.inputs.monthlyHouseholdExpense || 50000);
        setInflationPct(latest.inputs.inflationRatePct);
        setReturnPct(latest.inputs.discountRatePct);
        setHorizonYears(Math.max(5, latest.inputs.yearsOfSupport || 20));
      }
    }
    if (!loadedFromAssessment && draftRes.ok) {
      const { draft } = (await draftRes.json()) as {
        draft: { updatedAt: string; inputs: StoredAssessment["inputs"] } | null;
      };
      if (draft && (draft.inputs.monthlyHouseholdExpense > 0 || draft.inputs.homeLoan > 0 || draft.inputs.existingTermCover > 0)) {
        setSourceLabel(`Based on your planner draft from ${formatShortDate(draft.updatedAt)}`);
        setScenarioACover(draft.inputs.existingTermCover + draft.inputs.employerCover);
        setSavings(draft.inputs.liquidSavings + draft.inputs.longTermInvestments);
        setLiabilities(draft.inputs.homeLoan + draft.inputs.otherLiabilities);
        if (draft.inputs.monthlyHouseholdExpense > 0) setMonthlyExpense(draft.inputs.monthlyHouseholdExpense);
        setInflationPct(draft.inputs.inflationRatePct);
        setReturnPct(draft.inputs.discountRatePct);
        if (draft.inputs.yearsOfSupport > 0) setHorizonYears(Math.max(5, draft.inputs.yearsOfSupport));
      }
    }
    if (simRes.ok) {
      const { simulations } = (await simRes.json()) as { simulations: StoredSimulation[] };
      setSavedSims(simulations);
    }
  }, []);

  useEffect(() => {
    loadContext();
  }, [loadContext]);

  const activePreset = SCENARIO_PRESETS.find((p) => p.id === presetId) ?? SCENARIO_PRESETS[0]!;
  const adjusted = useMemo(
    () => activePreset.apply({ monthlyExpense, liabilities, inflationPct, otherAnnualSupport }),
    [activePreset, monthlyExpense, liabilities, inflationPct, otherAnnualSupport]
  );

  const simA = useMemo(
    () =>
      simulateRunway({
        label: "Scenario A (Current)",
        startingCorpus: savings + scenarioACover,
        liabilitiesToClear: adjusted.liabilities,
        monthlyExpense: adjusted.monthlyExpense,
        inflationRatePct: adjusted.inflationPct,
        expectedReturnPct: returnPct,
        horizonYears,
        otherAnnualSupport: adjusted.otherAnnualSupport,
      }),
    [savings, scenarioACover, adjusted, returnPct, horizonYears]
  );

  const simB = useMemo(
    () =>
      simulateRunway({
        label: "Scenario B (With Additional Cover)",
        startingCorpus: savings + scenarioACover + additionalCoverB,
        liabilitiesToClear: adjusted.liabilities,
        monthlyExpense: adjusted.monthlyExpense,
        inflationRatePct: adjusted.inflationPct,
        expectedReturnPct: returnPct,
        horizonYears,
        otherAnnualSupport: adjusted.otherAnnualSupport,
      }),
    [savings, scenarioACover, additionalCoverB, adjusted, returnPct, horizonYears]
  );

  const chartData = useMemo(
    () =>
      simA.series.map((pt, idx) => ({
        year: `Yr ${pt.year}`,
        yearNum: pt.year,
        scenarioA: pt.corpusRemaining,
        scenarioB: simB.series[idx]?.corpusRemaining ?? 0,
        annualNeed: pt.annualNeed,
      })),
    [simA, simB]
  );

  const handleSaveSimulation = async () => {
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/simulations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: simLabel || "Saved Simulation",
          preset: presetId,
          assessmentId: sourceAssessment?.id ?? null,
          scenarioACover,
          scenarioBCover: scenarioACover + additionalCoverB,
          savings,
          liabilities: adjusted.liabilities,
          monthlyExpense: adjusted.monthlyExpense,
          inflationPct: adjusted.inflationPct,
          returnPct,
          horizonYears,
          otherAnnualSupport: adjusted.otherAnnualSupport,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { simulation: StoredSimulation };
        setSavedSims((prev) => [data.simulation, ...prev]);
        setSavedMsg("Simulation saved to your workspace.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSim = async (id: string) => {
    const res = await fetch(`/api/simulations?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) setSavedSims((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">FutureLife Simulator</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            {sourceLabel ? (
              <>{sourceLabel}. Adjust any assumption below to stress-test.</>
            ) : (
              <>
                No saved assessment yet. Using baseline defaults until you{" "}
                <Link href="/app/planner" className="text-[var(--color-teal)] underline font-medium">
                  save a Protection Planner assessment
                </Link>
                .
              </>
            )}
          </p>
        </div>
        <button type="button" onClick={handleSaveSimulation} disabled={saving} className="btn-accent !text-xs shrink-0">
          <Save className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Save simulation"}
        </button>
      </header>

      {savedMsg && (
        <div role="status" className="rounded-[6px] border border-[var(--color-forest)]/30 bg-[var(--color-teal-soft)] px-4 py-2 text-xs text-[var(--color-forest)] font-semibold flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> {savedMsg}
        </div>
      )}

      {/* 5 Scenario Presets */}
      <section className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          Scenario preset
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {SCENARIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setPresetId(preset.id)}
              className={`text-left p-3 rounded-[6px] border text-xs transition-colors cursor-pointer ${
                presetId === preset.id
                  ? "bg-[var(--color-navy)] text-white border-[var(--color-navy)]"
                  : "bg-white text-[var(--color-navy)] border-[var(--color-border)] hover:border-[var(--color-teal)]"
              }`}
            >
              <span className="font-bold block">{preset.label}</span>
              <span className={`block mt-1 text-[11px] leading-snug ${presetId === preset.id ? "text-white/75" : "text-[var(--color-text-muted)]"}`}>
                {preset.description}
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <section className="lg:col-span-4 surface-panel p-5 bg-white space-y-4">
          <div className="space-y-1">
            <label htmlFor="sim-label" className="block text-xs font-semibold text-[var(--color-navy)]">Simulation name</label>
            <input id="sim-label" value={simLabel} onChange={(e) => setSimLabel(e.target.value)} className="field-input !text-xs" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="sim-add-b" className="text-[var(--color-navy)]">Additional cover (Scenario B)</label>
              <span className="tabular-nums font-bold text-[var(--color-teal)]">+{formatINRCompact(additionalCoverB)}</span>
            </div>
            <input id="sim-add-b" type="range" min={0} max={30000000} step={500000} value={additionalCoverB} onChange={(e) => setAdditionalCoverB(Number(e.target.value))} className="w-full accent-[#087F68]" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="sim-cur" className="text-[var(--color-navy)]">Current cover (Scenario A)</label>
              <span className="tabular-nums font-semibold text-[var(--color-amber)]">{formatINRCompact(scenarioACover)}</span>
            </div>
            <input id="sim-cur" type="range" min={0} max={25000000} step={500000} value={scenarioACover} onChange={(e) => setScenarioACover(Number(e.target.value))} className="w-full accent-[#D99A35]" />
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[var(--color-border)]">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="sim-exp" className="text-[var(--color-navy)]">Monthly expense</label>
              <span className="tabular-nums">{formatINR(monthlyExpense)}</span>
            </div>
            <input id="sim-exp" type="range" min={15000} max={250000} step={5000} value={monthlyExpense} onChange={(e) => setMonthlyExpense(Number(e.target.value))} className="w-full accent-[#10243A]" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="sim-liab" className="text-[var(--color-navy)]">Liabilities to clear</label>
              <span className="tabular-nums">{formatINRCompact(liabilities)}</span>
            </div>
            <input id="sim-liab" type="range" min={0} max={15000000} step={250000} value={liabilities} onChange={(e) => setLiabilities(Number(e.target.value))} className="w-full accent-[#10243A]" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor="sim-sav" className="text-[var(--color-navy)]">Savings & investments</label>
              <span className="tabular-nums">{formatINRCompact(savings)}</span>
            </div>
            <input id="sim-sav" type="range" min={0} max={15000000} step={200000} value={savings} onChange={(e) => setSavings(Number(e.target.value))} className="w-full accent-[#10243A]" />
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--color-border)]">
            <div className="space-y-1">
              <label htmlFor="sim-inf" className="block text-[11px] font-medium text-[var(--color-text-secondary)]">Inflation %</label>
              <input id="sim-inf" type="number" min={0} max={15} step={0.5} value={inflationPct} onChange={(e) => setInflationPct(Number(e.target.value))} className="field-input !py-1 !text-xs tabular-nums" />
            </div>
            <div className="space-y-1">
              <label htmlFor="sim-ret" className="block text-[11px] font-medium text-[var(--color-text-secondary)]">Return %</label>
              <input id="sim-ret" type="number" min={0} max={15} step={0.5} value={returnPct} onChange={(e) => setReturnPct(Number(e.target.value))} className="field-input !py-1 !text-xs tabular-nums" />
            </div>
            <div className="space-y-1">
              <label htmlFor="sim-hor" className="block text-[11px] font-medium text-[var(--color-text-secondary)]">Horizon</label>
              <input id="sim-hor" type="number" min={5} max={40} value={horizonYears} onChange={(e) => setHorizonYears(Math.max(5, Math.min(40, Number(e.target.value) || 20)))} className="field-input !py-1 !text-xs tabular-nums" />
            </div>
          </div>

          <div className="text-[11px] text-[var(--color-text-muted)] bg-[var(--color-subtle)] rounded-[6px] p-2.5">
            Effective preset inputs: {adjusted.inflationPct}% inflation · {formatINRCompact(adjusted.liabilities)} liabilities · {formatINRCompact(adjusted.otherAnnualSupport)}/yr other support.
          </div>
        </section>

        {/* Chart & Year-by-Year Table */}
        <section className="lg:col-span-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="surface-panel p-5 bg-white border-l-4 border-l-[#D99A35] space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-navy)]">
                Scenario A · Current resources
              </p>
              <p className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)]">
                {formatRunwayYearsMonths(simA.runwayYears, simA.sustainedFullHorizon, horizonYears)}
              </p>
              <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                {simA.firstShortfallYear !== null ? `First shortfall: Year ${simA.firstShortfallYear}` : "No shortfall in horizon"} · Total shortfall: {formatINR(simA.totalShortfall)}
              </p>
            </div>
            <div className="surface-panel p-5 bg-white border-l-4 border-l-[#087F68] space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
                Scenario B · +{formatINRCompact(additionalCoverB)} cover
              </p>
              <p className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)]">
                {formatRunwayYearsMonths(simB.runwayYears, simB.sustainedFullHorizon, horizonYears)}
              </p>
              <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                {simB.firstShortfallYear !== null ? `First shortfall: Year ${simB.firstShortfallYear}` : "No shortfall in horizon"} · Total shortfall: {formatINR(simB.totalShortfall)}
              </p>
            </div>
          </div>

          <div className="surface-panel p-5 bg-white space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--color-navy)]">Corpus runway projection (INR)</h2>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-[4px] bg-[var(--color-subtle)] text-[var(--color-text-secondary)]">Hypothetical projection</span>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E9ED" />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#4A5A6A" }} />
                  <YAxis tickFormatter={(v) => formatINRCompact(Number(v))} tick={{ fontSize: 11, fill: "#4A5A6A" }} width={72} />
                  <Tooltip formatter={(val: number | string) => formatINR(Number(val))} contentStyle={{ borderRadius: "6px", border: "1px solid #E6E9ED", fontSize: "12px" }} />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  {simA.firstShortfallYear !== null && simA.firstShortfallYear > 0 && (
                    <ReferenceLine x={`Yr ${simA.firstShortfallYear}`} stroke="#D9534F" strokeDasharray="4 4" label={{ value: "A depleted", fontSize: 10, fill: "#D9534F", position: "insideTopRight" }} />
                  )}
                  <Line type="monotone" dataKey="scenarioA" name="Scenario A corpus" stroke="#D99A35" strokeWidth={2.5} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="scenarioB" name="Scenario B corpus" stroke="#087F68" strokeWidth={2.5} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-[var(--color-text-muted)] flex items-start gap-1.5 pt-2 border-t border-[var(--color-border)]">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>Source: shared JEEVAN360 calculation engine. Hypothetical projection only; no policy payout or investment return is implied.</span>
            </p>
          </div>

          {/* Year-by-Year Reconciliation Table */}
          <div className="surface-panel bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-navy)]">Year-by-year reconciliation</h3>
            </div>
            <div className="max-h-64 overflow-y-auto overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="bg-white sticky top-0 border-b border-[var(--color-border)] text-[var(--color-text-muted)] uppercase">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Year</th>
                    <th className="px-4 py-2 font-semibold text-right">Annual Need</th>
                    <th className="px-4 py-2 font-semibold text-right">Scenario A Balance</th>
                    <th className="px-4 py-2 font-semibold text-right">Scenario B Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {simA.series.map((pt, i) => (
                    <tr key={pt.year} className={pt.corpusRemaining === 0 && pt.year > 0 ? "bg-[var(--color-crimson-soft)]/35" : ""}>
                      <td className="px-4 py-2 font-semibold text-[var(--color-navy)]">Year {pt.year}</td>
                      <td className="px-4 py-2 text-right">{formatINR(pt.annualNeed)}</td>
                      <td className="px-4 py-2 text-right">{formatINR(pt.corpusRemaining)}</td>
                      <td className="px-4 py-2 text-right font-medium text-[var(--color-teal)]">{formatINR(simB.series[i]?.corpusRemaining ?? 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Saved Simulations */}
          {savedSims.length > 0 && (
            <section className="surface-panel bg-white p-5 space-y-3">
              <h3 className="text-sm font-bold text-[var(--color-navy)]">Saved simulations</h3>
              <ul className="divide-y divide-[var(--color-border)] text-xs">
                {savedSims.map((s) => (
                  <li key={s.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[var(--color-navy)]">{s.label}</p>
                      <p className="text-[var(--color-text-muted)] tabular-nums">
                        {formatShortDate(s.createdAt)} · A: {s.runwayAYears} yrs vs B: {s.runwayBYears} yrs
                      </p>
                    </div>
                    <button type="button" onClick={() => handleDeleteSim(s.id)} className="text-[var(--color-crimson)] hover:underline cursor-pointer" aria-label={`Delete ${s.label}`}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </section>
      </div>
    </div>
  );
}
