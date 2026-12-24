"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, ChevronDown, Circle, LifeBuoy, PhoneCall } from "lucide-react";

const LIFE_CLAIMS_CHECKLIST = [
  { id: "life_policy", label: "Active life insurance policy schedule stored", category: "life_policy" },
  { id: "nominee_id", label: "Nominee ID and relationship proof verified", category: "nominee_id" },
  { id: "receipts", label: "Recent premium payment receipts archived", category: "other" },
  { id: "loan_schedule", label: "Home loan / liability statement (for assigned policies)", category: "loan_schedule" },
  { id: "proposal", label: "Proposal form copy & disclosures accessible", category: "life_policy" },
  { id: "bank_note", label: "Reminder: keep payout bank details handy (do not store account numbers here)", category: "reminder" },
];

const HELP_FAQS = [
  { q: "What is the purpose of JEEVAN360?", a: "It is an independent educational prototype helping first-time Indian buyers estimate a life insurance protection gap, decode policy PDFs, and organize documents." },
  { q: "Is this an official SBI Life Insurance product?", a: "No. JEEVAN360 is built independently for the SBI Life IdeationX 3.0 competition and does not sell or issue insurance policies." },
  { q: "How is my protection gap calculated?", a: "Net Requirement = Liabilities + Present Value of Future Expenses + Goals - Savings & Investments. Gap = max(0, Net Requirement - Existing Cover)." },
  { q: "Are employer group term policies permanent?", a: "No. Group cover usually ends when you leave or change employers. Enter personal and employer cover separately inside the planner." },
  { q: "What is the 30-day free-look period?", a: "Under IRDAI's 2024 framework, you generally have 30 days from receiving the life policy document to review terms and request cancellation if needed." },
  { q: "What is the difference between policy term and PPT?", a: "Policy term is how long life cover stays active. Premium Payment Term (PPT) is how many years you pay premiums." },
  { q: "Why should I update my nominee under Section 39?", a: "Accurate nomination for spouse, parents, or children reduces claim settlement friction and ensures proceeds reach the intended family member." },
  { q: "Does the Policy Decoder replace my signed policy?", a: "No. Always verify terms, exclusions, and waiting periods against the original signed policy contract." },
  { q: "How private are my uploaded files?", a: "Files are validated server-side, stored outside the public web directory, and accessed only through short-expiry signed URLs tied to your account." },
  { q: "Can I export or delete all my data?", a: "Yes. Visit Settings -> Privacy & Data to download a complete JSON export or permanently delete your account and stored records." },
];

