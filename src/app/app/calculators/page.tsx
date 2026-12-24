"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { calculateFutureCost, calculateRetirementCorpus } from "@/lib/calculations";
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
  // Empty by default (no invented personal values)
  const [eduCost, setEduCost] = useState(0);
  const [eduInf, setEduInf] = useState(6);
  const [eduYears, setEduYears] = useState(10);
  const eduFuture = calculateFutureCost(eduCost, eduInf, eduYears);

  const [retExpense, setRetExpense] = useState(0);
  const [yearsToRet, setYearsToRet] = useState(20);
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

  // Premium Affordability Check (zero invented insurer rates!)
  const [annualIncome, setAnnualIncome] = useState(0);
  const [quotedAnnualPremium, setQuotedAnnualPremium] = useState(0);
  const shareOfIncomePct =
    annualIncome > 0 ? Number(((quotedAnnualPremium / annualIncome) * 100).toFixed(2)) : 0;

  return (
    <div className="space-y-6">
      <header className="pb-4 border-b border-[var(--color-border)] space-y-1">
        <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Life Planning Calculators</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Enter your own figures to compute inflation-adjusted milestones, retirement corpus, and premium affordability. No invented rates or quotes are used.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="surface-panel p-5 bg-white space-y-4">
          <div>
            <h2 className="text-base font-bold text-[var(--color-navy)]">Education & Inflation Cost</h2>
            <p className="text-xs text-[var(--color-text-muted)]">Compounded future cost of a goal.</p>
          </div>
          <div className="space-y-3 text-xs">
            <InrInput id="calc-edu-cost" label="Cost in today's rupees" value={eduCost} onChange={setEduCost} />
            <label className="block space-y-1"><span>Default assumption: inflation (% p.a.)</span><input type="number" step={0.5} min={0} max={20} value={eduInf} onChange={(e) => setEduInf(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1"><span>Years until goal</span><input type="number" min={0} max={40} value={eduYears} onChange={(e) => setEduYears(Number(e.target.value))} className="field-input tabular-nums" /></label>
          </div>
          <div className="pt-3 border-t border-[var(--color-border)] space-y-1">
            <p className="text-[11px] uppercase text-[var(--color-text-muted)] font-semibold">Projected future cost</p>
            <p className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)]">
              {eduCost > 0 ? formatINR(eduFuture) : "Enter a cost"}
            </p>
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
            <p className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)]">
              {retExpense > 0 ? formatINR(retirement.corpusRequired) : "Enter expense"}
            </p>
            {retExpense > 0 && (
              <p className="text-[11px] text-[var(--color-text-muted)] tabular-nums">At retirement: {formatINR(retirement.monthlyExpenseAtRetirement)}/mo</p>
            )}
          </div>
        </section>

        <section className="surface-panel p-5 bg-white space-y-4">
          <div>
            <h2 className="text-base font-bold text-[var(--color-navy)]">Premium Affordability Check</h2>
            <p className="text-xs text-[var(--color-text-muted)]">Compare an insurer&apos;s annual quote against your income.</p>
          </div>
          <div className="space-y-3 text-xs">
            <InrInput id="calc-aff-inc" label="Your annual gross income" value={annualIncome} onChange={setAnnualIncome} />
            <InrInput id="calc-aff-prem" label="Annual premium quote (from insurer)" value={quotedAnnualPremium} onChange={setQuotedAnnualPremium} />
          </div>
          <div className="pt-3 border-t border-[var(--color-border)] space-y-1">
            <p className="text-[11px] uppercase text-[var(--color-text-muted)] font-semibold">Share of annual income</p>
            <p className="text-2xl font-extrabold tabular-nums text-[var(--color-teal)]">
              {annualIncome > 0 && quotedAnnualPremium > 0 ? `${shareOfIncomePct}%` : "Enter both values"}
            </p>
            <p className="text-[11px] text-[var(--color-text-muted)]">Formula: (Entered Annual Premium / Annual Income) × 100. No insurer rates are estimated or assumed.</p>
          </div>
        </section>
      </div>

      <section className="surface-panel p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[var(--color-navy)]">How these calculators connect to your plan</h2>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Enter your projected education milestone into Step 5 of the Protection Planner, then test your household runway inside the FutureLife Simulator.
          </p>
        </div>
        <Link href="/app/planner" className="btn-primary !text-xs shrink-0">
          Open Protection Planner <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    </div>
  );
}
