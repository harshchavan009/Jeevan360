"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSearch,
  FolderLock,
  Trash2,
  Upload,
} from "lucide-react";
import { formatShortDate } from "@/lib/format";
import type { DecodedPolicyResult } from "@/lib/pdf-tools";

interface DecodedRecord {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  isDemo: boolean;
  createdAt: string;
  downloadUrl: string;
  result: DecodedPolicyResult;
}

const PROCESSING_STAGES = ["Uploaded", "Validated", "Extracting text", "Analysing", "Ready"];

export default function DecoderPage() {
  const [records, setRecords] = useState<DecodedRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<number>(1);
  const [stageIdx, setStageIdx] = useState<number>(-1);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRecords = useCallback(async () => {
    try {
      const res = await fetch("/api/decoder", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { decodedPolicies: DecodedRecord[] };
      setRecords(data.decodedPolicies);
      if (data.decodedPolicies.length > 0) {
        setSelectedId((prev) => prev ?? data.decodedPolicies[0]!.id);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files (.pdf) are supported.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File exceeds the 5 MB upload limit.");
      return;
    }

    setUploading(true);
    setStageIdx(0);
    window.setTimeout(() => setStageIdx(1), 150);
    window.setTimeout(() => setStageIdx(2), 300);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/decoder", { method: "POST", body: formData });
      setStageIdx(3);
      const data = (await res.json()) as { error?: string; decodedPolicy?: DecodedRecord };
      if (!res.ok) {
        setError(data.error ?? "Failed to decode PDF.");
        setStageIdx(-1);
        return;
      }
      setStageIdx(4);
      if (data.decodedPolicy) {
        setRecords((prev) => [data.decodedPolicy!, ...prev]);
        setSelectedId(data.decodedPolicy.id);
        setActivePage(1);
      }
    } catch {
      setError("Network error while uploading PDF.");
      setStageIdx(-1);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/decoder/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRecords((prev) => {
        const next = prev.filter((r) => r.id !== id);
        if (selectedId === id) setSelectedId(next[0]?.id ?? null);
        return next;
      });
    }
  };

  const handleTrySamplePolicy = async () => {
    setError(null);
    setUploading(true);
    setStageIdx(0);
    try {
      const sampleRes = await fetch("/api/decoder/sample");
      if (!sampleRes.ok) {
        setError("Could not load sample policy PDF.");
        setStageIdx(-1);
        return;
      }
      const blob = await sampleRes.blob();
      const file = new File([blob], "JEEVAN360_Fictional_Sample_Life_Policy.pdf", {
        type: "application/pdf",
      });
      setStageIdx(2);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/decoder", { method: "POST", body: fd });
      const data = (await res.json()) as { error?: string; decodedPolicy?: DecodedRecord };
      if (!res.ok) {
        setError(data.error ?? "Failed to decode sample PDF.");
        setStageIdx(-1);
        return;
      }
      setStageIdx(4);
      if (data.decodedPolicy) {
        setRecords((prev) => [data.decodedPolicy!, ...prev]);
        setSelectedId(data.decodedPolicy.id);
        setActivePage(1);
      }
    } finally {
      setUploading(false);
    }
  };

  const active = records.find((r) => r.id === selectedId) ?? null;

  return (
    <div className="space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Policy Decoder</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Two-pane review screen with PDF preview, exact page references, and honest &ldquo;Not found&rdquo; handling.
          </p>
        </div>

        {records.length > 0 && (
          <label className="btn-primary cursor-pointer shrink-0">
            <Upload className="w-4 h-4" />
            {uploading ? "Decoding..." : "Upload policy PDF"}
            <input type="file" accept=".pdf,application/pdf" onChange={handleUpload} className="sr-only" disabled={uploading} />
          </label>
        )}
      </header>

      {/* Processing stages */}
      {stageIdx >= 0 && (
        <div className="surface-panel bg-white px-4 py-3 flex flex-wrap items-center gap-3 text-xs">
          {PROCESSING_STAGES.map((st, idx) => (
            <span
              key={st}
              className={`inline-flex items-center gap-1 font-semibold ${
                idx <= stageIdx ? "text-[var(--color-forest)]" : "text-[var(--color-text-muted)]"
              }`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 ${idx <= stageIdx ? "opacity-100" : "opacity-30"}`} />
              {st}
            </span>
          ))}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-[6px] border border-red-200 bg-[var(--color-crimson-soft)] px-4 py-3 text-sm text-[var(--color-crimson)]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-64 rounded-[8px] bg-white border border-[var(--color-border)] animate-pulse" />
      ) : records.length === 0 ? (
        <div className="surface-panel p-10 bg-white text-center space-y-4 border-2 border-dashed border-[var(--color-border)]">
          <FileSearch className="w-8 h-8 text-[var(--color-teal)] mx-auto" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[var(--color-navy)]">Upload a life policy PDF to decode</h2>
            <p className="text-xs text-[var(--color-text-secondary)] max-w-md mx-auto">
              Accepted format: PDF only (max 5 MB). Files are checked for genuine PDF signatures and stored privately.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            <label className="btn-primary !text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Choose PDF file
              <input type="file" accept=".pdf,application/pdf" onChange={handleUpload} className="sr-only" disabled={uploading} />
            </label>
            <button type="button" onClick={handleTrySamplePolicy} disabled={uploading} className="btn-accent !text-xs">
              Try with sample policy
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.href = "/api/decoder/sample?download=1";
              }}
              className="btn-secondary !text-xs"
            >
              <Download className="w-3.5 h-3.5" /> Download fictional specimen
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Document Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {records.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(rec.id);
                    setActivePage(1);
                  }}
                  className={`px-3 py-1.5 rounded-[6px] border text-xs font-semibold cursor-pointer ${
                    selectedId === rec.id
                      ? "bg-[var(--color-navy)] text-white border-[var(--color-navy)]"
                      : "bg-white text-[var(--color-navy)] border-[var(--color-border)]"
                  }`}
                >
                  {rec.fileName} {rec.isDemo ? "(Sample)" : ""}
                </button>
              ))}
            </div>

            {active && (
              <div className="flex flex-wrap gap-2">
                <Link href="/app/vault" className="btn-secondary !h-8 !px-3 !text-xs">
                  <FolderLock className="w-3.5 h-3.5" /> Save to Vault
                </Link>
                <a href={active.downloadUrl} target="_blank" rel="noreferrer" className="btn-secondary !h-8 !px-3 !text-xs">
                  <Download className="w-3.5 h-3.5" /> Open PDF
                </a>
                <button type="button" onClick={() => handleDelete(active.id)} className="btn-secondary !h-8 !px-3 !text-xs text-[var(--color-crimson)]">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            )}
          </div>

          {active && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Pane: PDF Preview */}
              <div className="lg:col-span-6 surface-panel bg-white overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[var(--color-border)] bg-[var(--color-canvas)] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--color-navy)]">
                    PDF Preview · Page {activePage} of {active.result.pageCount}
                  </span>
                  <span className="text-[var(--color-text-muted)]">{formatShortDate(active.createdAt)}</span>
                </div>
                <iframe
                  key={`${active.id}-p${activePage}`}
                  src={`${active.downloadUrl}#page=${activePage}`}
                  title={active.fileName}
                  className="w-full h-[520px] bg-slate-100"
                />
              </div>

              {/* Right Pane: Extracted Fields */}
              <div className="lg:col-span-6 surface-panel bg-white overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[var(--color-border)] bg-[var(--color-canvas)] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--color-navy)]">Extracted fields</span>
                  <span className="text-[var(--color-text-muted)]">
                    {active.result.fields.filter((f) => f.found).length}/{active.result.fields.length} found
                  </span>
                </div>

                {active.result.warnings.length > 0 && (
                  <div className="m-3 rounded-[6px] bg-[var(--color-amber-soft)] border border-[var(--color-amber)]/40 p-2.5 text-xs text-[var(--color-navy)] flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-[var(--color-amber)] shrink-0 mt-0.5" />
                    <span>{active.result.warnings.join(" ")}</span>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[var(--color-border)] text-[var(--color-text-muted)] uppercase">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">Field</th>
                        <th className="px-4 py-2.5 font-semibold">Value</th>
                        <th className="px-4 py-2.5 font-semibold text-right">Page</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                      {active.result.fields.map((field) => (
                        <tr key={field.key}>
                          <td className="px-4 py-2.5 font-semibold text-[var(--color-navy)] whitespace-nowrap">{field.label}</td>
                          <td className="px-4 py-2.5">
                            {field.found ? (
                              <span className="text-[var(--color-text)]">{field.value}</span>
                            ) : (
                              <span className="inline-flex px-2 py-0.5 rounded-[4px] bg-[var(--color-subtle)] text-[var(--color-text-muted)] italic">
                                Not found in document
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right whitespace-nowrap">
                            {field.pageNumber ? (
                              <button
                                type="button"
                                onClick={() => setActivePage(field.pageNumber!)}
                                className="text-[var(--color-teal)] font-semibold hover:underline cursor-pointer tabular-nums"
                              >
                                Jump p.{field.pageNumber}
                              </button>
                            ) : (
                              <span className="text-[var(--color-text-muted)]">N/A</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="px-4 py-3 border-t border-[var(--color-border)] bg-[var(--color-amber-soft)]/50 text-[11px] text-[var(--color-navy)]">
                  Summary only. Always verify against the signed original policy contract before making claim or cancellation decisions.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
