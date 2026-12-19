"use client";

import { useState } from "react";
import {
  calculateFutureCost,
  calculateRetirementCorpus,
  estimateIllustrativeTermRange,
} from "@/lib/calculations";
import { formatINR } from "@/lib/format";

export default function CalculatorsPage() {
  // Education / Inflation future cost
  const [eduCost, setEduCost] = useState(1500000);
  const [eduInf, setEduInf] = useState(8);
  const [eduYears, setEduYears] = useState(12);
  const eduFuture = calculateFutureCost(eduCost, eduInf, eduYears);

  // Retirement corpus
  const [retExpense, setRetExpense] = useState(50000);
  const [yearsToRet, setYearsToRet] = useState(25);
  const [retYears, setRetYears] = useState(25);
  const [retInf, setRetInf] = useState(6);
  const [retReturn, setRetReturn] = useState(8);
  const retirement = calculateRetirementCorpus({
    monthlyExpenseToday: retExpense,
    yearsToRetirement: yearsToRet,
    retirementYears: retYears,
    inflationPct: retInf,
    postRetirementReturnPct: retReturn,
  });

  // Illustrative term range (NOT a quote)
  const [age, setAge] = useState(32);
  const [cover, setCover] = useState(10000000);
  const [term, setTerm] = useState(25);
  const [smoker, setSmoker] = useState(false);
  const range = estimateIllustrativeTermRange({ age, sumAssured: cover, termYears: term, smoker });

  return (
    <div className="space-y-6">
      <header className="pb-4 border-b border-[var(--color-border)] space-y-1">
        <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Additional Calculators</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Educational planning calculators sharing the same calculation engine. All results are illustrative assumptions, never insurer quotes.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Education / Inflation Cost */}
        <section className="surface-panel p-5 bg-white space-y-4">
          <div>
            <h2 className="text-base font-bold text-[var(--color-navy)]">Education & Inflation Cost</h2>
            <p className="text-xs text-[var(--color-text-muted)]">Compounded future cost of a milestone.</p>
          </div>
          <div className="space-y-3 text-xs">
            <label className="block space-y-1"><span>Cost in today&apos;s rupees (INR)</span><input type="number" value={eduCost} onChange={(e) => setEduCost(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Inflation rate (% p.a.)</span><input type="number" step={0.5} value={eduInf} onChange={(e) => setEduInf(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Years until goal</span><input type="number" value={eduYears} onChange={(e) => setEduYears(Number(e.target.value))} className="field-input tabular-nums" /></label>
          </div>
          <div className="pt-3 border-t border-[var(--color-border)]">
            <p className="text-[11px] uppercase text-[var(--color-text-muted)] font-semibold">Projected future cost</p>
            <p className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)]">{formatINR(eduFuture)}</p>
          </div>
        </section>

        {/* Retirement Corpus */}
        <section className="surface-panel p-5 bg-white space-y-4">
          <div>
            <h2 className="text-base font-bold text-[var(--color-navy)]">Retirement Corpus</h2>
            <p className="text-xs text-[var(--color-text-muted)]">Present value of retirement living costs.</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label className="col-span-2 block space-y-1"><span>Monthly expense today (INR)</span><input type="number" value={retExpense} onChange={(e) => setRetExpense(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Years to retire</span><input type="number" value={yearsToRet} onChange={(e) => setYearsToRet(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Retirement yrs</span><input type="number" value={retYears} onChange={(e) => setRetYears(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Inflation %</span><input type="number" step={0.5} value={retInf} onChange={(e) => setRetInf(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Post-ret return %</span><input type="number" step={0.5} value={retReturn} onChange={(e) => setRetReturn(Number(e.target.value))} className="field-input tabular-nums" /></label>
          </div>
          <div className="pt-3 border-t border-[var(--color-border)] space-y-1">
            <p className="text-[11px] uppercase text-[var(--color-text-muted)] font-semibold">Indicative corpus needed</p>
            <p className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)]">{formatINR(retirement.corpusRequired)}</p>
            <p className="text-[11px] text-[var(--color-text-muted)] tabular-nums">At retirement: {formatINR(retirement.monthlyExpenseAtRetirement)}/mo</p>
          </div>
        </section>

        {/* Illustrative Term Range Estimator */}
        <section className="surface-panel p-5 bg-white space-y-4">
          <div>
            <h2 className="text-base font-bold text-[var(--color-navy)]">Illustrative Term Range</h2>
            <p className="text-xs text-[var(--color-text-muted)]">Ballpark annual band. Not an insurer quote.</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label className="block space-y-1"><span>Age</span><input type="number" value={age} onChange={(e) => setAge(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Policy term (yrs)</span><input type="number" value={term} onChange={(e) => setTerm(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="col-span-2 block space-y-1"><span>Sum assured (INR)</span><input type="number" step={500000} value={cover} onChange={(e) => setCover(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="col-span-2 inline-flex items-center gap-2 pt-1"><input type="checkbox" checked={smoker} onChange={(e) => setSmoker(e.target.checked)} /> Tobacco user (illustrative factor)</label>
          </div>
          <div className="pt-3 border-t border-[var(--color-border)] space-y-1">
            <p className="text-[11px] uppercase text-[var(--color-text-muted)] font-semibold">Illustrative annual band</p>
            <p className="text-xl font-extrabold tabular-nums text-[var(--color-teal)]">
              {formatINR(range.lowAnnual)} to {formatINR(range.highAnnual)} / yr
            </p>
            <p className="text-[11px] text-[var(--color-text-muted)]">Actual underwriting & insurer pricing vary significantly.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
