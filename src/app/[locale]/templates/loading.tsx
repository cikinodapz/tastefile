import React from "react";

export default function TemplatesLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading templates / Memuat template"
      className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      <span className="sr-only">Loading templates / Memuat template</span>
      <div className="mx-auto mb-10 max-w-2xl space-y-3 text-center">
        <div className="mx-auto h-9 w-56 animate-pulse rounded-[10px] bg-[var(--glass-tile-bg)]" />
        <div className="mx-auto h-5 w-96 max-w-full animate-pulse rounded-[8px] bg-[var(--glass-tile-bg)]" />
      </div>

      <div className="glass-surface mb-6 h-28 animate-pulse rounded-[18px]" />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="aspect-[4/5] w-full animate-pulse rounded-[14px] border border-[var(--hairline)] bg-[var(--glass-surface-bg)]"
          />
        ))}
      </div>
    </div>
  );
}
