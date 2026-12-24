import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const metadata = {
  title: "Disclaimer",
  description: "Educational scope and independence disclaimer for JEEVAN360.",
};

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />
      <main className="flex-1 container-page py-12 max-w-3xl space-y-6">
        <header className="border-b border-[var(--color-border)] pb-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
            Legal & Scope
          </p>
          <h1 className="text-3xl font-extrabold text-[var(--color-navy)]">Disclaimer</h1>
          <p className="text-xs text-[var(--color-text-muted)]">Last reviewed: December 2026</p>
        </header>

        <div className="surface-panel p-6 sm:p-8 bg-white space-y-5 text-sm text-[var(--color-text-secondary)] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--color-navy)]">1. Independent Prototype</h2>
            <p>
              JEEVAN360 is an independent educational prototype created for the SBI Life IdeationX
              3.0 business ideation competition. It is not an official SBI Life Insurance product,
              and nothing on this website implies endorsement, sponsorship, or partnership.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--color-navy)]">2. No Financial or Insurance Advice</h2>
            <p>
              Protection gap estimates, FutureLife runway simulations, illustrative term premium
              ranges, decoded PDF summaries, and Bhasha Assistant responses are strictly educational.
              They do not constitute Human Life Value (HLV), actuarial underwriting, tax advice, or
              regulated financial advice.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--color-navy)]">3. Policy Contract Governs</h2>
            <p>
              Automated summaries from the Policy Decoder may miss clauses or fail to extract scanned
              text. Always rely on the original signed policy contract and consult an IRDAI-licensed
              advisor before making any life insurance purchase, cancellation, or claim decision.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--color-navy)]">4. Sample Data & Multilingual Text</h2>
            <p>
              Any record labelled &ldquo;Sample data&rdquo; is fictional and created purely to
              demonstrate product workflows. Hindi and Gujarati interface translations and glossary
              definitions should undergo native-speaker and legal review before any real public use.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
