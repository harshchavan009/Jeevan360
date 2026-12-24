"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Info,
  RotateCcw,
  Save,
  Sparkles,
} from "lucide-react";
import {
  DEMO_PERSONA_INPUTS,
  EMPTY_PROTECTION_INPUTS,
  calculateProtectionGap,
  type ProtectionInputs,
} from "@/lib/calculations";
import { formatINR, formatINRCompact, formatIndianNumber, parseINRInput } from "@/lib/format";

type StepNum = 1 | 2 | 3 | 4 | 5 | 6;

const STEP_LABELS: { num: StepNum; title: string }[] = [
  { num: 1, title: "Personal" },
  { num: 2, title: "Family" },
  { num: 3, title: "Liabilities" },
  { num: 4, title: "Existing Cover" },
  { num: 5, title: "Goals & Savings" },
  { num: 6, title: "Result" },
];

function CurrencyField({
  id,
  label,
  helper,
  value,
  onChange,
}: {
  id: string;
  label: string;
  helper?: string;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[var(--color-navy)]">
        {label}
      </label>
      <div className="relative">
        <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[var(--color-text-muted)]">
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
      {helper && <p className="text-xs text-[var(--color-text-muted)]">{helper}</p>}
    </div>
  );
}

export default function PlannerPage() {
  const [step, setStep] = useState<StepNum>(1);
  const [label, setLabel] = useState("My Family Protection Review");
  const [notes, setNotes] = useState("");
  const [inputs, setInputs] = useState<ProtectionInputs>(EMPTY_PROTECTION_INPUTS);
  const [showFormula, setShowFormula] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<string | null>(null);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [resumeBanner, setResumeBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadedRef = useRef(false);

  // Only show resume banner when a real, non-empty draft exists
  useEffect(() => {
    fetch("/api/planner-draft", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as {
          draft: { step: number; label: string; notes: string; inputs: ProtectionInputs; updatedAt?: string } | null;
        };
        const d = data.draft;
        const hasValues =
          d &&
          (d.inputs.annualIncome > 0 ||
            d.inputs.monthlyHouseholdExpense > 0 ||
            d.inputs.homeLoan > 0 ||
            d.inputs.existingTermCover > 0);
        if (d && hasValues) {
          setInputs(d.inputs);
          setLabel(d.label || "My Family Protection Review");
          setNotes(d.notes || "");
          setStep(Math.min(6, Math.max(1, d.step)) as StepNum);
          setDraftSavedAt(d.updatedAt ? new Date(d.updatedAt).toLocaleString("en-IN") : null);
          setResumeBanner(true);
        }
      })
      .finally(() => {
        loadedRef.current = true;
      });
  }, []);

  // Only autosave after the user actually enters meaningful data
  useEffect(() => {
    if (!loadedRef.current || savedId) return;
    const hasValues =
      inputs.annualIncome > 0 ||
      inputs.monthlyHouseholdExpense > 0 ||
      inputs.homeLoan > 0 ||
      inputs.existingTermCover > 0;
    if (!hasValues) return;
    const timer = window.setTimeout(() => {
      fetch("/api/planner-draft", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step, label, notes, inputs }),
      })
        .then((r) => {
          if (r.ok) setDraftStatus("Draft saved");
        })
        .catch(() => {});
    }, 900);
    return () => window.clearTimeout(timer);
  }, [step, label, notes, inputs, savedId]);

  const breakdown = useMemo(() => calculateProtectionGap(inputs), [inputs]);

  const update = <K extends keyof ProtectionInputs>(key: K, value: ProtectionInputs[K]) => {
    setSavedId(null);
    setDraftStatus(null);
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const applySamplePersona = () => {
    setInputs(DEMO_PERSONA_INPUTS);
    setLabel("Aarav Kulkarni - Sample Review");
    setNotes("Illustrative sample persona loaded explicitly.");
    setSavedId(null);
    setResumeBanner(false);
    setStep(6);
  };

  const handleReset = async () => {
    setInputs(EMPTY_PROTECTION_INPUTS);
    setLabel("My Family Protection Review");
    setNotes("");
    setStep(1);
    setSavedId(null);
    setConfirmReset(false);
    setResumeBanner(false);
    await fetch("/api/planner-draft", { method: "DELETE" }).catch(() => {});
    setDraftStatus("Cleared");
  };

  const handleSave = async () => {
    setError(null);
    if (label.trim().length < 2) {
      setError("Please enter a short label before saving.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, inputs, notes }),
      });
      const data = (await res.json()) as { error?: string; assessment?: { id: string } };
      if (!res.ok) {
        setError(data.error ?? "Could not save assessment.");
        return;
      }
      setSavedId(data.assessment?.id ?? null);
      setDraftStatus("Saved to Reports");
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const hasAnyFinancialInput =
    inputs.annualIncome > 0 ||
    inputs.monthlyHouseholdExpense > 0 ||
    inputs.homeLoan > 0 ||
    inputs.otherLiabilities > 0 ||
    inputs.childrenEducationGoal > 0 ||
    inputs.otherGoals > 0 ||
    inputs.existingTermCover > 0;
  const gross = breakdown.grossRequirement;
  const liabPct = gross > 0 ? Math.round((breakdown.liabilitiesTotal / gross) * 100) : 0;
  const expPct = gross > 0 ? Math.round((breakdown.futureExpensesPV / gross) * 100) : 0;
  const goalsPct = gross > 0 ? Math.max(0, 100 - liabPct - expPct) : 0;
  const coveredPct =
    !hasAnyFinancialInput
      ? 0
      : breakdown.netRequirement <= 0
        ? 100
        : Math.min(100, Math.round((breakdown.existingCoverTotal / breakdown.netRequirement) * 100));

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Protection Gap Planner</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Six-step educational estimator. Not a Human Life Value (HLV) or underwriting calculation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {draftStatus && (
            <span className="text-[11px] text-[var(--color-text-muted)] px-2">{draftStatus}</span>
          )}
          <button type="button" onClick={applySamplePersona} className="btn-secondary !text-xs">
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-teal)]" /> Use sample persona
          </button>
          <button type="button" onClick={() => setConfirmReset(true)} className="btn-secondary !text-xs">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </header>

      {resumeBanner && (
        <div className="rounded-[6px] border border-[var(--color-teal)]/30 bg-[var(--color-teal-soft)] px-4 py-2 text-xs text-[var(--color-navy)] flex flex-wrap items-center justify-between gap-2">
          <span>Resumed your saved draft from Step {step}{draftSavedAt ? ` (${draftSavedAt})` : ""}.</span>
          <div className="flex gap-3">
            <button type="button" onClick={handleReset} className="underline font-semibold text-[var(--color-crimson)] cursor-pointer">Start over</button>
            <button type="button" onClick={() => setResumeBanner(false)} className="underline font-semibold cursor-pointer">Dismiss</button>
          </div>
        </div>
      )}

      {/* Compact Numbered Stepper */}
      <nav aria-label="Planner steps" className="overflow-x-auto pb-1">
        <ol className="flex items-center gap-1 min-w-max">
          {STEP_LABELS.map((s, idx) => {
            const done = step > s.num;
            const current = step === s.num;
            return (
              <li key={s.num} className="flex items-center">
                <button
                  type="button"
                  onClick={() => setStep(s.num)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] text-xs font-semibold transition-colors cursor-pointer border ${
                    current
                      ? "bg-[var(--color-navy)] text-white border-[var(--color-navy)]"
                      : done
                        ? "bg-[var(--color-teal-soft)] text-[var(--color-teal)] border-[var(--color-teal)]/30"
                        : "bg-white text-[var(--color-text-muted)] border-[var(--color-border)] hover:text-[var(--color-navy)]"
                  }`}
                >
                  <span className="w-4 h-4 rounded-[4px] flex items-center justify-center text-[10px] font-bold bg-white/15">
                    {done ? <Check className="w-3 h-3" /> : s.num}
                  </span>
                  {s.title}
                </button>
                {idx < STEP_LABELS.length - 1 && (
                  <span className="w-4 h-px bg-[var(--color-border)] mx-1" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Reset confirmation modal */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div role="dialog" aria-modal="true" className="surface-panel bg-white p-6 max-w-sm w-full space-y-4 shadow-xl">
            <h2 className="text-base font-bold text-[var(--color-navy)]">Reset planner draft?</h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              This clears all current inputs and removes your saved draft. Already saved reports are not affected.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmReset(false)} className="btn-secondary !text-xs">Cancel</button>
              <button type="button" onClick={handleReset} className="btn-danger !text-xs">Yes, reset</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Step Column */}
        <div className="lg:col-span-7 surface-panel p-6 bg-white space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--color-navy)]">Step 1: Personal profile</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Basic information used to frame your household protection timeline.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="p-age" className="block text-sm font-medium text-[var(--color-navy)]">Current age (years)</label>
                  <input id="p-age" type="number" min={18} max={75} value={inputs.age} onChange={(e) => update("age", Math.max(18, Math.min(75, Number(e.target.value) || 18)))} className="field-input tabular-nums" />
                </div>
                <CurrencyField id="p-inc" label="Annual gross income" helper="Enter 0 if currently non-earning." value={inputs.annualIncome} onChange={(v) => update("annualIncome", v)} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="p-label" className="block text-sm font-medium text-[var(--color-navy)]">Assessment name</label>
                <input id="p-label" type="text" value={label} onChange={(e) => setLabel(e.target.value)} className="field-input" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--color-navy)]">Step 2: Family responsibilities</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Tell us how many dependents rely on this income and your current monthly living expenses.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="p-dep" className="block text-sm font-medium text-[var(--color-navy)]">Financial dependents</label>
                  <input id="p-dep" type="number" min={0} max={20} value={inputs.dependents} onChange={(e) => update("dependents", Math.max(0, Math.min(20, Number(e.target.value) || 0)))} className="field-input tabular-nums" />
                  <p className="text-xs text-[var(--color-text-muted)]">Spouse, children, or parents.</p>
                </div>
                <CurrencyField id="p-exp" label="Monthly household expense" helper="Groceries, utilities, rent, school fees (exclude loan EMIs)." value={inputs.monthlyHouseholdExpense} onChange={(v) => update("monthlyHouseholdExpense", v)} />
              </div>
              <div className="space-y-1.5 max-w-xs">
                <label htmlFor="p-yrs" className="block text-sm font-medium text-[var(--color-navy)]">Years of family support needed</label>
                <input id="p-yrs" type="number" min={0} max={40} value={inputs.yearsOfSupport} onChange={(e) => update("yearsOfSupport", Math.max(0, Math.min(40, Number(e.target.value) || 0)))} className="field-input tabular-nums" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--color-navy)]">Step 3: Liabilities</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Debts that your family would otherwise need to pay off or service.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CurrencyField id="p-home" label="Outstanding home loan" value={inputs.homeLoan} onChange={(v) => update("homeLoan", v)} />
                <CurrencyField id="p-other" label="Other loans / liabilities" helper="Vehicle, education, or personal loans." value={inputs.otherLiabilities} onChange={(v) => update("otherLiabilities", v)} />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--color-navy)]">Step 4: Existing protection</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Active life insurance policies that would pay out today.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CurrencyField id="p-term" label="Personal term life cover" helper="Independent policies you own directly." value={inputs.existingTermCover} onChange={(v) => update("existingTermCover", v)} />
                <CurrencyField id="p-emp" label="Employer group life cover" helper="Note: usually ends if you leave your employer." value={inputs.employerCover} onChange={(v) => update("employerCover", v)} />
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--color-navy)]">Step 5: Goals & savings</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Major future goals (in today&apos;s rupees) and existing assets available to your family.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CurrencyField id="p-edu" label="Children education goal" value={inputs.childrenEducationGoal} onChange={(v) => update("childrenEducationGoal", v)} />
                <CurrencyField id="p-goals" label="Other family goals" value={inputs.otherGoals} onChange={(v) => update("otherGoals", v)} />
                <CurrencyField id="p-liq" label="Liquid savings & deposits" value={inputs.liquidSavings} onChange={(v) => update("liquidSavings", v)} />
                <CurrencyField id="p-inv" label="Long-term investments" value={inputs.longTermInvestments} onChange={(v) => update("longTermInvestments", v)} />
              </div>

              <div className="pt-3 border-t border-[var(--color-border)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="p-inf" className="block text-xs font-semibold text-[var(--color-navy)]">Expected inflation (% p.a.)</label>
                  <input id="p-inf" type="number" step={0.5} min={0} max={20} value={inputs.inflationRatePct} onChange={(e) => update("inflationRatePct", Number(e.target.value))} className="field-input tabular-nums" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="p-disc" className="block text-xs font-semibold text-[var(--color-navy)]">Expected safe return (% p.a.)</label>
                  <input id="p-disc" type="number" step={0.5} min={0} max={20} value={inputs.discountRatePct} onChange={(e) => update("discountRatePct", Number(e.target.value))} className="field-input tabular-nums" />
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[var(--color-navy)]">Step 6: Your protection estimate</h2>
              <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                This figure shows the gap between your family&apos;s estimated needs and currently
                available resources. It is an educational guide, not an insurer quote or underwriting decision.
              </p>

              <dl className="divide-y divide-[var(--color-border)] text-sm border-y border-[var(--color-border)]">
                <div className="py-2.5 flex justify-between gap-4">
                  <div>
                    <dt className="font-semibold text-[var(--color-navy)]">Liabilities to clear</dt>
                    <dd className="text-xs text-[var(--color-text-muted)]">Home loan and other active debts.</dd>
                  </div>
                  <span className="font-bold tabular-nums text-[var(--color-navy)]">{formatINR(breakdown.liabilitiesTotal)}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <div>
                    <dt className="font-semibold text-[var(--color-navy)]">Future household expenses</dt>
                    <dd className="text-xs text-[var(--color-text-muted)]">Today&apos;s value of {inputs.yearsOfSupport} years of living costs.</dd>
                  </div>
                  <span className="font-bold tabular-nums text-[var(--color-navy)]">{formatINR(breakdown.futureExpensesPV)}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <div>
                    <dt className="font-semibold text-[var(--color-navy)]">Education & milestones</dt>
                    <dd className="text-xs text-[var(--color-text-muted)]">Planned lump-sum family goals.</dd>
                  </div>
                  <span className="font-bold tabular-nums text-[var(--color-navy)]">{formatINR(breakdown.goalsTotal)}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <div>
                    <dt className="font-semibold text-[var(--color-forest)]">Minus savings & investments</dt>
                    <dd className="text-xs text-[var(--color-text-muted)]">Assets your family can already draw upon.</dd>
                  </div>
                  <span className="font-bold tabular-nums text-[var(--color-forest)]">- {formatINR(breakdown.resourcesTotal)}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <div>
                    <dt className="font-semibold text-[var(--color-forest)]">Minus existing life cover</dt>
                    <dd className="text-xs text-[var(--color-text-muted)]">Active term and employer group policies.</dd>
                  </div>
                  <span className="font-bold tabular-nums text-[var(--color-forest)]">- {formatINR(breakdown.existingCoverTotal)}</span>
                </div>
              </dl>

              <div className="space-y-1.5">
                <label htmlFor="p-notes" className="block text-sm font-medium text-[var(--color-navy)]">Notes (optional)</label>
                <textarea id="p-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="field-input" placeholder="e.g., Revisit after home loan top-up" />
              </div>

              {error && (
                <div role="alert" className="rounded-[6px] border border-red-200 bg-[var(--color-crimson-soft)] px-3.5 py-2.5 text-sm text-[var(--color-crimson)]">
                  {error}
                </div>
              )}

              {savedId && (
                <div role="status" className="rounded-[6px] border border-[var(--color-forest)]/30 bg-[var(--color-teal-soft)] px-4 py-3 text-sm text-[var(--color-navy)] flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-forest)]">
                    <CheckCircle2 className="w-4 h-4" /> Assessment saved.
                  </span>
                  <div className="flex gap-3 text-xs font-semibold">
                    <a href={`/api/assessments/${savedId}/pdf`} className="text-[var(--color-navy)] hover:underline inline-flex items-center gap-1">
                      <Download className="w-3.5 h-3.5" /> Download PDF
                    </a>
                    <Link href="/app/simulator" className="text-[var(--color-teal)] hover:underline">
                      Simulate scenario
                    </Link>
                  </div>
                </div>
              )}

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleSave} disabled={saving} className="btn-accent">
                <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save assessment"}
              </button>
              <Link href="/app/simulator" className="btn-secondary">Simulate a scenario</Link>
              <Link href="/app/assistant" className="btn-secondary">Ask the assistant</Link>
            </div>

            {/* What Changes Your Gap (live what-if sensitivities using shared engine) */}
            <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-canvas)] p-4 space-y-2 text-xs">
              <p className="font-bold text-[var(--color-navy)] uppercase tracking-wider text-[11px]">What changes your gap</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                <div className="bg-white rounded-[6px] border border-[var(--color-border)] p-2.5">
                  <p className="text-[var(--color-text-muted)]">Add ₹50 L term cover</p>
                  <p className="font-bold text-[var(--color-forest)] mt-0.5">
                    {formatINR(calculateProtectionGap({ ...inputs, existingTermCover: inputs.existingTermCover + 5_000_000 }).protectionGap)}
                  </p>
                </div>
                <div className="bg-white rounded-[6px] border border-[var(--color-border)] p-2.5">
                  <p className="text-[var(--color-text-muted)]">Clear home loan</p>
                  <p className="font-bold text-[var(--color-forest)] mt-0.5">
                    {formatINR(calculateProtectionGap({ ...inputs, homeLoan: 0 }).protectionGap)}
                  </p>
                </div>
                <div className="bg-white rounded-[6px] border border-[var(--color-border)] p-2.5">
                  <p className="text-[var(--color-text-muted)]">Reduce support by 5 yrs</p>
                  <p className="font-bold text-[var(--color-forest)] mt-0.5">
                    {formatINR(calculateProtectionGap({ ...inputs, yearsOfSupport: Math.max(0, inputs.yearsOfSupport - 5) }).protectionGap)}
                  </p>
                </div>
              </div>
            </div>
            </div>
          )}

          {/* Step Footer Navigation */}
          <div className="flex justify-between pt-4 border-t border-[var(--color-border)]">
            <button
              type="button"
              onClick={() => setStep((prev) => Math.max(1, prev - 1) as StepNum)}
              disabled={step === 1}
              className="btn-secondary"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            {step < 6 && (
              <button
                type="button"
                onClick={() => setStep((prev) => Math.min(6, prev + 1) as StepNum)}
                className="btn-primary"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sticky Live Estimate Panel */}
        <aside className="lg:col-span-5 surface-panel p-6 bg-white space-y-5 lg:sticky lg:top-20">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Live estimated gap
            </p>
            {hasAnyFinancialInput ? (
              <>
                <p className="text-3xl font-extrabold tabular-nums text-[var(--color-navy)]">
                  {formatINR(breakdown.protectionGap)}
                </p>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Net need: <span className="tabular-nums font-semibold">{formatINRCompact(breakdown.netRequirement)}</span> · Existing cover: <span className="tabular-nums font-semibold text-[var(--color-forest)]">{coveredPct}%</span>
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold text-[var(--color-navy)]">Enter your details to see an estimate</p>
                <p className="text-xs text-[var(--color-text-muted)]">Fill any income, expense, or loan field to begin.</p>
              </>
            )}
          </div>

          {/* Stacked Requirement Breakdown Bar */}
          <div className="space-y-1.5">
            <div className="h-3 w-full rounded-[4px] bg-[var(--color-subtle)] overflow-hidden flex">
              <div className="bg-[#10243A] h-full gap-bar-fill" style={{ width: `${liabPct}%` }} title={`Liabilities ${liabPct}%`} />
              <div className="bg-[#087F68] h-full gap-bar-fill" style={{ width: `${expPct}%` }} title={`Expenses ${expPct}%`} />
              <div className="bg-[#D99A35] h-full gap-bar-fill" style={{ width: `${goalsPct}%` }} title={`Goals ${goalsPct}%`} />
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--color-text-muted)]">
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-[2px] bg-[#10243A]" /> Liabilities {liabPct}%</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-[2px] bg-[#087F68]" /> Expenses {expPct}%</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-[2px] bg-[#D99A35]" /> Goals {goalsPct}%</span>
            </div>
          </div>

          {hasAnyFinancialInput && breakdown.warnings.length > 0 && (
            <ul className="space-y-1.5 text-xs text-[var(--color-navy)] bg-[var(--color-amber-soft)] border border-[var(--color-amber)]/40 rounded-[6px] p-3">
              {breakdown.warnings.map((w) => (
                <li key={w} className="flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--color-amber)]" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-2 border-t border-[var(--color-border)] space-y-2">
            <button
              type="button"
              onClick={() => setShowFormula((v) => !v)}
              className="text-xs font-semibold text-[var(--color-teal)] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              {showFormula ? "Hide formula & assumptions" : "Show formula & assumptions"}
            </button>
            {showFormula && (
              <div className="text-xs text-[var(--color-text-secondary)] bg-[var(--color-subtle)] rounded-[6px] p-3 space-y-1.5">
                <p><strong>Formula:</strong> Gap = max(0, (Liabilities + Future Expenses + Goals - Savings) - Existing Cover)</p>
                <p>
                  After accounting for {inputs.inflationRatePct}% inflation and {inputs.discountRatePct}% expected return, future living costs are adjusted to today&apos;s rupees ({breakdown.realRatePct}% net yearly cushion).
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
