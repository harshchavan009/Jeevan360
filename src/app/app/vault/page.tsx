"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, FolderLock, Plus, Search, Trash2, Upload, Users } from "lucide-react";
import { daysUntil, formatShortDate } from "@/lib/format";
import type { StoredFamilyMember } from "@/lib/server-store";

interface VaultDoc {
  id: string;
  title: string;
  category: "life_policy" | "health_policy" | "nominee_id" | "loan_schedule" | "other";
  insurerOrIssuer: string;
  policyNumberLast4: string;
  renewalDate: string | null;
  notes: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  isDemo: boolean;
  createdAt: string;
  downloadUrl: string;
}

const CATEGORY_LABELS: Record<VaultDoc["category"], string> = {
  life_policy: "Life Policy",
  health_policy: "Health Policy",
  nominee_id: "Nominee Record",
  loan_schedule: "Loan Schedule",
  other: "Other",
};

export default function VaultPage() {
  const [tab, setTab] = useState<"documents" | "family">("documents");
  const [docs, setDocs] = useState<VaultDoc[]>([]);
  const [members, setMembers] = useState<StoredFamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | VaultDoc["category"]>("all");
  const [sortBy, setSortBy] = useState<"newest" | "renewal">("newest");

  // Upload state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<VaultDoc["category"]>("life_policy");
  const [insurerOrIssuer, setInsurerOrIssuer] = useState("");
  const [policyNumberLast4, setPolicyNumberLast4] = useState("");
  const [renewalDate, setRenewalDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Member state
  const [mName, setMName] = useState("");
  const [mRel, setMRel] = useState<StoredFamilyMember["relationship"]>("spouse");
  const [mAge, setMAge] = useState(30);
  const [mDependent, setMDependent] = useState(true);
  const [mNominee, setMNominee] = useState(true);
  const [mShare, setMShare] = useState(100);
  const [mPhone, setMPhone] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [vRes, fRes] = await Promise.all([
        fetch("/api/vault", { cache: "no-store" }),
        fetch("/api/family", { cache: "no-store" }),
      ]);
      if (vRes.ok) setDocs(((await vRes.json()) as { documents: VaultDoc[] }).documents);
      if (fRes.ok) setMembers(((await fRes.json()) as { members: StoredFamilyMember[] }).members);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError("Please select a PDF, PNG, or JPG file.");
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("category", category);
      fd.append("insurerOrIssuer", insurerOrIssuer);
      fd.append("policyNumberLast4", policyNumberLast4);
      if (renewalDate) fd.append("renewalDate", renewalDate);
      fd.append("file", file);

      const res = await fetch("/api/vault", { method: "POST", body: fd });
      const data = (await res.json()) as { error?: string; document?: VaultDoc };
      if (!res.ok) {
        setError(data.error ?? "Upload failed.");
        return;
      }
      if (data.document) {
        setDocs((prev) => [data.document!, ...prev]);
        setTitle("");
        setInsurerOrIssuer("");
        setPolicyNumberLast4("");
        setRenewalDate("");
        setFile(null);
        setShowUpload(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/family", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: mName,
        relationship: mRel,
        age: mAge,
        isDependent: mDependent,
        isNominee: mNominee,
        nomineeSharePct: mNominee ? mShare : 0,
        phone: mPhone,
      }),
    });
    const data = (await res.json()) as { error?: string; member?: StoredFamilyMember };
    if (!res.ok) {
      setError(data.error ?? "Could not add family member.");
      return;
    }
    if (data.member) {
      setMembers((prev) => [...prev, data.member!]);
      setMName("");
      setMPhone("");
      setShowMemberForm(false);
    }
  };

  const handleDeleteDoc = async (id: string) => {
    const res = await fetch(`/api/vault/${id}`, { method: "DELETE" });
    if (res.ok) setDocs((prev) => prev.filter((d) => d.id !== id));
  };

  const handleDeleteMember = async (id: string) => {
    const res = await fetch(`/api/family?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    const arr = docs.filter((d) => {
      const catOk = categoryFilter === "all" || d.category === categoryFilter;
      const textOk =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.insurerOrIssuer.toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q);
      return catOk && textOk;
    });
    if (sortBy === "renewal") {
      return [...arr].sort((a, b) => (a.renewalDate ?? "9999").localeCompare(b.renewalDate ?? "9999"));
    }
    return arr;
  }, [docs, search, categoryFilter, sortBy]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Family Vault & Nominees</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Private policy archive, renewal tracking, and structured nominee records.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          {tab === "documents" ? (
            <button type="button" onClick={() => setShowUpload((v) => !v)} className="btn-primary !text-xs">
              <Plus className="w-3.5 h-3.5" /> {showUpload ? "Close form" : "Upload document"}
            </button>
          ) : (
            <button type="button" onClick={() => setShowMemberForm((v) => !v)} className="btn-primary !text-xs">
              <Plus className="w-3.5 h-3.5" /> {showMemberForm ? "Close form" : "Add member / nominee"}
            </button>
          )}
        </div>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--color-border)]">
        <button
          type="button"
          onClick={() => setTab("documents")}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
            tab === "documents" ? "border-[var(--color-teal)] text-[var(--color-navy)]" : "border-transparent text-[var(--color-text-muted)]"
          }`}
        >
          <FolderLock className="w-4 h-4" /> Documents ({docs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("family")}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
            tab === "family" ? "border-[var(--color-teal)] text-[var(--color-navy)]" : "border-transparent text-[var(--color-text-muted)]"
          }`}
        >
          <Users className="w-4 h-4" /> Family & Nominees ({members.length})
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-[6px] border border-red-200 bg-[var(--color-crimson-soft)] px-4 py-2.5 text-sm text-[var(--color-crimson)]">
          {error}
        </div>
      )}

      {tab === "documents" ? (
        <div className="space-y-4">
          {showUpload && (
            <form onSubmit={handleUpload} className="surface-panel p-5 bg-white space-y-4">
              <h2 className="text-sm font-bold text-[var(--color-navy)]">Add document to Vault</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label htmlFor="v-title" className="text-xs font-semibold text-[var(--color-navy)]">Document title</label>
                  <input id="v-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="field-input" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="v-cat" className="text-xs font-semibold text-[var(--color-navy)]">Category</label>
                  <select id="v-cat" value={category} onChange={(e) => setCategory(e.target.value as VaultDoc["category"])} className="field-input">
                    {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => <option key={k} value={k}>{lbl}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="v-ins" className="text-xs font-semibold text-[var(--color-navy)]">Provider / Insurer</label>
                  <input id="v-ins" value={insurerOrIssuer} onChange={(e) => setInsurerOrIssuer(e.target.value)} className="field-input" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="v-l4" className="text-xs font-semibold text-[var(--color-navy)]">Policy # (last 4)</label>
                  <input id="v-l4" maxLength={8} value={policyNumberLast4} onChange={(e) => setPolicyNumberLast4(e.target.value)} className="field-input" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="v-ren" className="text-xs font-semibold text-[var(--color-navy)]">Renewal / due date</label>
                  <input id="v-ren" type="date" value={renewalDate} onChange={(e) => setRenewalDate(e.target.value)} className="field-input" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="v-file" className="text-xs font-semibold text-[var(--color-navy)]">File (PDF, PNG, JPG max 5 MB)</label>
                  <input id="v-file" type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="field-input !py-1.5 text-xs" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowUpload(false)} className="btn-secondary !text-xs">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-accent !text-xs"><Upload className="w-3.5 h-3.5" /> {submitting ? "Uploading..." : "Save document"}</button>
              </div>
            </form>
          )}

          {/* Fixed Toolbar with Real Search Input, Filter, Sort */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="vault-q" className="sr-only">Search documents</label>
              <input
                id="vault-q"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by document name or insurer..."
                className="field-input !pl-9 !pr-14"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-navy)] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as "all" | VaultDoc["category"])} className="field-input sm:w-44" aria-label="Filter category">
              <option value="all">All categories</option>
              {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => <option key={k} value={k}>{lbl}</option>)}
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "newest" | "renewal")} className="field-input sm:w-44" aria-label="Sort documents">
              <option value="newest">Sort: Newest</option>
              <option value="renewal">Sort: Renewal soonest</option>
            </select>
          </div>

          {loading ? (
            <div className="h-40 rounded-[8px] bg-white border border-[var(--color-border)] animate-pulse" />
          ) : docs.length === 0 ? (
            <div className="surface-panel p-10 bg-white text-center space-y-3">
              <FolderLock className="w-7 h-7 text-[var(--color-text-muted)] mx-auto" />
              <h2 className="text-base font-bold text-[var(--color-navy)]">Your vault is empty</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Store your life policy schedule, nominee records, and loan statements securely.
              </p>
              <button type="button" onClick={() => setShowUpload(true)} className="btn-primary !text-xs">
                <Plus className="w-3.5 h-3.5" /> Upload first document
              </button>
            </div>
          ) : filteredDocs.length === 0 ? (
            <div className="surface-panel p-8 bg-white text-center text-sm text-[var(--color-text-secondary)] space-y-2">
              <p>No vault documents match your filter.</p>
              <button type="button" onClick={() => { setSearch(""); setCategoryFilter("all"); }} className="text-xs font-semibold text-[var(--color-teal)] hover:underline cursor-pointer">
                Clear filters
              </button>
            </div>
          ) : (
            <div className="surface-panel bg-white overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--color-canvas)] border-b border-[var(--color-border)] text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Document</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {filteredDocs.map((doc) => {
                    const days = doc.renewalDate ? daysUntil(doc.renewalDate) : null;
                    const badgeText =
                      days === null ? "Active" : days < 0 ? "Expired / Overdue" : days <= 30 ? `Renews in ${days}d` : "Active";
                    const badgeCls =
                      days !== null && days < 0
                        ? "bg-[var(--color-crimson-soft)] text-[var(--color-crimson)]"
                        : days !== null && days <= 30
                          ? "bg-[var(--color-amber-soft)] text-[var(--color-navy)]"
                          : "bg-[var(--color-teal-soft)] text-[var(--color-forest)]";
                    return (
                      <tr key={doc.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[var(--color-navy)]">{doc.title}</p>
                          <p className="text-xs text-[var(--color-text-muted)]">
                            {doc.insurerOrIssuer || "No issuer"} · {doc.policyNumberLast4 ? `****${doc.policyNumberLast4}` : "No number"}
                            {doc.isDemo ? " · Sample data" : ""}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-[var(--color-text-secondary)] whitespace-nowrap">{CATEGORY_LABELS[doc.category]}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-0.5 rounded-[4px] text-[11px] font-semibold ${badgeCls}`}>{badgeText}</span>
                          {doc.renewalDate && <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">{formatShortDate(doc.renewalDate)}</p>}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex gap-1.5">
                            <a href={doc.downloadUrl} target="_blank" rel="noreferrer" className="btn-secondary !h-8 !px-2.5 !text-xs"><Download className="w-3.5 h-3.5" /> Open</a>
                            <button type="button" onClick={() => handleDeleteDoc(doc.id)} className="btn-secondary !h-8 !px-2 !text-xs text-[var(--color-crimson)]" aria-label={`Delete ${doc.title}`}><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {showMemberForm && (
            <form onSubmit={handleAddMember} className="surface-panel p-5 bg-white space-y-4">
              <h2 className="text-sm font-bold text-[var(--color-navy)]">Add family member or nominee</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1"><label htmlFor="m-name" className="text-xs font-semibold">Full name</label><input id="m-name" required value={mName} onChange={(e) => setMName(e.target.value)} className="field-input" /></div>
                <div className="space-y-1"><label htmlFor="m-rel" className="text-xs font-semibold">Relationship</label><select id="m-rel" value={mRel} onChange={(e) => setMRel(e.target.value as StoredFamilyMember["relationship"])} className="field-input"><option value="spouse">Spouse</option><option value="child">Child</option><option value="parent">Parent</option><option value="sibling">Sibling</option><option value="other">Other</option></select></div>
                <div className="space-y-1"><label htmlFor="m-age" className="text-xs font-semibold">Age</label><input id="m-age" type="number" min={0} max={110} value={mAge} onChange={(e) => setMAge(Number(e.target.value))} className="field-input" /></div>
                <div className="space-y-1"><label htmlFor="m-phone" className="text-xs font-semibold">Emergency phone</label><input id="m-phone" value={mPhone} onChange={(e) => setMPhone(e.target.value)} className="field-input" /></div>
                <div className="space-y-1"><label htmlFor="m-share" className="text-xs font-semibold">Nominee share %</label><input id="m-share" type="number" min={0} max={100} value={mShare} onChange={(e) => setMShare(Number(e.target.value))} className="field-input" disabled={!mNominee} /></div>
                <div className="flex items-end gap-4 pb-2 text-xs">
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={mDependent} onChange={(e) => setMDependent(e.target.checked)} /> Dependent</label>
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={mNominee} onChange={(e) => setMNominee(e.target.checked)} /> Nominee</label>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowMemberForm(false)} className="btn-secondary !text-xs">Cancel</button>
                <button type="submit" className="btn-accent !text-xs">Save record</button>
              </div>
            </form>
          )}

          {members.length === 0 ? (
            <div className="surface-panel p-8 bg-white text-center text-sm text-[var(--color-text-secondary)]">
              No family members or nominees recorded yet.
            </div>
          ) : (
            <div className="surface-panel bg-white overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--color-canvas)] border-b border-[var(--color-border)] text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Relationship</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Share</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {members.map((m) => (
                    <tr key={m.id}>
                      <td className="px-4 py-3 font-semibold text-[var(--color-navy)]">{m.name}<span className="block text-xs font-normal text-[var(--color-text-muted)]">Age {m.age}{m.phone ? ` · ${m.phone}` : ""}</span></td>
                      <td className="px-4 py-3 capitalize text-xs">{m.relationship}</td>
                      <td className="px-4 py-3 text-xs space-x-1.5">
                        {m.isDependent && <span className="px-2 py-0.5 rounded-[4px] bg-[var(--color-subtle)] text-[var(--color-navy)] font-medium">Dependent</span>}
                        {m.isNominee && <span className="px-2 py-0.5 rounded-[4px] bg-[var(--color-teal-soft)] text-[var(--color-forest)] font-semibold">Nominee</span>}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-xs font-semibold">{m.isNominee ? `${m.nomineeSharePct}%` : "N/A"}</td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" onClick={() => handleDeleteMember(m.id)} className="text-[var(--color-crimson)] hover:underline text-xs cursor-pointer">Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
