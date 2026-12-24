"use client";

import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { useLanguage } from "./LanguageProvider";

export function PublicFooter() {
  const { t } = useLanguage();

  return (
    <footer className="mt-auto border-t border-[var(--color-border)] bg-white">
      <div className="container-page py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[var(--color-border)]">
          <div className="md:col-span-5 space-y-3">
            <BrandMark />
            <p className="text-sm text-[var(--color-text-secondary)] max-w-md">
              {t.footerSummary}
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              {t.footerProduct}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--color-text-secondary)]">
              <li><Link href="/login?next=/app/planner" className="hover:text-[var(--color-navy)]">{t.appPlanner}</Link></li>
              <li><Link href="/simulator" className="hover:text-[var(--color-navy)]">{t.appSimulator}</Link></li>
              <li><Link href="/login?next=/app/assistant" className="hover:text-[var(--color-navy)]">{t.appAssistant}</Link></li>
              <li><Link href="/login?next=/app/decoder" className="hover:text-[var(--color-navy)]">{t.appDecoder}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              {t.footerResources}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--color-text-secondary)]">
              <li><Link href="/about" className="hover:text-[var(--color-navy)]">About & Impact</Link></li>
              <li><Link href="/how-it-works" className="hover:text-[var(--color-navy)]">{t.navHowItWorks}</Link></li>
              <li><Link href="/learn" className="hover:text-[var(--color-navy)]">{t.navLearn}</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--color-navy)]">{t.navContact}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              {t.footerLegal}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--color-text-secondary)]">
              <li><Link href="/privacy" className="hover:text-[var(--color-navy)]">{t.footerPrivacy}</Link></li>
              <li><Link href="/terms" className="hover:text-[var(--color-navy)]">{t.footerTerms}</Link></li>
              <li><Link href="/disclaimer" className="hover:text-[var(--color-navy)]">Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 rounded-[6px] mt-6 bg-[var(--color-amber-soft)]/60 border border-amber-200 px-4 py-3 text-xs text-amber-950">
          <p className="font-semibold mb-1">{t.footerDisclaimerTitle}</p>
          <p className="leading-relaxed">{t.footerDisclaimerBody}</p>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--color-text-muted)]">
          <p>{t.footerBottomLeft}</p>
          <p>{t.footerBottomRight}</p>
        </div>
      </div>
    </footer>
  );
}
