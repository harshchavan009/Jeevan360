"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Download, Eye, FileText, Plus, Trash2 } from "lucide-react";
import { formatINR, formatShortDate } from "@/lib/format";
import type { StoredAssessment } from "@/lib/server-store";

export default function ReportsPage() {
  const [assessments, setAssessments] = useState<StoredAssessment[]>([]);
  const [compareA, setCompareA] = useState<string>("");
  const [compareB, setCompareB] = useState<string>("");
  const [activeView, setActiveView] = useState<StoredAssessment | null>(null);
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async () => {
    try {
      const res = await fetch("/api/assessments", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { assessments: StoredAssessment[] };
      setAssessments(data.assessments);
      if (data.assessments.length >= 2) {
        setCompareA(data.assessments[1]!.id);
        setCompareB(data.assessments[0]!.id);
      } else if (data.assessments.length === 1) {
        setCompareA(data.assessments[0]!.id);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/assessments/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAssessments((prev) => prev.filter((a) => a.id !== id));
      if (activeView?.id === id) setActiveView(null);
    }
  };

  const itemA = assessments.find((a) => a.id === compareA) ?? null;
  const itemB = assessments.find((a) => a.id === compareB) ?? null;

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Reports & Comparisons</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Inspect saved assessments, compare any two side by side, and download real PDF reports.
          </p>
        </div>
        <Link href="/app/planner" className="btn-primary !text-xs shrink-0">
          <Plus className="w-3.5 h-3.5" /> New assessment
        </Link>
      </header>

      {loading ? (
        <div className="h-48 rounded-[8px] bg-white border border-[var(--color-border)] animate-pulse" />
      ) : assessments.length === 0 ? (
        <div className="surface-panel p-10 bg-white text-center space-y-3">
          <FileText className="w-7 h-7 text-[var(--color-text-muted)] mx-auto" />
          <h2 className="text-base font-bold text-[var(--color-navy)]">No saved reports yet</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Complete the 6-step Protection Planner to save your first report and export PDFs.
          </p>
          <Link href="/app/planner" className="btn-primary">Open Protection Planner</Link>
        </div>
      ) : (
        <>
          <div className="surface-panel bg-white overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--color-canvas)] border-b border-[var(--color-border)] text-[var(--color-text-muted)] text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-semibold">Report</th>
                  <th className="px-4 py-3 font-semibold text-right">Net Need</th>
                  <th className="px-4 py-3 font-semibold text-right">Existing Cover</th>
                  <th className="px-4 py-3 font-semibold text-right">Gap</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {assessments.map((a) => (
                  <tr key={a.id} className="hover:bg-[var(--color-canvas)]/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[var(--color-navy)]">{a.label}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {formatShortDate(a.createdAt)} · {a.inputs.yearsOfSupport} yrs
                        {a.isDemo ? " · Sample data" : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatINR(a.breakdown.netRequirement)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-[var(--color-forest)]">{formatINR(a.breakdown.existingCoverTotal)}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold text-[var(--color-navy)]">{formatINR(a.breakdown.protectionGap)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-[4px] text-[11px] font-semibold ${a.breakdown.protectionGap === 0 ? "bg-[var(--color-teal-soft)] text-[var(--color-forest)]" : "bg-[var(--color-amber-soft)] text-[var(--color-navy)]"}`}>
                        {a.breakdown.protectionGap === 0 ? "Covered" : "Gap identified"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => setActiveView(activeView?.id === a.id ? null : a)} className="btn-secondary !h-8 !px-2.5 !text-xs">
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        <a href={`/api/assessments/${a.id}/pdf`} className="btn-secondary !h-8 !px-2.5 !text-xs">
                          <Download className="w-3.5 h-3.5" /> PDF
                        </a>
                        <button type="button" onClick={() => handleDelete(a.id)} className="btn-secondary !h-8 !px-2 !text-xs text-[var(--color-crimson)]" aria-label={`Delete ${a.label}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {activeView && (
            <section className="surface-panel p-6 bg-white space-y-4 border-l-4 border-l-[var(--color-teal)]">
              <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] pb-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--color-navy)]">{activeView.label}</h2>
                  <p className="text-xs text-[var(--color-text-muted)]">Generated {formatShortDate(activeView.createdAt)} · Inflation {activeView.inputs.inflationRatePct}% · Return {activeView.inputs.discountRatePct}% · Support {activeView.inputs.yearsOfSupport} yrs</p>
                </div>
                <button type="button" onClick={() => setActiveView(null)} className="text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-navy)] cursor-pointer">Close</button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm tabular-nums">
                <div><p className="text-xs text-[var(--color-text-muted)]">Liabilities</p><p className="font-bold">{formatINR(activeView.breakdown.liabilitiesTotal)}</p></div>
                <div><p className="text-xs text-[var(--color-text-muted)]">Future Expenses PV</p><p className="font-bold">{formatINR(activeView.breakdown.futureExpensesPV)}</p></div>
                <div><p className="text-xs text-[var(--color-text-muted)]">Goals</p><p className="font-bold">{formatINR(activeView.breakdown.goalsTotal)}</p></div>
                <div><p className="text-xs text-[var(--color-text-muted)]">Savings Subtracted</p><p className="font-bold text-[var(--color-forest)]">-{formatINR(activeView.breakdown.resourcesTotal)}</p></div>
              </div>
              {activeView.notes && <p className="text-xs text-[var(--color-text-secondary)] bg-[var(--color-canvas)] rounded-[6px] p-3">Notes: {activeView.notes}</p>}
            </section>
          )}

          {assessments.length >= 2 && (
            <section className="surface-panel p-6 bg-white space-y-4">
              <h2 className="text-base font-bold text-[var(--color-navy)]">Side-by-side comparison</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="cmp-a" className="text-xs font-semibold text-[var(--color-text-muted)]">Baseline (A)</label>
                  <select id="cmp-a" value={compareA} onChange={(e) => setCompareA(e.target.value)} className="field-input">
                    {assessments.map((a) => <option key={a.id} value={a.id}>{a.label} ({formatShortDate(a.createdAt)})</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="cmp-b" className="text-xs font-semibold text-[var(--color-text-muted)]">Comparison (B)</label>
                  <select id="cmp-b" value={compareB} onChange={(e) => setCompareB(e.target.value)} className="field-input">
                    {assessments.map((a) => <option key={a.id} value={a.id}>{a.label} ({formatShortDate(a.createdAt)})</option>)}
                  </select>
                </div>
              </div>

              {itemA && itemB && (
                <div className="overflow-x-auto pt-2">
                  <table className="w-full text-left text-sm tabular-nums">
                    <thead className="bg-[var(--color-subtle)] text-xs uppercase text-[var(--color-navy)]">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Component</th>
                        <th className="px-3 py-2 font-semibold text-right">{itemA.label}</th>
                        <th className="px-3 py-2 font-semibold text-right">{itemB.label}</th>
                        <th className="px-3 py-2 font-semibold text-right">Delta (B - A)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                      {[
                        ["Liabilities", itemA.breakdown.liabilitiesTotal, itemB.breakdown.liabilitiesTotal],
                        ["Future Expenses (PV)", itemA.breakdown.futureExpensesPV, itemB.breakdown.futureExpensesPV],
                        ["Goals", itemA.breakdown.goalsTotal, itemB.breakdown.goalsTotal],
                        ["Savings Subtracted", itemA.breakdown.resourcesTotal, itemB.breakdown.resourcesTotal],
                        ["Existing Cover", itemA.breakdown.existingCoverTotal, itemB.breakdown.existingCoverTotal],
                        ["Protection Gap", itemA.breakdown.protectionGap, itemB.breakdown.protectionGap],
                      ].map(([name, va, vb]) => {
                        const diff = Number(vb) - Number(va);
                        return (
                          <tr key={String(name)}>
                            <td className="px-3 py-2 font-medium text-[var(--color-navy)]">{name}</td>
                            <td className="px-3 py-2 text-right">{formatINR(Number(va))}</td>
                            <td className="px-3 py-2 text-right">{formatINR(Number(vb))}</td>
                            <td className="px-3 py-2 text-right font-semibold">{diff > 0 ? `+${formatINR(diff)}` : formatINR(diff)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
