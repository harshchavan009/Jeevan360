"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  calculateFutureCost,
  calculateRetirementCorpus,
  estimateIllustrativeTermRange,
} from "@/lib/calculations";
import { formatINR, formatIndianNumber, parseINRInput } from "@/lib/format";

function InrInput({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-medium text-[var(--color-navy)]">
        {label}
      </label>
      <div className="relative">
        <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--color-text-muted)]">
          ₹
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={value === 0 ? "" : formatIndianNumber(value)}
          placeholder="0"
          onChange={(e) => onChange(parseINRInput(e.target.value))}
          className="field-input !pl-7 tabular-nums"
        />
      </div>
    </div>
  );
}

export default function CalculatorsPage() {
  const [eduCost, setEduCost] = useState(1500000);
  const [eduInf, setEduInf] = useState(8);
  const [eduYears, setEduYears] = useState(12);
  const eduFuture = calculateFutureCost(eduCost, eduInf, eduYears);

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

  const [age, setAge] = useState(32);
  const [cover, setCover] = useState(10000000);
  const [term, setTerm] = useState(25);
  const [smoker, setSmoker] = useState(false);
  const range = estimateIllustrativeTermRange({ age, sumAssured: cover, termYears: term, smoker });

  return (
    <div className="space-y-6">
      <header className="pb-4 border-b border-[var(--color-border)] space-y-1">
        <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Life Planning Calculators</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Educational planning calculators sharing the same math engine. All figures use Indian digit grouping and illustrative assumptions, never insurer quotes.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="surface-panel p-5 bg-white space-y-4">
          <div>
            <h2 className="text-base font-bold text-[var(--color-navy)]">Education & Inflation Cost</h2>
            <p className="text-xs text-[var(--color-text-muted)]">Compounded future cost of a milestone.</p>
          </div>
          <div className="space-y-3 text-xs">
            <InrInput id="calc-edu-cost" label="Cost in today's rupees" value={eduCost} onChange={setEduCost} />
            <label className="block space-y-1"><span>Inflation rate (% p.a.)</span><input type="number" step={0.5} min={0} max={20} value={eduInf} onChange={(e) => setEduInf(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Years until goal</span><input type="number" min={0} max={40} value={eduYears} onChange={(e) => setEduYears(Number(e.target.value))} className="field-input tabular-nums" /></label>
          </div>
          <div className="pt-3 border-t border-[var(--color-border)] space-y-1">
            <p className="text-[11px] uppercase text-[var(--color-text-muted)] font-semibold">Projected future cost</p>
            <p className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)]">{formatINR(eduFuture)}</p>
            <p className="text-[11px] text-[var(--color-text-muted)]">Formula: Present Cost × (1 + inflation)^years</p>
          </div>
        </section>

        <section className="surface-panel p-5 bg-white space-y-4">
          <div>
            <h2 className="text-base font-bold text-[var(--color-navy)]">Retirement Corpus</h2>
            <p className="text-xs text-[var(--color-text-muted)]">Today&apos;s value of retirement living costs.</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="col-span-2">
              <InrInput id="calc-ret-exp" label="Monthly expense today" value={retExpense} onChange={setRetExpense} />
            </div>
            <label className="block space-y-1"><span>Years to retire</span><input type="number" min={0} max={45} value={yearsToRet} onChange={(e) => setYearsToRet(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Retirement yrs</span><input type="number" min={1} max={40} value={retYears} onChange={(e) => setRetYears(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Inflation %</span><input type="number" step={0.5} min={0} max={15} value={retInf} onChange={(e) => setRetInf(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Post-ret return %</span><input type="number" step={0.5} min={0} max={15} value={retReturn} onChange={(e) => setRetReturn(Number(e.target.value))} className="field-input tabular-nums" /></label>
          </div>
          <div className="pt-3 border-t border-[var(--color-border)] space-y-1">
            <p className="text-[11px] uppercase text-[var(--color-text-muted)] font-semibold">Indicative corpus needed</p>
            <p className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)]">{formatINR(retirement.corpusRequired)}</p>
            <p className="text-[11px] text-[var(--color-text-muted)] tabular-nums">At retirement: {formatINR(retirement.monthlyExpenseAtRetirement)}/mo (real-rate annuity PV)</p>
          </div>
        </section>

        <section className="surface-panel p-5 bg-white space-y-4">
          <div>
            <h2 className="text-base font-bold text-[var(--color-navy)]">Illustrative Term Range</h2>
            <p className="text-xs text-[var(--color-text-muted)]">Broad annual band. Not an insurer quote.</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label className="block space-y-1"><span>Age (years)</span><input type="number" min={18} max={60} value={age} onChange={(e) => setAge(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Policy term (yrs)</span><input type="number" min={5} max={40} value={term} onChange={(e) => setTerm(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <div className="col-span-2">
              <InrInput id="calc-term-cover" label="Sum assured" value={cover} onChange={setCover} />
            </div>
            <label className="col-span-2 inline-flex items-center gap-2 pt-1"><input type="checkbox" checked={smoker} onChange={(e) => setSmoker(e.target.checked)} /> Tobacco user (illustrative multiplier 1.55x)</label>
          </div>
          <div className="pt-3 border-t border-[var(--color-border)] space-y-1">
            <p className="text-[11px] uppercase text-[var(--color-text-muted)] font-semibold">Illustrative annual band</p>
            <p className="text-xl font-extrabold tabular-nums text-[var(--color-teal)]">
              {formatINR(range.lowAnnual)} to {formatINR(range.highAnnual)} / yr
            </p>
            <p className="text-[11px] text-[var(--color-text-muted)]">Method: flat educational rate per lakh adjusted for age, term, and tobacco use. Not a quote or underwriting decision.</p>
          </div>
        </section>
      </div>

      {/* How these connect to your plan */}
      <section className="surface-panel p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[var(--color-navy)]">How these calculators connect to your protection plan</h2>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Use the future education cost directly inside Step 5 (Goals) of the Protection Planner, then test your household runway inside the FutureLife Simulator.
          </p>
        </div>
        <Link href="/app/planner" className="btn-primary !text-xs shrink-0">
          Open Protection Planner <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    </div>
  );
}
