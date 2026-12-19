import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, ExternalLink } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ARTICLES } from "@/lib/articles";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  const related = ARTICLES.filter((a) => article.relatedSlugs.includes(a.slug));

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />
      <main className="flex-1 container-page py-10 max-w-4xl">
        <nav aria-label="Breadcrumb" className="mb-6">
          <Link
            href="/learn"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-navy)]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Learn Hub
          </Link>
        </nav>

        <article className="surface-panel p-6 sm:p-10 bg-white space-y-6">
          <header className="space-y-3 border-b border-[var(--color-border)] pb-6">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-muted)]">
              <span className="font-semibold text-[var(--color-teal)]">{article.category}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {article.readingTimeMinutes} min read
              </span>
              <span>Published {article.publishedDate}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-navy)] leading-tight">
              {article.title}
            </h1>
            <p className="text-base text-[var(--color-text-secondary)]">{article.summary}</p>
          </header>

          <section className="rounded-[6px] bg-[var(--color-subtle)] p-5 space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-navy)]">
              Key takeaways
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--color-text-secondary)]">
              {article.keyTakeaways.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>

          <div className="space-y-6">
            {article.sections.map((section) => (
              <section key={section.heading} className="space-y-2">
                <h2 className="text-xl font-bold text-[var(--color-navy)]">{section.heading}</h2>
                <p className="text-sm sm:text-base text-[var(--color-text-secondary)] leading-relaxed">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <footer className="pt-6 border-t border-[var(--color-border)] text-xs text-[var(--color-text-muted)] space-y-2">
            <p>
              Source reference:{" "}
              {article.sourceUrl.startsWith("http") ? (
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--color-teal)] hover:underline"
                >
                  {article.sourceLabel} <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <Link href={article.sourceUrl} className="text-[var(--color-teal)] hover:underline">
                  {article.sourceLabel}
                </Link>
              )}
            </p>
            <p>
              Educational information only. This guide does not replace official policy contracts or
              advice from an IRDAI-licensed insurance advisor.
            </p>
          </footer>
        </article>

        {related.length > 0 && (
          <section className="mt-10 space-y-4">
            <h2 className="text-lg font-bold text-[var(--color-navy)]">Related guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/learn/${item.slug}`}
                  className="surface-panel p-5 bg-white hover:border-[var(--color-teal)] transition-colors space-y-1.5"
                >
                  <p className="text-xs font-semibold text-[var(--color-teal)]">{item.category}</p>
                  <h3 className="text-base font-bold text-[var(--color-navy)]">{item.title}</h3>
                  <p className="text-xs text-[var(--color-text-secondary)]">{item.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
