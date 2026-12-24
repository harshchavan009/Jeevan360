"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { useLanguage } from "@/components/LanguageProvider";
import type { SupportedLanguage } from "@/lib/knowledge-base";

export default function RegisterPage() {
  const { language, setLanguage } = useLanguage();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>(language);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError("Password must be at least 8 characters and include a letter and a number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          preferredLanguage,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Registration failed. Check your details.");
        return;
      }
      setLanguage(preferredLanguage);
      window.location.assign("/app");
    } catch {
      setError("Network error while creating your account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full surface-panel p-7 sm:p-8 bg-white space-y-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Create your account</h1>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Save protection gap assessments, decoded policy PDFs, and Family Vault records.
            </p>
          </div>

          {error && (
            <div role="alert" className="rounded-[6px] border border-red-200 bg-[var(--color-crimson-soft)] px-3.5 py-2.5 text-sm text-[var(--color-crimson)]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="block text-sm font-medium text-[var(--color-navy)]">Full name</label>
              <input id="reg-name" type="text" autoComplete="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="field-input" />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-sm font-medium text-[var(--color-navy)]">Email address</label>
              <input id="reg-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field-input" />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="block text-sm font-medium text-[var(--color-navy)]">Password</label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field-input !pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-navy)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-[var(--color-text-muted)]">Minimum 8 characters with at least one letter and one number.</p>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="reg-lang" className="block text-sm font-medium text-[var(--color-navy)]">Preferred language</label>
              <select id="reg-lang" value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value as SupportedLanguage)} className="field-input">
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="gu">ગુજરાતી (Gujarati)</option>
              </select>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Creating account..." : "Create account"} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-xs text-center text-[var(--color-text-secondary)] pt-2 border-t border-[var(--color-border)]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[var(--color-teal)] hover:underline">Sign in</Link>
          </p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
