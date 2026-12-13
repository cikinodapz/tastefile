"use client";

import React from "react";
import Link from "next/link";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { useTastefileUi } from "@/components/layout/ThemeProvider";
import { BookmarkIcon } from "@/components/ui/Icons";

interface DesignCardProps {
  design: DesignRecord;
  locale: Locale;
  dict: Dictionary;
}

function DesignSpecimenThumb({ design }: { design: DesignRecord }) {
  const { colors, geometry } = design.tokens;
  const cat = design.meta.category;

  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border)] p-4 transition-transform duration-300 group-hover:scale-[1.01]"
      style={{ backgroundColor: colors.bg, color: colors.ink }}
    >
      {/* Top chrome bar inside miniature */}
      <div
        className="mb-3 flex items-center justify-between border-b pb-2"
        style={{ borderColor: colors.border }}
      >
        <span className="text-[11px] font-semibold tracking-tight">
          {design.meta.title}
        </span>
        <span
          className="h-2.5 w-8"
          style={{ backgroundColor: colors.accent, borderRadius: geometry.radius }}
        />
      </div>

      {/* Category-specific architectural miniature */}
      {cat === "dashboard" ? (
        <div className="grid h-[calc(100%-34px)] grid-cols-[44px_1fr] gap-2.5">
          <div
            className="flex flex-col gap-1.5 p-1.5"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: geometry.radius,
            }}
          >
            <div className="h-2 w-full" style={{ backgroundColor: colors.accent }} />
            <div className="h-2 w-3/4 opacity-40" style={{ backgroundColor: colors.muted }} />
            <div className="h-2 w-2/3 opacity-30" style={{ backgroundColor: colors.muted }} />
          </div>
          <div
            className="flex flex-col justify-between p-2.5"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: geometry.radius,
            }}
          >
            <div className="space-y-1.5">
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between border-b pb-1 text-[9px]"
                  style={{ borderColor: colors.border }}
                >
                  <span className="font-spec opacity-75">job_884{row}</span>
                  <span
                    className="px-1.5 py-0.5 font-spec text-[8px]"
                    style={{
                      border: `1px solid ${row === 0 ? colors.accent : colors.border}`,
                      color: row === 0 ? colors.accent : colors.muted,
                    }}
                  >
                    {row === 0 ? "retry" : "ok"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : cat === "hero-shader" ? (
        <div className="relative flex h-[calc(100%-34px)] flex-col justify-end overflow-hidden p-2">
          <svg
            viewBox="0 0 320 120"
            className="absolute inset-0 h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            {[18, 36, 54, 72, 90, 106].map((y, idx) => (
              <path
                key={y}
                d={`M0 ${y} Q 80 ${y - 18}, 160 ${y + 6} T 320 ${y - 8}`}
                stroke={idx % 2 === 0 ? colors.accent : colors.border}
                strokeWidth={idx % 2 === 0 ? "1.6" : "1"}
                strokeOpacity={idx % 2 === 0 ? "0.75" : "0.55"}
              />
            ))}
          </svg>
          <div className="relative z-10 max-w-[75%] space-y-1">
            <div className="text-base font-bold leading-tight">Lightfield Hero</div>
            <div className="font-spec text-[9px]" style={{ color: colors.muted }}>
              CANVAS CONTOUR / 0 DEPS
            </div>
          </div>
        </div>
      ) : cat === "ecommerce" ? (
        <div className="grid h-[calc(100%-34px)] grid-cols-3 gap-2">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="flex flex-col justify-between p-2"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: geometry.radius,
              }}
            >
              <div
                className="h-10 w-full"
                style={{
                  backgroundColor: colors.bg,
                  border: `1px solid ${colors.border}`,
                }}
              />
              <div className="flex items-center justify-between pt-1.5">
                <span className="h-1.5 w-8 opacity-60" style={{ backgroundColor: colors.ink }} />
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item === 1 ? colors.accent : colors.muted }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid h-[calc(100%-34px)] grid-cols-[1.35fr_0.9fr] items-end gap-3">
          <div className="space-y-2">
            <div
              className="text-lg leading-tight"
              style={{
                fontFamily:
                  design.meta.slug === "atelier-mono" || design.meta.slug === "meridian-wealth"
                    ? "var(--font-serif), Georgia, serif"
                    : "var(--font-sans), sans-serif",
              }}
            >
              {design.meta.vibe}
            </div>
            <div className="h-1.5 w-3/4 opacity-45" style={{ backgroundColor: colors.muted }} />
            <div className="h-1.5 w-1/2 opacity-30" style={{ backgroundColor: colors.muted }} />
          </div>
          <div
            className="flex h-full flex-col justify-between p-2.5"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: geometry.radius,
            }}
          >
            <div className="flex gap-1">
              <span className="h-2.5 w-2.5" style={{ backgroundColor: colors.ink }} />
              <span className="h-2.5 w-2.5" style={{ backgroundColor: colors.accent }} />
              <span className="h-2.5 w-2.5" style={{ backgroundColor: colors.muted }} />
            </div>
            <div
              className="h-4 w-full"
              style={{ backgroundColor: colors.accent, borderRadius: geometry.radius }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function DesignCard({ design, locale, dict }: DesignCardProps) {
  const { bookmarks, toggleBookmark } = useTastefileUi();
  const isSaved = bookmarks.includes(design.meta.slug);
  const categoryLabel =
    dict.catalog.categories[design.meta.category] ?? design.meta.category;
  const href = localeHref(locale, `/templates/${design.meta.slug}`);

  return (
    <article className="group flex flex-col border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--border-strong)]">
      <Link href={href} className="block overflow-hidden">
        <DesignSpecimenThumb design={design} />
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link
                href={href}
                className="text-base font-semibold tracking-tight text-[var(--ink)] hover:text-[var(--accent)]"
              >
                {design.meta.title}
              </Link>
              <div className="text-xs text-[var(--ink-muted)]">
                {categoryLabel} · {design.meta.niche[locale]}
              </div>
            </div>
            <span
              className={`font-spec shrink-0 border px-2 py-0.5 text-[11px] uppercase ${
                design.meta.tier === "free"
                  ? "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                  : "border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--ink)]"
              }`}
            >
              {design.meta.tier === "free" ? dict.catalog.free : dict.catalog.pro}
            </span>
          </div>

          <p className="line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
            {design.meta.tagline[locale]}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
          <div className="flex items-center gap-1.5" aria-label="Color tokens">
            {[
              design.tokens.colors.bg,
              design.tokens.colors.surface,
              design.tokens.colors.ink,
              design.tokens.colors.accent,
            ].map((hex, i) => (
              <span
                key={`${hex}-${i}`}
                className="h-3.5 w-3.5 border border-[var(--border-strong)]"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleBookmark(design.meta.slug)}
              aria-label={isSaved ? dict.detail.bookmarkSaved : dict.detail.bookmarkSave}
              aria-pressed={isSaved}
              className={`inline-flex h-9 w-9 items-center justify-center border transition-colors ${
                isSaved
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                  : "border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
              }`}
            >
              <BookmarkIcon filled={isSaved} size={14} />
            </button>
            <Link
              href={href}
              className="inline-flex min-h-[36px] items-center border border-[var(--ink)] bg-[var(--ink)] px-3 text-xs font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
            >
              {dict.catalog.openSandbox}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
