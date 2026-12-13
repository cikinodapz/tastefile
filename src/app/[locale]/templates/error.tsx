"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function TemplatesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();
  const isId = pathname?.startsWith("/id");

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-16 sm:px-6 lg:px-8">
      <div
        role="alert"
        className="glass-surface mx-auto max-w-lg rounded-[18px] p-8 text-center"
      >
        <h1 className="font-display text-xl font-bold text-[var(--ink)]">
          {isId ? "Gagal memuat galeri template" : "Failed to load templates gallery"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
          {error.message ||
            (isId
              ? "Terjadi kendala saat membaca data template. Silakan coba muat ulang."
              : "Something went wrong while reading template data. Please try again.")}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary-pill-bg)] px-6 text-xs font-semibold text-[var(--primary-pill-ink)] transition-opacity hover:opacity-90"
          >
            {isId ? "Coba Lagi" : "Try Again"}
          </button>
          <Link
            href={isId ? "/id" : "/"}
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)]"
          >
            {isId ? "Kembali ke Beranda" : "Back to Home"}
          </Link>
        </div>
      </div>
    </div>
  );
}
