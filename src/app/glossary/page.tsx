"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { useLanguage } from "@/components/LanguageProvider";
import { INSURANCE_GLOSSARY } from "@/lib/glossary";

export default function GlossaryPage() {
  const { language } = useLanguage();
  const [query, setQuery] = useState("");

  const filtered = INSURANCE_GLOSSARY.filter(
    (g) =>
      !query.trim() ||
      g.term.toLowerCase().includes(query.toLowerCase()) ||
      g.definition[language].toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />
      <main className="flex-1 container-page py-12 max-w-4xl space-y-6">
        <header className="space-y-2 border-b border-[var(--color-border)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
            Life Insurance Glossary
          </p>
          <h1 className="text-3xl font-extrabold text-[var(--color-navy)]">
            {INSURANCE_GLOSSARY.length} key terms in plain language
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Switch between English, Hindi, and Gujarati using the language selector in the header.
          </p>
        </header>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search glossary terms..."
            className="field-input !pl-9"
            aria-label="Search glossary terms"
          />
        </div>

        <div className="surface-panel bg-white divide-y divide-[var(--color-border)]">
          {filtered.map((item) => (
            <div key={item.id} className="p-4 sm:p-5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[var(--color-navy)]">{item.term}</h2>
                <span className="text-[11px] font-semibold text-[var(--color-teal)]">{item.category}</span>
              </div>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                {item.definition[language]}
              </p>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
