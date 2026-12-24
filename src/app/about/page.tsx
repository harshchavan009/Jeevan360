import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const metadata = {
  title: "About & Impact",
  description:
    "Problem statement, cited public source, pilot metrics, and phased roadmap for JEEVAN360.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />
      <main className="flex-1 container-page py-12 max-w-4xl space-y-10">
        <header className="space-y-2 border-b border-[var(--color-border)] pb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
            About JEEVAN360
          </p>
          <h1 className="text-3xl font-extrabold text-[var(--color-navy)]">
            Closing the life insurance understanding gap for Indian households
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-text-secondary)]">
            JEEVAN360 is an independent educational prototype submitted for SBI Life IdeationX 3.0.
            It focuses strictly on individual life insurance literacy and does not imply endorsement
            or sell policies.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-[var(--color-navy)]">The Problem</h2>
          <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
            First-time Indian life insurance buyers often rely on rough income multiples, encounter
            dense English-only policy schedules, and store active policies across scattered email
            threads. Public industry research, including{" "}
            <a
              href="https://www.swissre.com/institute/research/sigma-research/World-insurance-series.html"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--color-teal)] font-medium hover:underline inline-flex items-center gap-1"
            >
              Swiss Re Institute sigma mortality protection gap series (checked Dec 2026)
              <ExternalLink className="w-3 h-3" />
            </a>
            , highlights the persistent difference between household financial obligations and life
            cover held.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-[var(--color-navy)]">Pilot Metrics We Would Measure</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            As a prototype with no live policyholders, JEEVAN360 does not publish fabricated user
            counts or impact percentages. In a controlled educational pilot, success would be
            evaluated using:
          </p>
          <div className="surface-panel bg-white overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--color-subtle)] text-xs uppercase text-[var(--color-navy)]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Metric</th>
                  <th className="px-4 py-3 font-semibold">How it is measured</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] text-[var(--color-text-secondary)]">
                <tr>
                  <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Planner completion time</td>
                  <td className="px-4 py-3">Median seconds from Step 1 to Step 6 result (goal: under 2 minutes).</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Policy term comprehension</td>
                  <td className="px-4 py-3">Change in pre/post understanding of sum assured, free-look, and PPT.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Family vault readiness</td>
                  <td className="px-4 py-3">Share of users storing at least one policy schedule and verified nominee.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Consented advisor readiness</td>
                  <td className="px-4 py-3">Share of users who opt in to export or share their summary PDF.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-[var(--color-navy)]">Roadmap</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            {[
              { step: "Phase 1", title: "Educational Pilot", body: "Standalone literacy tool for first-time buyers and workplace financial wellness." },
              { step: "Phase 2", title: "Compliance & Handoff", body: "Legal review against IRDAI advertising rules and consented advisor summary sharing." },
              { step: "Phase 3", title: "Scale & OCR", body: "Additional Indian languages, OCR for scanned PDFs, and verified insurer CIS ingestion." },
            ].map((item) => (
              <div key={item.step} className="border-t-2 border-[var(--color-teal)] pt-3 space-y-1">
                <p className="text-xs font-bold text-[var(--color-teal)] uppercase">{item.step}</p>
                <h3 className="font-bold text-[var(--color-navy)]">{item.title}</h3>
                <p className="text-xs text-[var(--color-text-secondary)]">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="pt-4">
          <Link href="/register" className="btn-primary">
            Explore the workspace <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
