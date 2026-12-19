import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />
      <main className="flex-1 container-page py-12 max-w-3xl space-y-6">
        <header className="border-b border-[var(--color-border)] pb-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
            Legal
          </p>
          <h1 className="text-3xl font-extrabold text-[var(--color-navy)]">Privacy Policy</h1>
          <p className="text-xs text-[var(--color-text-muted)]">Last updated: December 2026</p>
        </header>

        <div className="surface-panel p-6 sm:p-8 bg-white space-y-5 text-sm text-[var(--color-text-secondary)] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--color-navy)]">1. Prototype Scope</h2>
            <p>
              JEEVAN360 is an independent educational prototype created for the SBI Life IdeationX
              3.0 competition. Do not upload sensitive government IDs, bank statements, or real
              medical records while evaluating the demo environment.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--color-navy)]">2. What Data Is Collected</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Account profile: full name, email address, hashed password, and language preference.</li>
              <li>Protection assessments: financial inputs, assumptions, and calculated breakdown you choose to save.</li>
              <li>Family Vault and Policy Decoder: files you upload (PDF, PNG, JPG) and extracted text metadata.</li>
              <li>Bhasha Assistant: your chat history so you can review or clear conversations.</li>
              <li>Contact form: name, email, topic, and message submitted voluntarily.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--color-navy)]">3. Storage and Access Controls</h2>
            <p>
              Uploaded files are stored outside the public web directory and served only through
              short-expiry signed download links after verifying the authenticated owner. Passwords
              are hashed using scrypt in local demo mode or managed by Supabase Auth in production
              deployments.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[var(--color-navy)]">4. Your Control</h2>
            <p>
              You can delete individual assessments, vault documents, decoded PDFs, chat history, or
              reset demo persona records at any time from inside your workspace.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
