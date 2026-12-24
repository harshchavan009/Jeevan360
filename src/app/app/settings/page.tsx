"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Download, Shield, Trash2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatShortDate, toTitleCaseName } from "@/lib/format";
import type { SupportedLanguage } from "@/lib/knowledge-base";

interface Prefs {
  renewalReminders: boolean;
  assessmentSaved: boolean;
  policyDecoded: boolean;
  nomineeReview: boolean;
}

interface SessionItem {
  id: string;
  userAgent: string;
  rememberMe: boolean;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

type Section = "profile" | "preferences" | "security" | "privacy" | "danger";

export default function SettingsPage() {
  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const [section, setSection] = useState<Section>("profile");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [prefs, setPrefs] = useState<Prefs>({
    renewalReminders: true,
    assessmentSaved: true,
    policyDecoded: true,
    nomineeReview: true,
  });
  const [consentPreferences, setConsentPreferences] = useState(true);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    const res = await fetch("/api/auth/sessions", { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as { sessions: SessionItem[] };
      setSessions(d.sessions);
    }
  }, []);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          d: {
            user?: { fullName: string; email: string; preferredLanguage: SupportedLanguage };
            notificationPrefs?: Prefs;
            consentPrefs?: { essential: true; preferences: boolean };
          } | null
        ) => {
          if (!d?.user) return;
          setFullName(toTitleCaseName(d.user.fullName));
          setEmail(d.user.email);
          if (d.notificationPrefs) setPrefs(d.notificationPrefs);
          if (d.consentPrefs) setConsentPreferences(d.consentPrefs.preferences);
        }
      )
      .catch(() => {});
    loadSessions();
  }, [loadSessions]);

  const saveSettings = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setStatus(null);
    setError(null);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: toTitleCaseName(fullName),
        preferredLanguage: language,
        notificationPrefs: prefs,
        consentPrefs: { essential: true, preferences: consentPreferences },
      }),
    });
    if (!res.ok) setError("Could not save settings.");
    else setStatus("Settings saved to your account.");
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

  const revokeOtherSessions = async () => {
    setStatus(null);
    const res = await fetch("/api/auth/sessions", { method: "DELETE" });
    if (res.ok) {
      const d = (await res.json()) as { removed: number };
      setStatus(`Signed out ${d.removed} other active session${d.removed === 1 ? "" : "s"}.`);
      await loadSessions();
    }
  };

  const deleteAccount = async () => {
    if (deleteConfirmText !== "DELETE") return;
    const res = await fetch("/api/settings", { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    }
  };

  const navItems: { id: Section; label: string }[] = [
    { id: "profile", label: "Profile" },
    { id: "preferences", label: "Preferences" },
    { id: "security", label: "Security & Sessions" },
    { id: "privacy", label: "Privacy & Data" },
    { id: "danger", label: "Danger Zone" },
  ];

  return (
    <div className="space-y-6">
      <header className="pb-4 border-b border-[var(--color-border)] space-y-1">
        <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Settings</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Manage your profile, language, notifications, active sessions, and stored data.
        </p>
      </header>

      {error && <div role="alert" className="rounded-[6px] bg-[var(--color-crimson-soft)] text-[var(--color-crimson)] px-4 py-2.5 text-sm">{error}</div>}
      {status && <div role="status" className="rounded-[6px] bg-[var(--color-teal-soft)] text-[var(--color-forest)] px-4 py-2.5 text-sm flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {status}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav className="lg:col-span-3 surface-panel bg-white p-2 space-y-0.5" aria-label="Settings sections">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`w-full text-left px-3 py-2 rounded-[6px] text-sm font-medium transition-colors cursor-pointer ${
                section === item.id
                  ? "bg-[var(--color-navy)] text-white"
                  : item.id === "danger"
                    ? "text-[var(--color-crimson)] hover:bg-[var(--color-crimson-soft)]"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle)] hover:text-[var(--color-navy)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="lg:col-span-9 space-y-6">
          {section === "profile" && (
            <form onSubmit={saveSettings} className="surface-panel p-6 bg-white space-y-4">
              <h2 className="text-base font-bold text-[var(--color-navy)]">Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1 text-xs font-semibold">
                  <span>Full name</span>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="field-input" />
                </label>
                <label className="block space-y-1 text-xs font-semibold">
                  <span>Email address (read-only)</span>
                  <input disabled value={email} className="field-input bg-[var(--color-subtle)] text-[var(--color-text-muted)]" />
                </label>
              </div>
              <button type="submit" className="btn-primary !text-xs">Save profile</button>
            </form>
          )}

          {section === "preferences" && (
            <form onSubmit={saveSettings} className="surface-panel p-6 bg-white space-y-4">
              <h2 className="text-base font-bold text-[var(--color-navy)]">Language & Notifications</h2>
              <label className="block space-y-1 text-xs font-semibold max-w-xs">
                <span>Preferred language</span>
                <select value={language} onChange={(e) => setLanguage(e.target.value as SupportedLanguage)} className="field-input">
                  <option value="en">English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="gu">ગુજરાતી (Gujarati)</option>
                </select>
              </label>
              <div className="space-y-2 pt-2 text-xs text-[var(--color-text-secondary)]">
                <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.renewalReminders} onChange={(e) => setPrefs((p) => ({ ...p, renewalReminders: e.target.checked }))} /> Policy renewal reminders</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.assessmentSaved} onChange={(e) => setPrefs((p) => ({ ...p, assessmentSaved: e.target.checked }))} /> Assessment saved alerts</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.policyDecoded} onChange={(e) => setPrefs((p) => ({ ...p, policyDecoded: e.target.checked }))} /> Policy Decoder ready alerts</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.nomineeReview} onChange={(e) => setPrefs((p) => ({ ...p, nomineeReview: e.target.checked }))} /> Nominee review reminders</label>
              </div>
              <button type="submit" className="btn-primary !text-xs">Save preferences</button>
            </form>
          )}

          {section === "security" && (
            <div className="space-y-5">
              <form onSubmit={changePassword} className="surface-panel p-6 bg-white space-y-4">
                <h2 className="text-base font-bold text-[var(--color-navy)] inline-flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[var(--color-teal)]" /> Change password
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1 text-xs font-semibold"><span>Current password</span><input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="field-input" /></label>
                  <label className="block space-y-1 text-xs font-semibold"><span>New password (8+ chars, letter & number)</span><input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="field-input" /></label>
                </div>
                <button type="submit" className="btn-secondary !text-xs">Update password</button>
              </form>

              <section className="surface-panel p-6 bg-white space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[var(--color-navy)]">Active sessions ({sessions.length})</h2>
                  {sessions.length > 1 && (
                    <button type="button" onClick={revokeOtherSessions} className="btn-secondary !h-8 !text-xs text-[var(--color-crimson)]">
                      Sign out other sessions
                    </button>
                  )}
                </div>
                <ul className="divide-y divide-[var(--color-border)] text-xs">
                  {sessions.map((s) => (
                    <li key={s.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--color-navy)] truncate">{s.userAgent}</p>
                        <p className="text-[var(--color-text-muted)]">Started {formatShortDate(s.createdAt)} · {s.rememberMe ? "30-day session" : "24-hour session"}</p>
                      </div>
                      {s.isCurrent && (
                        <span className="px-2 py-0.5 rounded-[4px] bg-[var(--color-teal-soft)] text-[var(--color-forest)] font-semibold shrink-0">
                          Current
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}

          {section === "privacy" && (
            <section className="surface-panel p-6 bg-white space-y-4">
              <h2 className="text-base font-bold text-[var(--color-navy)]">Privacy, Consent & Export</h2>
              <div className="space-y-2 text-xs text-[var(--color-text-secondary)]">
                <label className="flex items-center gap-2"><input type="checkbox" checked disabled /> Essential session cookies (always required)</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={consentPreferences} onChange={(e) => setConsentPreferences(e.target.checked)} /> Remember language and workspace preferences</label>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button type="button" onClick={() => saveSettings()} className="btn-primary !text-xs">Save consent</button>
                <a href="/api/settings/export" className="btn-secondary !text-xs">
                  <Download className="w-3.5 h-3.5" /> Export my data (JSON)
                </a>
              </div>
            </section>
          )}

          {section === "danger" && (
            <section className="surface-panel p-6 bg-white border-[var(--color-crimson)]/40 space-y-4">
              <h2 className="text-base font-bold text-[var(--color-crimson)]">Delete account permanently</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                This permanently removes your profile, assessments, drafts, simulations, Vault documents, decoded PDFs, family records, sessions, and activity logs. Type <strong>DELETE</strong> to confirm.
              </p>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="Type DELETE"
                className="field-input max-w-xs"
              />
              <div>
                <button
                  type="button"
                  onClick={deleteAccount}
                  disabled={deleteConfirmText !== "DELETE"}
                  className="btn-danger !text-xs disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete my account
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
