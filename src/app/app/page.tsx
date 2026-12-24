"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Database,
  Download,
  FileSearch,
  FolderLock,
  MessageSquare,
  Plus,
  RotateCcw,
} from "lucide-react";
import { daysUntil, formatINR, formatINRCompact, formatShortDate, toTitleCaseName } from "@/lib/format";
import type { StoredActivityEvent, StoredAssessment, StoredVaultDocument } from "@/lib/server-store";

interface DashboardPayload {
  user: { fullName: string; email: string };
  summary: {
    latestAssessment: StoredAssessment | null;
    assessmentCount: number;
    vaultCount: number;
    decodedCount: number;
    simulationCount: number;
    familyCount: number;
    nomineeCount: number;
    chatCount: number;
    hasDemoRecords: boolean;
  };
  trend: {
    date: string;
    label: string;
    netRequirement: number;
    existingCover: number;
    protectionGap: number;
  }[];
  upcomingRenewals: StoredVaultDocument[];
  activity: StoredActivityEvent[];
  recommendedArticles: {
    slug: string;
    title: string;
    category: string;
    readingTimeMinutes: number;
  }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyDemo, setBusyDemo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (!res.ok) {
        setError("Could not load dashboard data. Please retry.");
        return;
      }
      setData((await res.json()) as DashboardPayload);
    } catch {
      setError("Network error while loading dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLoadDemo = async () => {
    setBusyDemo(true);
    setError(null);
    try {
      const res = await fetch("/api/demo/load", { method: "POST" });
      if (!res.ok) setError("Could not load sample persona.");
      else await loadDashboard();
    } finally {
      setBusyDemo(false);
    }
  };

  const handleResetDemo = async () => {
    setBusyDemo(true);
    setError(null);
    try {
      const res = await fetch("/api/demo/reset", { method: "POST" });
      if (!res.ok) setError("Could not reset sample data.");
      else await loadDashboard();
    } finally {
      setBusyDemo(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-12 w-72 rounded-[6px] bg-[var(--color-subtle)] animate-pulse" />
        <div className="h-32 rounded-[8px] bg-white border border-[var(--color-border)] animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-72 rounded-[8px] bg-white border border-[var(--color-border)] animate-pulse" />
          <div className="lg:col-span-4 h-72 rounded-[8px] bg-white border border-[var(--color-border)] animate-pulse" />
        </div>
      </div>
    );
  }

  const latest = data?.summary.latestAssessment ?? null;
  const coveredPct = latest
    ? latest.breakdown.netRequirement <= 0
      ? 100
      : Math.min(100, Math.round((latest.breakdown.existingCoverTotal / latest.breakdown.netRequirement) * 100))
    : 0;

  const nextSteps = [
    {
      label: "Complete your first protection assessment",
      done: (data?.summary.assessmentCount ?? 0) > 0,
      href: "/app/planner",
    },
    {
      label: "Add a family member or nominee record",
      done: (data?.summary.nomineeCount ?? 0) > 0,
      href: "/app/vault",
    },
    {
      label: "Decode a policy schedule PDF",
      done: (data?.summary.decodedCount ?? 0) > 0,
      href: "/app/decoder",
    },
    {
      label: "Store a policy with a renewal date in Vault",
      done: (data?.upcomingRenewals.length ?? 0) > 0,
      href: "/app/vault",
    },
    {
      label: "Ask a question in Bhasha Assistant",
      done: (data?.summary.chatCount ?? 0) > 0,
      href: "/app/assistant",
    },
  ];
  const doneCount = nextSteps.filter((s) => s.done).length;
  const userName = toTitleCaseName(data?.user.fullName ?? "Planner");
  const protectionScore =
    ((data?.summary.assessmentCount ?? 0) > 0 ? 25 : 0) +
    (latest ? Math.round((coveredPct / 100) * 35) : 0) +
    ((data?.summary.nomineeCount ?? 0) > 0 ? 15 : 0) +
    ((data?.summary.vaultCount ?? 0) > 0 ? 15 : 0) +
    ((data?.upcomingRenewals.length ?? 0) > 0 ? 10 : 0);

  return (
    <div className="space-y-6">
      {/* Consistent Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">
              Welcome, {userName}
            </h1>
            {data?.summary.hasDemoRecords && (
              <span
                title="Illustrative sample rows are loaded in your workspace. Click Reset sample data to remove them."
                className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-[var(--color-amber-soft)] text-[var(--color-navy)] border border-[var(--color-amber)]/40 text-[11px] font-semibold"
              >
                Sample data
              </span>
            )}
          </div>
          <p className="text-sm text-[var(--color-text-secondary)]">
            {latest
              ? `Based on your latest saved assessment (${formatShortDate(latest.createdAt)}).`
              : "Track your family protection gap, policy renewals, and readiness steps in one place."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {!data?.summary.hasDemoRecords ? (
            <button type="button" onClick={handleLoadDemo} disabled={busyDemo} className="btn-secondary !text-xs">
              <Database className="w-3.5 h-3.5" />
              {busyDemo ? "Loading..." : "Load sample persona"}
            </button>
          ) : (
            <button type="button" onClick={handleResetDemo} disabled={busyDemo} className="btn-secondary !text-xs text-[var(--color-crimson)]">
              <RotateCcw className="w-3.5 h-3.5" />
              Reset sample data
            </button>
          )}
          <Link href="/app/planner" className="btn-primary !text-xs">
            <Plus className="w-3.5 h-3.5" /> New assessment
          </Link>
        </div>
      </header>

      {error && (
        <div role="alert" className="rounded-[6px] border border-red-200 bg-[var(--color-crimson-soft)] px-4 py-3 text-sm text-[var(--color-crimson)] flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={loadDashboard} className="underline font-semibold text-xs cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* Single Summary Band with 4 Divider-Separated Figures + Horizontal Stacked Gap Bar */}
      <section className="surface-panel bg-white overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-border)]">
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Annual Income
            </p>
            <p className="text-xl font-extrabold tabular-nums text-[var(--color-navy)] mt-1" title={latest ? formatINR(latest.inputs.annualIncome) : ""}>
              {latest ? formatINRCompact(latest.inputs.annualIncome) : "Not set"}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5 tabular-nums">
              {latest ? `${latest.inputs.dependents} dependent(s)` : "Start planner"}
            </p>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Required Cover (Net)
            </p>
            <p className="text-xl font-extrabold tabular-nums text-[var(--color-navy)] mt-1" title={latest ? formatINR(latest.breakdown.netRequirement) : ""}>
              {latest ? formatINRCompact(latest.breakdown.netRequirement) : "Pending"}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              {latest ? `Over ${latest.inputs.yearsOfSupport} yrs support` : "After subtracting savings"}
            </p>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Existing Cover
            </p>
            <p className="text-xl font-extrabold tabular-nums text-[var(--color-forest)] mt-1" title={latest ? formatINR(latest.breakdown.existingCoverTotal) : ""}>
              {latest ? formatINRCompact(latest.breakdown.existingCoverTotal) : "Not assessed"}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5 tabular-nums">
              {latest ? `${coveredPct}% of net need` : "Personal + employer"}
            </p>
          </div>
          <div className="p-5 bg-[var(--color-canvas)]/50">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Protection Score
            </p>
            <p className="text-xl font-extrabold tabular-nums text-[var(--color-navy)] mt-1">
              {protectionScore} / 100
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5" title="25 assessment + 35 cover ratio + 15 nominee + 15 vault + 10 renewal">
              {latest ? `Gap: ${formatINRCompact(latest.breakdown.protectionGap)}` : "Calculated from your records"}
            </p>
          </div>
        </div>

        {/* Stacked Gap Bar */}
        <div className="px-5 py-3.5 border-t border-[var(--color-border)] bg-[var(--color-canvas)]/40">
          {latest ? (
            <div className="space-y-1.5">
              <div className="h-2.5 w-full rounded-[4px] bg-[var(--color-amber-soft)] overflow-hidden flex">
                <div className="h-full bg-[var(--color-teal)] gap-bar-fill" style={{ width: `${coveredPct}%` }} />
              </div>
              <div className="flex flex-wrap justify-between gap-2 text-[11px] text-[var(--color-text-secondary)] tabular-nums">
                <span>Existing cover: {formatINR(latest.breakdown.existingCoverTotal)} ({coveredPct}%)</span>
                <span>Estimated unmet gap: {formatINR(latest.breakdown.protectionGap)} ({Math.max(0, 100 - coveredPct)}%)</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-text-secondary)]">
              <span>No protection assessment saved yet. Complete the 6-step planner to generate your breakdown.</span>
              <Link href="/app/planner" className="font-semibold text-[var(--color-teal)] hover:underline inline-flex items-center gap-1">
                Start planner <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Main 2-Column Balanced Console Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Quick Actions Compact Row */}
          <div className="flex flex-wrap gap-2">
            <Link href="/app/simulator" className="btn-secondary !h-9 !text-xs">
              Compare scenarios
            </Link>
            <Link href="/app/decoder" className="btn-secondary !h-9 !text-xs">
              <FileSearch className="w-3.5 h-3.5" /> Decode policy PDF
            </Link>
            <Link href="/app/vault" className="btn-secondary !h-9 !text-xs">
              <FolderLock className="w-3.5 h-3.5" /> Open Vault
            </Link>
            <Link href="/app/assistant" className="btn-secondary !h-9 !text-xs">
              <MessageSquare className="w-3.5 h-3.5" /> Ask Bhasha Assistant
            </Link>
          </div>

          {/* Trend / Comparison Chart */}
          <section className="surface-panel p-5 bg-white space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[var(--color-navy)]">Assessment history trend</h2>
                <p className="text-xs text-[var(--color-text-muted)]">
                  Source: saved database assessments (INR). Educational estimate only.
                </p>
              </div>
              {latest && (
                <Link href="/app/reports" className="text-xs font-semibold text-[var(--color-teal)] hover:underline">
                  View all reports
                </Link>
              )}
            </div>

            {(data?.trend.length ?? 0) === 0 ? (
              <div className="py-10 text-center space-y-2 border-t border-[var(--color-border)]">
                <p className="text-sm text-[var(--color-text-secondary)]">
                  Save your first assessment to see how cover compares against household needs.
                </p>
                <Link href="/app/planner" className="btn-primary !text-xs">
                  Start Protection Planner
                </Link>
              </div>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.trend ?? []} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6E9ED" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#4A5A6A" }} />
                    <YAxis tickFormatter={(v) => formatINRCompact(Number(v))} tick={{ fontSize: 11, fill: "#4A5A6A" }} width={68} />
                    <Tooltip formatter={(val: number | string) => formatINR(Number(val))} contentStyle={{ borderRadius: "6px", border: "1px solid #E6E9ED", fontSize: "12px" }} />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar dataKey="existingCover" name="Existing cover" fill="#087F68" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="protectionGap" name="Estimated gap" fill="#D99A35" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* Activity Timeline */}
          <section className="surface-panel p-5 bg-white space-y-3">
            <h2 className="text-sm font-bold text-[var(--color-navy)]">Activity timeline</h2>
            {(data?.activity.length ?? 0) === 0 ? (
              <p className="text-xs text-[var(--color-text-secondary)] py-4 border-t border-[var(--color-border)]">
                Actions such as saving assessments, decoding PDFs, and updating Vault items appear here.
              </p>
            ) : (
              <ol className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)] text-xs">
                {data?.activity.slice(0, 6).map((event) => (
                  <li key={event.id} className="py-2.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--color-navy)]">{event.action}</p>
                      <p className="text-[var(--color-text-secondary)] mt-0.5">{event.detail}</p>
                    </div>
                    <time className="text-[11px] text-[var(--color-text-muted)] shrink-0 tabular-nums">
                      {formatShortDate(event.createdAt)}
                    </time>
                  </li>
                ))}
              </ol>
            )}
            {latest && (
              <div className="pt-2 border-t border-[var(--color-border)] flex justify-end">
                <a href={`/api/assessments/${latest.id}/pdf`} className="text-xs font-semibold text-[var(--color-teal)] hover:underline inline-flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" /> Download latest report PDF
                </a>
              </div>
            )}
          </section>
        </div>

        {/* Right Column (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Vertical Next Steps List */}
          <section className="surface-panel p-5 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--color-navy)]">Next steps</h2>
              <span className="text-xs font-semibold tabular-nums text-[var(--color-teal)]">
                {doneCount} / {nextSteps.length}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-[4px] bg-[var(--color-subtle)] overflow-hidden">
              <div
                className="h-full bg-[var(--color-teal)] gap-bar-fill"
                style={{ width: `${Math.round((doneCount / nextSteps.length) * 100)}%` }}
              />
            </div>
            <ul className="divide-y divide-[var(--color-border)] text-xs">
              {nextSteps.map((step) => (
                <li key={step.label}>
                  <Link href={step.href} className="flex items-start gap-2.5 py-2.5 hover:text-[var(--color-teal)]">
                    {step.done ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--color-forest)] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-[var(--color-text-muted)] shrink-0 mt-0.5" />
                    )}
                    <span className={step.done ? "line-through text-[var(--color-text-muted)]" : "font-medium text-[var(--color-navy)]"}>
                      {step.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Upcoming Renewals */}
          <section className="surface-panel p-5 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--color-navy)] inline-flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-[var(--color-teal)]" /> Upcoming renewals
              </h2>
              <Link href="/app/vault" className="text-xs font-semibold text-[var(--color-teal)] hover:underline">
                Manage
              </Link>
            </div>
            {(data?.upcomingRenewals.length ?? 0) === 0 ? (
              <p className="text-xs text-[var(--color-text-secondary)] py-3 border-t border-[var(--color-border)]">
                No renewal dates tracked yet. Add a policy inside Family Vault to get reminders.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)] text-xs">
                {data?.upcomingRenewals.map((doc) => {
                  const days = doc.renewalDate ? daysUntil(doc.renewalDate) : null;
                  return (
                    <li key={doc.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--color-navy)] truncate">{doc.title}</p>
                        <p className="text-[var(--color-text-muted)]">{doc.renewalDate ? formatShortDate(doc.renewalDate) : ""}</p>
                      </div>
                      {days !== null && (
                        <span className={`px-1.5 py-0.5 rounded-[4px] font-semibold tabular-nums shrink-0 ${days <= 30 ? "bg-[var(--color-amber-soft)] text-[var(--color-navy)]" : "bg-[var(--color-subtle)] text-[var(--color-text-secondary)]"}`}>
                          {days < 0 ? `${Math.abs(days)}d late` : `In ${days}d`}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Recommended Reading */}
          <section className="surface-panel p-5 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--color-navy)] inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[var(--color-teal)]" /> Recommended reading
              </h2>
              <Link href="/app/learn" className="text-xs font-semibold text-[var(--color-teal)] hover:underline">
                All guides
              </Link>
            </div>
            <ul className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)] text-xs">
              {(data?.recommendedArticles ?? []).map((art) => (
                <li key={art.slug}>
                  <Link href={`/learn/${art.slug}`} className="block py-2.5 hover:bg-[var(--color-canvas)] -mx-2 px-2 rounded-[4px]">
                    <p className="font-semibold text-[var(--color-navy)] leading-snug">{art.title}</p>
                    <p className="text-[var(--color-text-muted)] mt-0.5 inline-flex items-center gap-1">
                      <span>{art.category}</span>
                      <span>|</span>
                      <Clock className="w-3 h-3" /> {art.readingTimeMinutes} min
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
