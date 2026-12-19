"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDictionary } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";

export default function TemplatesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();
  const locale: Locale = pathname?.startsWith("/id") ? "id" : "en";
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-16 sm:px-6 lg:px-8">
      <div
        role="alert"
        className="glass-surface mx-auto max-w-lg rounded-[18px] p-8 text-center"
      >
        <h1 className="font-display text-xl font-bold text-[var(--ink)]">
          {dict.catalog.errorTitle}
        </h1>
        {error.message && (
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
            {error.message}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary-pill-bg)] px-6 text-xs font-semibold text-[var(--primary-pill-ink)] transition-opacity hover:opacity-90"
          >
            {dict.catalog.errorRetry}
          </button>
          <Link
            href={localeHref(locale, "/")}
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)]"
          >
            {dict.nav.home}
          </Link>
        </div>
      </div>
    </div>
  );
}
