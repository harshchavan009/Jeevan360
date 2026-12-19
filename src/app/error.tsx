"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-canvas)] px-4 py-16">
      <div className="max-w-md w-full surface-panel p-8 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-[8px] bg-[var(--color-amber-soft)] text-[var(--color-amber)] mx-auto">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--color-navy)]">Something went wrong</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          An unexpected error occurred while loading this view. Your saved records are safe.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
          <button type="button" onClick={reset} className="btn-primary">
            <RotateCcw className="w-4 h-4" /> Try again
          </button>
          <Link href="/" className="btn-secondary">
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
