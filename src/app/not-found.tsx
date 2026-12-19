import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full surface-panel p-8 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-[8px] bg-[var(--color-subtle)] text-[var(--color-navy)] mx-auto">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Error 404
          </p>
          <h1 className="text-2xl font-bold">Page not found</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">
            The page you requested does not exist or may have moved. You can return to the
            homepage or open your protection workspace.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
            <Link href="/" className="btn-primary">
              Back to home <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/learn" className="btn-secondary">
              Browse Learn Hub
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
