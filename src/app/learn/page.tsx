"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, BookOpen, Clock, Search } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ARTICLES, ARTICLE_CATEGORIES, type ArticleCategory } from "@/lib/articles";

export default function LearnPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | ArticleCategory>("All");
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    fetch("/api/bookmarks")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { bookmarks: string[] };
        setBookmarks(data.bookmarks);
        setIsSignedIn(true);
      })
      .catch(() => {});
  }, []);

  const toggleBookmark = async (slug: string) => {
    if (!isSignedIn) return;
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ articleSlug: slug }),
    });
    if (res.ok) {
      const data = (await res.json()) as { bookmarks: string[] };
      setBookmarks(data.bookmarks);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTICLES.filter((a) => {
      const catMatch = selectedCategory === "All" || a.category === selectedCategory;
      const textMatch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [query, selectedCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />
      <main className="flex-1 container-page py-12 space-y-8">
        <header className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
            Learn Hub
          </p>
          <h1 className="text-3xl font-extrabold text-[var(--color-navy)]">
            Plain-language life insurance guides
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-text-secondary)]">
            Understand sum assured, free-look periods, policy schedules, and nominee rules before
            you speak with any advisor.
          </p>
        </header>

        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between border-b border-[var(--color-border)] pb-5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <label htmlFor="learn-search" className="sr-only">Search articles</label>
            <input
              id="learn-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topics (e.g. free-look, nominee, term)"
              className="field-input !pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {(["All", ...ARTICLE_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[6px] border transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[var(--color-navy)] text-white border-[var(--color-navy)]"
                    : "bg-white text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-[var(--color-subtle)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="surface-panel p-8 text-center space-y-2">
            <BookOpen className="w-6 h-6 text-[var(--color-text-muted)] mx-auto" />
            <h2 className="text-base font-bold text-[var(--color-navy)]">No matching articles</h2>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Try a different keyword or clear the category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("All");
              }}
              className="btn-secondary mt-2"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border)] surface-panel overflow-hidden">
            {filtered.map((article) => {
              const saved = bookmarks.includes(article.slug);
              return (
                <article
                  key={article.slug}
                  className="p-5 sm:p-6 bg-white hover:bg-[var(--color-canvas)]/70 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--color-text-muted)]">
                      <span className="font-semibold text-[var(--color-teal)]">
                        {article.category}
                      </span>
                      <span>|</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {article.readingTimeMinutes} min read
                      </span>
                      <span>|</span>
                      <span>{article.publishedDate}</span>
                    </div>
                    <h2 className="text-lg font-bold text-[var(--color-navy)]">
                      <Link href={`/learn/${article.slug}`} className="hover:underline">
                        {article.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      {article.summary}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      Reference: {article.sourceLabel}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                    <Link href={`/learn/${article.slug}`} className="btn-secondary !py-1.5 !px-3 !text-xs">
                      Read guide
                    </Link>
                    {isSignedIn && (
                      <button
                        type="button"
                        onClick={() => toggleBookmark(article.slug)}
                        className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-[6px] border cursor-pointer ${
                          saved
                            ? "bg-[var(--color-teal-soft)] text-[var(--color-teal)] border-[var(--color-teal)]/30"
                            : "text-[var(--color-text-muted)] border-transparent hover:bg-[var(--color-subtle)]"
                        }`}
                        aria-pressed={saved}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={saved ? "currentColor" : "none"} />
                        {saved ? "Saved" : "Save"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
