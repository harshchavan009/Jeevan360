"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarPlus, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { formatINR, formatShortDate } from "@/lib/format";
import type { StoredPolicy } from "@/lib/server-store";

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<StoredPolicy[]>([]);
  const [totalActiveCover, setTotalActiveCover] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [insurerName, setInsurerName] = useState("");
  const [policyType, setPolicyType] = useState<StoredPolicy["policyType"]>("term");
  const [policyNumberLast4, setPolicyNumberLast4] = useState("");
  const [sumAssured, setSumAssured] = useState(0);
  const [annualPremium, setAnnualPremium] = useState(0);
  const [frequency, setFrequency] = useState<StoredPolicy["frequency"]>("yearly");
  const [nextDueDate, setNextDueDate] = useState("");
  const [termYears, setTermYears] = useState(20);
  const [status, setStatus] = useState<StoredPolicy["status"]>("active");

  const loadPolicies = useCallback(async () => {
    try {
      const res = await fetch("/api/policies", { cache: "no-store" });
      if (!res.ok) return;
      const d = (await res.json()) as { policies: StoredPolicy[]; totalActiveCover: number };
      setPolicies(d.policies);
      setTotalActiveCover(d.totalActiveCover);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolicies();
  }, [loadPolicies]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/policies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        insurerName,
        policyType,
        policyNumberLast4,
        sumAssured,
        annualPremium,
        frequency,
        nextDueDate,
        termYears,
        status,
      }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(d.error ?? "Unable to save policy.");
      return;
    }
    setInsurerName("");
    setPolicyNumberLast4("");
    setSumAssured(0);
    setAnnualPremium(0);
    setNextDueDate("");
    setShowForm(false);
    await loadPolicies();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/policies?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) await loadPolicies();
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">My Policies</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Track active life insurance policies manually, mask policy numbers, and export premium due reminders to your calendar (.ics).
          </p>
        </div>
        <button type="button" onClick={() => setShowForm((v) => !v)} className="btn-primary !text-xs shrink-0">
          <Plus className="w-3.5 h-3.5" /> {showForm ? "Close form" : "Add policy"}
        </button>
      </header>

      <div className="surface-panel p-5 bg-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Total active life cover tracked</p>
          <p className="text-2xl font-extrabold tabular-nums text-[var(--color-teal)] mt-0.5">{formatINR(totalActiveCover)}</p>
        </div>
        <p className="text-xs text-[var(--color-text-secondary)] max-w-md">
          Enter your insurer name manually. Never enter passwords, OTPs, or full bank account numbers.
        </p>
      </div>

      {error && <div role="alert" className="rounded-[6px] bg-[var(--color-crimson-soft)] text-[var(--color-crimson)] px-4 py-2.5 text-sm">{error}</div>}

      {showForm && (
        <form onSubmit={handleAdd} className="surface-panel p-6 bg-white space-y-4">
          <h2 className="text-sm font-bold text-[var(--color-navy)]">Add a life insurance policy</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <label className="block space-y-1 font-medium"><span>Insurer name</span><input required value={insurerName} onChange={(e) => setInsurerName(e.target.value)} className="field-input" /></label>
            <label className="block space-y-1 font-medium"><span>Policy type</span><select value={policyType} onChange={(e) => setPolicyType(e.target.value as StoredPolicy["policyType"])} className="field-input"><option value="term">Term life</option><option value="endowment">Endowment</option><option value="ulip">ULIP</option><option value="whole_life">Whole life</option><option value="group_term">Employer group term</option><option value="other">Other</option></select></label>
            <label className="block space-y-1 font-medium"><span>Policy # (last 4 only)</span><input maxLength={8} value={policyNumberLast4} onChange={(e) => setPolicyNumberLast4(e.target.value)} className="field-input" /></label>
            <label className="block space-y-1 font-medium"><span>Sum assured (INR)</span><input type="number" min={0} required value={sumAssured || ""} onChange={(e) => setSumAssured(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1 font-medium"><span>Premium amount (INR)</span><input type="number" min={0} required value={annualPremium || ""} onChange={(e) => setAnnualPremium(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1 font-medium"><span>Frequency</span><select value={frequency} onChange={(e) => setFrequency(e.target.value as StoredPolicy["frequency"])} className="field-input"><option value="yearly">Yearly</option><option value="half_yearly">Half-yearly</option><option value="quarterly">Quarterly</option><option value="monthly">Monthly</option></select></label>
            <label className="block space-y-1 font-medium"><span>Next due date</span><input type="date" value={nextDueDate} onChange={(e) => setNextDueDate(e.target.value)} className="field-input" /></label>
            <label className="block space-y-1 font-medium"><span>Policy term (years)</span><input type="number" min={1} max={60} value={termYears} onChange={(e) => setTermYears(Number(e.target.value))} className="field-input tabular-nums" /></label>
            <label className="block space-y-1 font-medium"><span>Status</span><select value={status} onChange={(e) => setStatus(e.target.value as StoredPolicy["status"])} className="field-input"><option value="active">Active</option><option value="lapsed">Lapsed</option><option value="matured">Matured</option></select></label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary !text-xs">Cancel</button>
            <button type="submit" className="btn-accent !text-xs">Save policy</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="h-40 rounded-[8px] bg-white border border-[var(--color-border)] animate-pulse" />
      ) : policies.length === 0 ? (
        <div className="surface-panel p-10 bg-white text-center space-y-3">
          <ShieldCheck className="w-7 h-7 text-[var(--color-text-muted)] mx-auto" />
          <h2 className="text-base font-bold text-[var(--color-navy)]">No policies tracked yet</h2>
          <p className="text-xs text-[var(--color-text-secondary)]">Add your active life insurance policies to track due dates and export .ics reminders.</p>
          <button type="button" onClick={() => setShowForm(true)} className="btn-primary !text-xs">
            <Plus className="w-3.5 h-3.5" /> Add first policy
          </button>
        </div>
      ) : (
        <div className="surface-panel bg-white overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-canvas)] border-b border-[var(--color-border)] text-[11px] uppercase text-[var(--color-text-muted)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Insurer / Type</th>
                <th className="px-4 py-3 font-semibold text-right">Sum Assured</th>
                <th className="px-4 py-3 font-semibold text-right">Premium</th>
                <th className="px-4 py-3 font-semibold">Next Due</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {policies.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[var(--color-navy)]">{p.insurerName}</p>
                    <p className="text-xs text-[var(--color-text-muted)] capitalize">{p.policyType.replace("_", " ")} · ****{p.policyNumberLast4 || "XXXX"}</p>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold">{formatINR(p.sumAssured)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-xs">{formatINR(p.annualPremium)} ({p.frequency})</td>
                  <td className="px-4 py-3 text-xs">{p.nextDueDate ? formatShortDate(p.nextDueDate) : "Not set"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold capitalize ${p.status === "active" ? "bg-[var(--color-teal-soft)] text-[var(--color-forest)]" : "bg-[var(--color-subtle)] text-[var(--color-text-muted)]"}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex gap-1.5">
                      {p.nextDueDate && (
                        <button
                          type="button"
                          onClick={() => {
                            window.location.href = `/api/policies/${p.id}/ics`;
                          }}
                          className="btn-secondary !h-8 !px-2.5 !text-xs"
                          title="Download calendar reminder (.ics)"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" /> .ics
                        </button>
                      )}
                      <button type="button" onClick={() => handleDelete(p.id)} className="btn-secondary !h-8 !px-2 !text-xs text-[var(--color-crimson)]" aria-label={`Delete ${p.insurerName}`}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
