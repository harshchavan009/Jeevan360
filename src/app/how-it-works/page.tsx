import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const metadata = {
  title: "How It Works",
  description:
    "Problem, solution, transparent impact assumptions, and phased implementation roadmap for JEEVAN360.",
};

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />
      <main className="flex-1 container-page py-12 space-y-12">
        <header className="max-w-3xl space-y-3 border-b border-[var(--color-border)] pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
            Competition Presentation
          </p>
          <h1 className="text-3xl font-extrabold text-[var(--color-navy)]">
            Problem, Solution, Impact, and Implementation
          </h1>
          <p className="text-base text-[var(--color-text-secondary)]">
            JEEVAN360 is an independent educational prototype submitted for SBI Life IdeationX 3.0.
            It focuses on closing the understanding gap before a household speaks to an advisor.
          </p>
        </header>

        {/* 1. Problem */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4">
            <h2 className="text-xl font-bold text-[var(--color-navy)]">1. The Problem</h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              Stated in business & policyholder terms
            </p>
          </div>
          <div className="lg:col-span-8 space-y-4 text-sm text-[var(--color-text-secondary)] leading-relaxed">
            <p>
              First-time Indian life insurance buyers face three barriers simultaneously: under-insurance
              driven by simplistic thumb rules, low comprehension of policy contract terms, and
              language friction across regional households.
            </p>
            <div className="surface-panel p-4 bg-white space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-navy)]">
                Cited Public Sources
              </p>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <a
                    href="https://www.swissre.com/institute/research/sigma-research/World-insurance-series.html"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--color-teal)] hover:underline"
                  >
                    Swiss Re Institute sigma research: India mortality protection gap <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://irdai.gov.in/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--color-teal)] hover:underline"
                  >
                    IRDAI Annual Report & Protection of Policyholders&apos; Interests (2024) <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://policyholder.gov.in/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--color-teal)] hover:underline"
                  >
                    IRDAI Policyholder Education Portal (Bima Bharosa / Handbook) <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 2. Innovation vs Premium Calculator */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-8 border-t border-[var(--color-border)]">
          <div className="lg:col-span-4">
            <h2 className="text-xl font-bold text-[var(--color-navy)]">2. The Solution</h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              How this differs from a standard premium calculator
            </p>
          </div>
          <div className="lg:col-span-8">
            <div className="overflow-x-auto surface-panel bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--color-subtle)] text-[var(--color-navy)] text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Dimension</th>
                    <th className="px-4 py-3 font-semibold">Typical Quote Calculator</th>
                    <th className="px-4 py-3 font-semibold">JEEVAN360 Prototype</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)] text-[var(--color-text-secondary)]">
                  <tr>
                    <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Starting question</td>
                    <td className="px-4 py-3">What premium can you pay?</td>
                    <td className="px-4 py-3">What does your family actually need to sustain expenses?</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Assumptions</td>
                    <td className="px-4 py-3">Hidden fixed multiplier</td>
                    <td className="px-4 py-3">Editable inflation, discount rate, and support years</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Contract literacy</td>
                    <td className="px-4 py-3">None</td>
                    <td className="px-4 py-3">PDF Policy Decoder with source page references</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Language</td>
                    <td className="px-4 py-3">Primarily English</td>
                    <td className="px-4 py-3">English, Hindi, and Gujarati UI + assistant</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Ongoing readiness</td>
                    <td className="px-4 py-3">One-time screen</td>
                    <td className="px-4 py-3">Private Family Vault with renewal dates & PDF reports</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 3. Impact (Explicit Assumptions) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-8 border-t border-[var(--color-border)]">
          <div className="lg:col-span-4">
            <h2 className="text-xl font-bold text-[var(--color-navy)]">3. Measuring Impact</h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              Assumptions & measurement method (no fabricated claims)
            </p>
          </div>
          <div className="lg:col-span-8 space-y-3 text-sm text-[var(--color-text-secondary)]">
            <p>
              Because JEEVAN360 is a prototype without live policyholders, we do not publish claimed
              conversion or customer counts. In a controlled pilot, impact would be measured using
              four transparent metrics:
            </p>
            <div className="overflow-x-auto surface-panel bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--color-subtle)] text-[var(--color-navy)] text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Metric</th>
                    <th className="px-4 py-3 font-semibold">Measurement Method</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  <tr>
                    <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Gap identification rate</td>
                    <td className="px-4 py-3">Share of users completing the planner who save an assessment</td>
                    <td className="px-4 py-3 text-[var(--color-text-muted)]">Pilot hypothesis</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Planner completion time</td>
                    <td className="px-4 py-3">Median seconds from Step 1 to result screen (target: under 120s)</td>
                    <td className="px-4 py-3 text-[var(--color-text-muted)]">Pilot hypothesis</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Policy-term comprehension</td>
                    <td className="px-4 py-3">Pre/post 3-question quiz on free-look, PPT, and exclusions</td>
                    <td className="px-4 py-3 text-[var(--color-text-muted)]">Pilot hypothesis</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[var(--color-navy)]">Advisor handoff readiness</td>
                    <td className="px-4 py-3">Share of users who consent to share their saved PDF summary</td>
                    <td className="px-4 py-3 text-[var(--color-text-muted)]">Future integration</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 4. Phased Implementation */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-8 border-t border-[var(--color-border)]">
          <div className="lg:col-span-4">
            <h2 className="text-xl font-bold text-[var(--color-navy)]">4. Implementation Path</h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              Realistic path for insurer adoption without implying existing partnership
            </p>
          </div>
          <div className="lg:col-span-8 space-y-4">
            {[
              {
                phase: "Phase 1: Controlled Educational Pilot",
                scope:
                  "Deploy as a standalone web literacy tool for first-time buyers and university/employer financial wellness sessions. Collect anonymous UX telemetry and comprehension feedback.",
              },
              {
                phase: "Phase 2: Compliance Review & Partner Integration",
                scope:
                  "Conduct formal legal/IRDAI advertising and advice-boundary review. Add consented lead handoff so a user can opt in to share their Protection Gap PDF with a licensed advisor.",
              },
              {
                phase: "Phase 3: Scale & Verified Knowledge Base",
                scope:
                  "Expand regional languages beyond EN/HI/GU, add OCR for scanned policy PDFs, and connect RAG retrieval strictly to approved, versioned Customer Information Sheets (CIS).",
              },
            ].map((item) => (
              <div key={item.phase} className="border-l-2 border-[var(--color-teal)] pl-4 py-1">
                <h3 className="text-sm font-bold text-[var(--color-navy)]">{item.phase}</h3>
                <p className="text-sm text-[var(--color-text-secondary)] mt-1">{item.scope}</p>
              </div>
            ))}

            <div className="pt-4">
              <Link href="/register" className="btn-primary">
                Try the live prototype <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
