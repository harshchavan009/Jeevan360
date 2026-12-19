"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)jeevan360_consent=(accepted|essential)/);
    if (!match) setVisible(true);
  }, []);

  const saveConsent = (choice: "accepted" | "essential") => {
    document.cookie = `jeevan360_consent=${choice}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie and privacy preference"
      className="fixed bottom-4 left-4 right-4 z-50 max-w-2xl mx-auto rounded-[8px] border border-[var(--color-border)] bg-white shadow-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
        We use essential cookies to keep your session and language selection working. No third-party
        advertising trackers are used. Read our{" "}
        <Link href="/privacy" className="text-[var(--color-teal)] font-semibold hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="flex gap-2 shrink-0">
        <button
          type="button"
          onClick={() => saveConsent("essential")}
          className="btn-secondary !h-8 !px-3 !text-xs"
        >
          Essential only
        </button>
        <button
          type="button"
          onClick={() => saveConsent("accepted")}
          className="btn-primary !h-8 !px-3 !text-xs"
        >
          Accept
        </button>
      </div>
    </div>
  );
}
