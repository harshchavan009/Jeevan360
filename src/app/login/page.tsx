"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/app";
  const wasRedirected = Boolean(searchParams.get("next"));

  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, rememberMe }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Sign in failed. Check your email and password.");
        return;
      }
      const safeNext = nextPath.startsWith("/app") ? nextPath : "/app";
      window.location.assign(safeNext);
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setDevToken(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as { error?: string; message?: string; devToken?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to process reset request.");
        return;
      }
      setInfo(data.message ?? "If an account exists, reset instructions were recorded.");
      if (data.devToken) setDevToken(data.devToken);
    } catch {
      setError("Network error while requesting password reset.");
    } finally {
      setLoading(false);
    }
  };

  const handleApplyReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!devToken) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: devToken, newPassword: resetPasswordVal }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not reset password.");
        return;
      }
      setInfo(data.message ?? "Password updated. You can sign in now.");
      setDevToken(null);
      setResetPasswordVal("");
      setMode("login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full surface-panel p-7 sm:p-8 bg-white space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">
          {mode === "login" ? "Sign in to JEEVAN360" : "Reset your password"}
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          {mode === "login"
            ? "Access your saved protection assessments, Family Vault, and reports."
            : "Enter your account email to request a password reset."}
        </p>
      </div>

      {wasRedirected && mode === "login" && !error && (
        <div role="status" className="rounded-[6px] border border-[var(--color-amber)]/40 bg-[var(--color-amber-soft)] px-3.5 py-2.5 text-xs text-[var(--color-navy)]">
          Sign in required to access your private JEEVAN360 workspace.
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-[6px] border border-red-200 bg-[var(--color-crimson-soft)] px-3.5 py-2.5 text-sm text-[var(--color-crimson)]">
          {error}
        </div>
      )}

      {info && (
        <div role="status" className="rounded-[6px] border border-[var(--color-forest)]/30 bg-[var(--color-teal-soft)] px-3.5 py-2.5 text-sm text-[var(--color-forest)] flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{info}</span>
        </div>
      )}

      {mode === "login" ? (
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-sm font-medium text-[var(--color-navy)]">Email address</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field-input"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="block text-sm font-medium text-[var(--color-navy)]">Password</label>
              <button
                type="button"
                onClick={() => { setMode("forgot"); setError(null); setInfo(null); }}
                className="text-xs font-medium text-[var(--color-teal)] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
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
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[var(--color-text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            Remember me on this device (30 days)
          </label>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Signing in..." : "Sign in"} <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      ) : devToken ? (
        <form onSubmit={handleApplyReset} className="space-y-4">
          <p className="text-xs text-[var(--color-text-secondary)] bg-[var(--color-subtle)] rounded-[6px] p-2.5">
            Demo reset token active. Set your new password below:
          </p>
          <div className="space-y-1.5">
            <label htmlFor="reset-new-pw" className="block text-sm font-medium text-[var(--color-navy)]">New password</label>
            <input
              id="reset-new-pw"
              type="password"
              required
              minLength={8}
              value={resetPasswordVal}
              onChange={(e) => setResetPasswordVal(e.target.value)}
              className="field-input"
              placeholder="Min 8 chars, letter and number"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-accent w-full">
            {loading ? "Updating..." : "Save new password"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleForgot} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="forgot-email" className="block text-sm font-medium text-[var(--color-navy)]">Account email</label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field-input"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            <KeyRound className="w-4 h-4" /> {loading ? "Submitting..." : "Request reset"}
          </button>
          <button type="button" onClick={() => { setMode("login"); setError(null); setInfo(null); }} className="btn-secondary w-full">
            Back to sign in
          </button>
        </form>
      )}

      <p className="text-xs text-center text-[var(--color-text-secondary)] pt-2 border-t border-[var(--color-border)]">
        New to JEEVAN360?{" "}
        <Link href="/register" className="font-semibold text-[var(--color-teal)] hover:underline">
          Create a free account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <Suspense fallback={<div className="text-sm text-[var(--color-text-muted)]">Loading...</div>}>
          <LoginForm />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
