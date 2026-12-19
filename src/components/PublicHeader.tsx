"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calculator, Globe, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { SupportedLanguage } from "@/lib/knowledge-base";
import { BrandMark } from "./BrandMark";
import { useLanguage } from "./LanguageProvider";

export function PublicHeader() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [signedInName, setSignedInName] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          setSignedInName(null);
          return;
        }
        const data = (await res.json()) as { user?: { fullName?: string } };
        setSignedInName(data.user?.fullName ?? null);
      })
      .catch(() => setSignedInName(null));
  }, [pathname]);

  const handlePublicSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setSignedInName(null);
    window.location.href = "/";
  };

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const navItems = [
    { href: "/", title: t.navHome, subtitle: t.navHomeSub },
    { href: "/learn", title: t.navLearn, subtitle: t.navLearnSub },
    { href: "/simulator", title: t.navSimulator, subtitle: t.navSimulatorSub },
    { href: "/how-it-works", title: t.navHowItWorks, subtitle: t.navHowItWorksSub },
    { href: "/contact", title: t.navContact, subtitle: t.navContactSub },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Top white brand & utility bar */}
      <div className="bg-white border-b border-[var(--color-border)]">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link href="/" className="shrink-0" aria-label="JEEVAN360 Home">
              <BrandMark />
            </Link>
            <span className="hidden lg:inline-block h-6 w-px bg-[var(--color-border)]" aria-hidden="true" />
            <p className="hidden lg:block text-[11px] leading-snug text-[var(--color-text-muted)] max-w-xs">
              {t.independentNotice}
            </p>
          </div>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)] border border-[var(--color-border)] rounded-[6px] px-2.5 py-1.5 bg-white">
              <Globe className="w-3.5 h-3.5 text-[var(--color-teal)]" aria-hidden="true" />
              <span className="sr-only">Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="bg-transparent text-xs font-medium text-[var(--color-navy)] focus:outline-none cursor-pointer"
                aria-label="Select language"
              >
                {(["en", "hi", "gu"] as SupportedLanguage[]).map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_LABELS[code]}
                  </option>
                ))}
              </select>
            </label>
            {signedInName ? (
              <div className="flex items-center gap-2">
                <Link href="/app" className="btn-primary !py-1.5 !px-3.5 !text-xs">
                  {t.navOpenApp}
                </Link>
                <button
                  type="button"
                  onClick={handlePublicSignOut}
                  className="btn-secondary !py-1.5 !px-3 !text-xs"
                >
                  {t.appSignOut}
                </button>
              </div>
            ) : (
              <>
                <Link href="/register" className="text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-navy)] px-2">
                  {t.navRegister}
                </Link>
                <Link href="/login" className="btn-secondary !py-1.5 !px-3.5 !text-xs border-[var(--color-navy)]/30">
                  {t.navSignIn}
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center rounded-[6px] border border-[var(--color-border)] p-2 text-[var(--color-navy)]"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-expanded={drawerOpen}
            aria-controls="mobile-public-drawer"
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Primary deep-navy two-line navigation bar inspired by classic Indian insurance portals */}
      <div className="hidden md:block bg-[var(--color-navy)] text-white">
        <div className="container-page flex items-stretch justify-between gap-2">
          <nav className="flex items-stretch" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col justify-center px-4 py-2.5 transition-colors border-b-2 ${
                    active
                      ? "bg-[#193650] border-[#087F68] text-white"
                      : "border-transparent text-white/90 hover:bg-[#193650]/80 hover:text-white"
                  }`}
                >
                  <span className="text-xs font-bold uppercase tracking-wider leading-tight">
                    {item.title}
                  </span>
                  <span className="text-[11px] text-white/70 leading-tight mt-0.5">
                    {item.subtitle}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center py-1.5">
            <Link
              href={signedInName ? "/app/planner" : "/login?next=/app/planner"}
              className="inline-flex items-center gap-2 rounded-[6px] bg-[#087F68] hover:bg-[#066956] text-white font-semibold text-xs px-4 h-9 transition-colors shrink-0"
            >
              <Calculator className="w-4 h-4" aria-hidden="true" />
              <span>{t.navStartPlanner}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div
          id="mobile-public-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="md:hidden border-b border-[var(--color-border)] bg-white px-4 py-4 space-y-3"
        >
          <p className="text-[11px] text-[var(--color-text-muted)] bg-[var(--color-subtle)] rounded-[6px] px-3 py-2">
            {t.independentNotice}
          </p>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2.5 rounded-[6px] flex flex-col ${
                  isActive(item.href)
                    ? "bg-[var(--color-navy)] text-white"
                    : "text-[var(--color-navy)] hover:bg-[var(--color-subtle)]"
                }`}
              >
                <span className="text-sm font-bold">{item.title}</span>
                <span className={`text-[11px] ${isActive(item.href) ? "text-white/75" : "text-[var(--color-text-muted)]"}`}>
                  {item.subtitle}
                </span>
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-[var(--color-border)] flex flex-col gap-2.5">
            <label className="flex items-center justify-between text-sm text-[var(--color-text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[var(--color-teal)]" /> Language
              </span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="border border-[var(--color-border)] rounded-[6px] px-2.5 py-1.5 text-sm text-[var(--color-navy)] bg-white"
              >
                {(["en", "hi", "gu"] as SupportedLanguage[]).map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_LABELS[code]}
                  </option>
                ))}
              </select>
            </label>
            {signedInName ? (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/app" className="btn-primary !text-sm">
                  {t.navOpenApp}
                </Link>
                <button
                  type="button"
                  onClick={handlePublicSignOut}
                  className="btn-secondary !text-sm"
                >
                  {t.appSignOut}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" className="btn-secondary !text-sm">
                  {t.navSignIn}
                </Link>
                <Link href="/register" className="btn-primary !text-sm">
                  {t.navRegister}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
