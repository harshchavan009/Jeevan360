"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Circle, PhoneCall } from "lucide-react";

const CHECKLIST_ITEMS = [
  { id: "life_policy", label: "Active life insurance policy schedule stored", category: "life_policy" },
  { id: "nominee_id", label: "Nominee ID / relationship record verified", category: "nominee_id" },
  { id: "health_policy", label: "Health insurance summary archived", category: "health_policy" },
  { id: "loan_schedule", label: "Home loan / liability statement recorded", category: "loan_schedule" },
];

export default function ClaimsPage() {
  const [presentCategories, setPresentCategories] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredTime, setPreferredTime] = useState<"morning" | "afternoon" | "evening">("evening");
  const [topic, setTopic] = useState("Understanding my protection gap");
  const [consentGiven, setConsentGiven] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/vault")
      .then((r) => (r.ok ? r.json() : { documents: [] }))
      .then((d: { documents: { category: string }[] }) =>
        setPresentCategories(Array.from(new Set(d.documents.map((doc) => doc.category))))
      )
      .catch(() => {});
  }, []);

  const submitCallback = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/callbacks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, preferredTime, topic, consentGiven }),
    });
    const data = (await res.json()) as { error?: string; message?: string };
    if (!res.ok) setErr(data.error ?? "Unable to save request.");
    else {
      setMsg(data.message ?? "Saved.");
      setName("");
      setPhone("");
      setConsentGiven(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="pb-4 border-b border-[var(--color-border)] space-y-1">
        <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Claims Readiness & Support</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Automatically checked against categories currently stored in your Family Vault.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 surface-panel p-6 bg-white space-y-4">
          <h2 className="text-base font-bold text-[var(--color-navy)]">Document readiness checklist</h2>
          <ul className="divide-y divide-[var(--color-border)] text-sm">
            {CHECKLIST_ITEMS.map((item) => {
              const ready = presentCategories.includes(item.category);
              return (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2.5">
                    {ready ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--color-forest)] shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-[var(--color-text-muted)] shrink-0" />
                    )}
                    <span className={ready ? "text-[var(--color-navy)] font-medium" : "text-[var(--color-text-secondary)]"}>
                      {item.label}
                    </span>
                  </span>
                  {!ready && (
                    <Link href="/app/vault" className="text-xs font-semibold text-[var(--color-teal)] hover:underline shrink-0">
                      Add to Vault
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-[var(--color-text-muted)] bg-[var(--color-canvas)] rounded-[6px] p-3">
            In an actual claim, insurers also typically request a death certificate, claim form, nominee ID, and cancelled cheque. Always contact the insurer&apos;s official claims desk.
          </p>
        </section>

        <section className="lg:col-span-6 surface-panel p-6 bg-white space-y-4">
          <h2 className="text-base font-bold text-[var(--color-navy)] inline-flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-[var(--color-teal)]" /> Request a callback (prototype)
          </h2>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Demonstrates consented advisor handoff storage. Requests are stored locally and are NOT sent to any external insurer.
          </p>
          {err && <div role="alert" className="rounded-[6px] bg-[var(--color-crimson-soft)] text-[var(--color-crimson)] px-3 py-2 text-xs">{err}</div>}
          {msg && <div role="status" className="rounded-[6px] bg-[var(--color-teal-soft)] text-[var(--color-forest)] px-3 py-2 text-xs">{msg}</div>}
          <form onSubmit={submitCallback} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium"><span>Name</span><input required value={name} onChange={(e) => setName(e.target.value)} className="field-input" /></label>
              <label className="block space-y-1 text-xs font-medium"><span>Phone</span><input required value={phone} onChange={(e) => setPhone(e.target.value)} className="field-input" /></label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium"><span>Preferred time</span><select value={preferredTime} onChange={(e) => setPreferredTime(e.target.value as "morning" | "afternoon" | "evening")} className="field-input"><option value="morning">Morning</option><option value="afternoon">Afternoon</option><option value="evening">Evening</option></select></label>
              <label className="block space-y-1 text-xs font-medium"><span>Topic</span><input required value={topic} onChange={(e) => setTopic(e.target.value)} className="field-input" /></label>
            </div>
            <label className="flex items-start gap-2 text-xs text-[var(--color-text-secondary)]">
              <input type="checkbox" checked={consentGiven} onChange={(e) => setConsentGiven(e.target.checked)} className="mt-0.5" />
              <span>I consent to storing this request inside the JEEVAN360 prototype database.</span>
            </label>
            <button type="submit" className="btn-primary !text-xs">Save callback request</button>
          </form>
        </section>
      </div>
    </div>
  );
}
