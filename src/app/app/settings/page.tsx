"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Download, Trash2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { SupportedLanguage } from "@/lib/knowledge-base";

interface Prefs {
  renewalReminders: boolean;
  assessmentSaved: boolean;
  policyDecoded: boolean;
  nomineeReview: boolean;
}

export default function SettingsPage() {
  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [prefs, setPrefs] = useState<Prefs>({
    renewalReminders: true,
    assessmentSaved: true,
    policyDecoded: true,
    nomineeReview: true,
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { user?: { fullName: string; email: string; preferredLanguage: SupportedLanguage }; notificationPrefs?: Prefs } | null) => {
        if (!d?.user) return;
        setFullName(d.user.fullName);
        setEmail(d.user.email);
        if (d.notificationPrefs) setPrefs(d.notificationPrefs);
      })
      .catch(() => {});
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setError(null);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, preferredLanguage: language, notificationPrefs: prefs }),
    });
    if (!res.ok) setError("Could not save settings.");
    else setStatus("Profile and notification preferences saved.");
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setError(null);
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) setError(d.error ?? "Password update failed.");
    else {
      setStatus("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
    }
  };

  const deleteAccount = async () => {
    const res = await fetch("/api/settings", { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <header className="pb-4 border-b border-[var(--color-border)] space-y-1">
        <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Settings & Privacy</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Manage your profile, notification rules, password, data export, and account deletion.
        </p>
      </header>

      {error && <div role="alert" className="rounded-[6px] bg-[var(--color-crimson-soft)] text-[var(--color-crimson)] px-4 py-2.5 text-sm">{error}</div>}
      {status && <div role="status" className="rounded-[6px] bg-[var(--color-teal-soft)] text-[var(--color-forest)] px-4 py-2.5 text-sm flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {status}</div>}

      <form onSubmit={saveProfile} className="surface-panel p-6 bg-white space-y-4">
        <h2 className="text-base font-bold text-[var(--color-navy)]">Profile & Notification Preferences</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1 text-xs font-semibold"><span>Full name</span><input value={fullName} onChange={(e) => setFullName(e.target.value)} className="field-input" /></label>
          <label className="block space-y-1 text-xs font-semibold"><span>Email address</span><input disabled value={email} className="field-input bg-[var(--color-subtle)] text-[var(--color-text-muted)]" /></label>
        </div>
        <label className="block space-y-1 text-xs font-semibold max-w-xs">
          <span>Preferred language</span>
          <select value={language} onChange={(e) => setLanguage(e.target.value as SupportedLanguage)} className="field-input">
            <option value="en">English</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="gu">ગુજરાતી (Gujarati)</option>
          </select>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs text-[var(--color-text-secondary)]">
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={prefs.renewalReminders} onChange={(e) => setPrefs((p) => ({ ...p, renewalReminders: e.target.checked }))} /> Renewal reminders</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={prefs.assessmentSaved} onChange={(e) => setPrefs((p) => ({ ...p, assessmentSaved: e.target.checked }))} /> Assessment saved alerts</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={prefs.policyDecoded} onChange={(e) => setPrefs((p) => ({ ...p, policyDecoded: e.target.checked }))} /> Policy decoded alerts</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={prefs.nomineeReview} onChange={(e) => setPrefs((p) => ({ ...p, nomineeReview: e.target.checked }))} /> Nominee review reminders</label>
        </div>
        <button type="submit" className="btn-primary !text-xs">Save changes</button>
      </form>

      <form onSubmit={changePassword} className="surface-panel p-6 bg-white space-y-4">
        <h2 className="text-base font-bold text-[var(--color-navy)]">Change Password</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1 text-xs font-semibold"><span>Current password</span><input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="field-input" /></label>
          <label className="block space-y-1 text-xs font-semibold"><span>New password (8+ chars, letter & number)</span><input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="field-input" /></label>
        </div>
        <button type="submit" className="btn-secondary !text-xs">Update password</button>
      </form>

      <section className="surface-panel p-6 bg-white space-y-4">
        <h2 className="text-base font-bold text-[var(--color-navy)]">Your Data & Account</h2>
        <div className="flex flex-wrap gap-3">
          <a href="/api/settings/export" className="btn-secondary !text-xs">
            <Download className="w-3.5 h-3.5" /> Export my data (JSON)
          </a>
          <button type="button" onClick={() => setConfirmDelete(true)} className="btn-secondary !text-xs text-[var(--color-crimson)]">
            <Trash2 className="w-3.5 h-3.5" /> Delete account
          </button>
        </div>
      </section>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div role="dialog" aria-modal="true" className="surface-panel bg-white p-6 max-w-sm w-full space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-[var(--color-navy)]">Delete account permanently?</h3>
            <p className="text-xs text-[var(--color-text-secondary)]">
              This removes your profile, all saved assessments, simulations, decoded PDFs, Vault files, family records, and activity history permanently.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmDelete(false)} className="btn-secondary !text-xs">Cancel</button>
              <button type="button" onClick={deleteAccount} className="btn-danger !text-xs">Delete permanently</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
