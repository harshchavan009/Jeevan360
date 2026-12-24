"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { SupportedLanguage } from "@/lib/knowledge-base";
import { BrandMark } from "./BrandMark";
import { useLanguage } from "./LanguageProvider";

export function PublicHeader() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => setSignedIn(res.ok))
      .catch(() => setSignedIn(false));
  }, [pathname]);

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
    { href: "/", label: t.navHome },
    { href: "/about", label: "About" },
    { href: "/learn", label: t.navLearn },
    { href: "/simulator", label: t.navSimulator },
    { href: "/contact", label: t.navContact },
  ];

  const formatNavLabel = (text: string) =>
    text === text.toUpperCase() && /^[A-Z\s]+$/.test(text)
      ? text.charAt(0) + text.slice(1).toLowerCase()
      : text;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[var(--color-border)]">
      {/* Single clean navigation bar */}
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="shrink-0" aria-label="JEEVAN360 Home">
          <BrandMark />
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-1.5 rounded-[6px] text-sm font-medium transition-colors ${
                isActive(item.href)
                  ? "bg-[var(--color-subtle)] text-[var(--color-navy)] font-semibold"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-navy)] hover:bg-[var(--color-subtle)]/60"
              }`}
            >
              {formatNavLabel(item.label)}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <label className="inline-flex items-center gap-1.5 h-9 text-xs text-[var(--color-text-secondary)] border border-[var(--color-border)] rounded-[6px] px-2.5 bg-white">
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

          {signedIn ? (
            <Link href="/app" className="btn-primary !h-9 !px-3.5 !text-xs">
              {t.navOpenApp}
            </Link>
          ) : (
            <Link href="/login" className="btn-primary !h-9 !px-4 !text-xs">
              {t.navSignIn}
            </Link>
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

      {drawerOpen && (
        <div
          id="mobile-public-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[var(--color-border)] bg-white px-4 py-4 space-y-3"
        >
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-[6px] text-sm font-medium ${
                  isActive(item.href)
                    ? "bg-[var(--color-navy)] text-white"
                    : "text-[var(--color-navy)] hover:bg-[var(--color-subtle)]"
                }`}
              >
                {formatNavLabel(item.label)}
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
            {signedIn ? (
              <Link href="/app" className="btn-primary w-full !text-sm">
                {t.navOpenApp}
              </Link>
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
