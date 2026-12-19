"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, Clock, Search } from "lucide-react";
import { ARTICLES, ARTICLE_CATEGORIES, type ArticleCategory } from "@/lib/articles";

export default function AppLearnPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | ArticleCategory>("All");
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [hasGap, setHasGap] = useState(false);

  useEffect(() => {
    fetch("/api/bookmarks").then(async (r) => {
      if (r.ok) setBookmarks(((await r.json()) as { bookmarks: string[] }).bookmarks);
    });
    fetch("/api/assessments").then(async (r) => {
      if (r.ok) {
        const d = (await r.json()) as { assessments: { breakdown: { protectionGap: number } }[] };
        if ((d.assessments[0]?.breakdown.protectionGap ?? 0) > 0) setHasGap(true);
      }
    });
  }, []);

  const toggleBookmark = async (slug: string) => {
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ articleSlug: slug }),
    });
    if (res.ok) setBookmarks(((await res.json()) as { bookmarks: string[] }).bookmarks);
  };

  const recommended = useMemo(
    () =>
      hasGap
        ? ARTICLES.filter((a) =>
            ["how-to-estimate-life-insurance-gap", "term-vs-endowment-plain-english", "nominee-section-39-checklist"].includes(a.slug)
          )
        : ARTICLES.slice(0, 3),
    [hasGap]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTICLES.filter(
      (a) =>
        (category === "All" || a.category === category) &&
        (!q || a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q))
    );
  }, [query, category]);

  return (
    <div className="space-y-6">
      <header className="pb-4 border-b border-[var(--color-border)] space-y-1">
        <h1 className="text-2xl font-extrabold text-[var(--color-navy)]">Learn Hub</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          {ARTICLES.length} original guides across {ARTICLE_CATEGORIES.length} categories with public citations and saved bookmarks.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-teal)]">
          Recommended for you {hasGap ? "(based on your protection gap)" : ""}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommended.map((art) => (
            <Link key={art.slug} href={`/learn/${art.slug}`} className="surface-panel p-4 bg-white hover:border-[var(--color-teal)] space-y-1.5">
              <p className="text-[11px] font-semibold text-[var(--color-teal)]">{art.category}</p>
              <p className="text-sm font-bold text-[var(--color-navy)] leading-snug">{art.title}</p>
              <p className="text-[11px] text-[var(--color-text-muted)] inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {art.readingTimeMinutes} min read</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles..." className="field-input !pl-9" aria-label="Search articles" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value as "All" | ArticleCategory)} className="field-input md:w-56" aria-label="Filter category">
          <option value="All">All categories ({ARTICLES.length})</option>
          {ARTICLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="surface-panel bg-white divide-y divide-[var(--color-border)] overflow-hidden">
        {filtered.map((art) => {
          const saved = bookmarks.includes(art.slug);
          return (
            <div key={art.slug} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  <span className="font-semibold text-[var(--color-teal)]">{art.category}</span> · {art.readingTimeMinutes} min read · Source: {art.sourceLabel}
                </p>
                <Link href={`/learn/${art.slug}`} className="text-sm font-bold text-[var(--color-navy)] hover:underline">{art.title}</Link>
                <p className="text-xs text-[var(--color-text-secondary)]">{art.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleBookmark(art.slug)}
                className={`btn-secondary !h-8 !px-3 !text-xs shrink-0 ${saved ? "!bg-[var(--color-teal-soft)] !text-[var(--color-teal)]" : ""}`}
              >
                <Bookmark className="w-3.5 h-3.5" fill={saved ? "currentColor" : "none"} />
                {saved ? "Saved" : "Save"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
