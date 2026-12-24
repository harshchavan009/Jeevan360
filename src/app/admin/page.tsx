import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { ARTICLES, ARTICLE_CATEGORIES } from "@/lib/articles";
import { INSURANCE_GLOSSARY } from "@/lib/glossary";
import { readDb } from "@/lib/server-store";
import { ArrowLeft } from "lucide-react";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");

  const db = readDb();
  const stats = [
    { label: "Assessments completed", value: db.assessments.length },
    { label: "Protection gaps identified", value: db.assessments.filter((a) => a.breakdown.protectionGap > 0).length },
    { label: "Policies decoded", value: db.decodedPolicies.length },
    { label: "Vault documents stored", value: db.vaultDocuments.length },
    { label: "Nominees recorded", value: db.familyMembers.filter((m) => m.isNominee).length },
    { label: "Assistant replies", value: db.chatMessages.filter((m) => m.role === "assistant").length },
    { label: "Helpful votes", value: db.chatMessages.filter((m) => m.feedback === "up").length },
    { label: "Support tickets open", value: db.supportTickets.filter((t) => t.status === "open").length },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-canvas)] py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
              Protected Console · Aggregate Pilot Data Only
            </p>
            <h1 className="text-2xl font-extrabold text-[var(--color-navy)] mt-1">
              Content Inventory & Pilot Metrics
            </h1>
            <p className="text-xs text-[var(--color-text-muted)]">
              No personal emails, phone numbers, or document contents are displayed here.
            </p>
          </div>
          <Link href="/app" className="btn-secondary !text-xs shrink-0">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to workspace
          </Link>
        </div>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="surface-panel p-4 bg-white">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                {s.label}
              </p>
              <p className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)] mt-1">
                {s.value}
              </p>
            </div>
          ))}
        </section>

        <section className="surface-panel p-5 bg-white space-y-2">
          <h2 className="text-base font-bold text-[var(--color-navy)]">Knowledge Base Inventory</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            {ARTICLES.length} original articles across {ARTICLE_CATEGORIES.length} categories ·{" "}
            {INSURANCE_GLOSSARY.length} glossary terms (EN / HI / GU) indexed into the RAG retrieval layer.
          </p>
        </section>
      </div>
    </div>
  );
}