export default function ClaimsPage() {
  const [presentCategories, setPresentCategories] = useState<string[]>([]);
  const [openFaq, setOpenFaq] = useState<number>(0);

  // Callback state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredTime, setPreferredTime] = useState<"morning" | "afternoon" | "evening">("evening");
  const [topic, setTopic] = useState("Understanding my protection gap");
  const [consentGiven, setConsentGiven] = useState(false);
  const [cbMsg, setCbMsg] = useState<string | null>(null);
  const [cbErr, setCbErr] = useState<string | null>(null);

  // Support ticket state
  const [tName, setTName] = useState("");
  const [tEmail, setTEmail] = useState("");
  const [tSubject, setTSubject] = useState("");
  const [tMessage, setTMessage] = useState("");
  const [tMsg, setTMsg] = useState<string | null>(null);
  const [tErr, setTErr] = useState<string | null>(null);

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
    setCbMsg(null);
    setCbErr(null);
    if (!/^[6-9]\d{9}$/.test(phone.replace(/[^\d]/g, ""))) {
      setCbErr("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    const res = await fetch("/api/callbacks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, preferredTime, topic, consentGiven }),
    });
    const data = (await res.json()) as { error?: string; message?: string };
    if (!res.ok) setCbErr(data.error ?? "Unable to save request.");
    else {
      setCbMsg(data.message ?? "Saved in the prototype database (not sent to any insurer).");
      setName("");
      setPhone("");
      setConsentGiven(false);
    }
  };

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTMsg(null);
    setTErr(null);
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: tName, email: tEmail, subject: tSubject, message: tMessage }),
    });
    const data = (await res.json()) as { error?: string; message?: string };
    if (!res.ok) setTErr(data.error ?? "Unable to submit ticket.");
    else {
      setTMsg(data.message ?? "Support request saved.");
      setTSubject("");
      setTMessage("");
    }
  };

  return (
    <div className="space-y-6">
      <header className="pb-4 border-b border-[var(--color-border)] space-y-1">
        <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Life Claims Readiness & Help Centre</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Life insurance claim preparation checklist linked automatically to your Family Vault, plus FAQs and support.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 surface-panel p-6 bg-white space-y-4">
          <h2 className="text-base font-bold text-[var(--color-navy)]">Life insurance claims checklist</h2>
          <ul className="divide-y divide-[var(--color-border)] text-sm">
            {LIFE_CLAIMS_CHECKLIST.map((item) => {
              const ready = item.category !== "reminder" && presentCategories.includes(item.category);
              return (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <span className="inline-flex items-start gap-2.5">
                    {ready ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--color-forest)] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-[var(--color-text-muted)] shrink-0 mt-0.5" />
                    )}
                    <span className={`text-xs sm:text-sm ${ready ? "text-[var(--color-navy)] font-medium" : "text-[var(--color-text-secondary)]"}`}>
                      {item.label}
                    </span>
                  </span>
                  {item.category !== "reminder" && !ready && (
                    <Link href="/app/vault" className="text-xs font-semibold text-[var(--color-teal)] hover:underline shrink-0">
                      Add to Vault
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="lg:col-span-6 surface-panel p-6 bg-white space-y-4">
          <h2 className="text-base font-bold text-[var(--color-navy)] inline-flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-[var(--color-teal)]" /> Request a callback (prototype)
          </h2>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Stored locally in the prototype database to demonstrate consented handoff. Not sent to any external insurer.
          </p>
          {cbErr && <div role="alert" className="rounded-[6px] bg-[var(--color-crimson-soft)] text-[var(--color-crimson)] px-3 py-2 text-xs">{cbErr}</div>}
          {cbMsg && <div role="status" className="rounded-[6px] bg-[var(--color-teal-soft)] text-[var(--color-forest)] px-3 py-2 text-xs">{cbMsg}</div>}
          <form onSubmit={submitCallback} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium"><span>Name</span><input required value={name} onChange={(e) => setName(e.target.value)} className="field-input" /></label>
              <label className="block space-y-1 text-xs font-medium"><span>Mobile (10-digit Indian)</span><input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" className="field-input tabular-nums" /></label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium">
                <span>Preferred time</span>
                <select value={preferredTime} onChange={(e) => setPreferredTime(e.target.value as "morning" | "afternoon" | "evening")} className="field-input">
                  <option value="morning">Morning (9 AM to 12 PM)</option>
                  <option value="afternoon">Afternoon (12 PM to 4 PM)</option>
                  <option value="evening">Evening (4 PM to 7 PM)</option>
                </select>
              </label>
              <label className="block space-y-1 text-xs font-medium">
                <span>Topic</span>
                <select value={topic} onChange={(e) => setTopic(e.target.value)} className="field-input">
                  <option value="Understanding my protection gap">Understanding my protection gap</option>
                  <option value="Policy document review">Policy document review</option>
                  <option value="Nominee update guidance">Nominee update guidance</option>
                  <option value="General life insurance question">General life insurance question</option>
                </select>
              </label>
            </div>
            <label className="flex items-start gap-2 text-xs text-[var(--color-text-secondary)]">
              <input type="checkbox" checked={consentGiven} onChange={(e) => setConsentGiven(e.target.checked)} className="mt-0.5" />
              <span>I consent to storing this request inside the JEEVAN360 prototype database.</span>
            </label>
            <button type="submit" className="btn-primary !text-xs">Save callback request</button>
          </form>
        </section>
      </div>

      {/* Help Centre: 10 FAQs + Support Ticket Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 surface-panel bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
            <h2 className="text-sm font-bold text-[var(--color-navy)]">Frequently Asked Questions ({HELP_FAQS.length})</h2>
          </div>
          <div className="divide-y divide-[var(--color-border)]">
            {HELP_FAQS.map((item, idx) => (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-5 py-3 flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-semibold text-[var(--color-navy)] hover:bg-[var(--color-canvas)] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 text-[var(--color-text-muted)] transition-transform ${openFaq === idx ? "rotate-180" : ""}`} />
                </button>
                {openFaq === idx && (
                  <p className="px-5 pb-3.5 text-xs text-[var(--color-text-secondary)] leading-relaxed">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 surface-panel p-5 bg-white space-y-4">
          <h2 className="text-sm font-bold text-[var(--color-navy)] inline-flex items-center gap-2">
            <LifeBuoy className="w-4 h-4 text-[var(--color-teal)]" /> Submit a support ticket
          </h2>
          {tErr && <div role="alert" className="rounded-[6px] bg-[var(--color-crimson-soft)] text-[var(--color-crimson)] px-3 py-2 text-xs">{tErr}</div>}
          {tMsg && <div role="status" className="rounded-[6px] bg-[var(--color-teal-soft)] text-[var(--color-forest)] px-3 py-2 text-xs">{tMsg}</div>}
          <form onSubmit={submitTicket} className="space-y-3 text-xs">
            <label className="block space-y-1 font-medium"><span>Your name</span><input required value={tName} onChange={(e) => setTName(e.target.value)} className="field-input" /></label>
            <label className="block space-y-1 font-medium"><span>Email</span><input type="email" required value={tEmail} onChange={(e) => setTEmail(e.target.value)} className="field-input" /></label>
            <label className="block space-y-1 font-medium"><span>Subject</span><input required value={tSubject} onChange={(e) => setTSubject(e.target.value)} className="field-input" /></label>
            <label className="block space-y-1 font-medium"><span>Details</span><textarea required rows={3} value={tMessage} onChange={(e) => setTMessage(e.target.value)} className="field-input" /></label>
            <button type="submit" className="btn-secondary !text-xs">Submit ticket</button>
          </form>
        </section>
      </div>
    </div>
  );
}
