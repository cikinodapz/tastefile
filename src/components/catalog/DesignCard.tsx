"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { useTastefileUi } from "@/components/layout/ThemeProvider";
import {
  BookmarkIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
} from "@/components/ui/Icons";
import { contrastRatio, pickReadableInk } from "@/lib/contrast";

export interface DesignCardProps {
  design: DesignRecord;
  locale: Locale;
  dict: Dictionary;
}

function DesignSpecimenThumb({
  design,
  categoryLabel,
}: {
  design: DesignRecord;
  categoryLabel: string;
}) {
  const { colors, geometry } = design.tokens;
  const cat = design.meta.category;
  const accentInk = pickReadableInk(colors.accent);

  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border)] p-4 transition-transform duration-300 group-hover:scale-[1.015]"
      style={{ backgroundColor: colors.bg, color: colors.ink }}
    >
      {/* Sleek corner mono chip (watched.cx poster-card badge) */}
      <div className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 flex items-center gap-1.5">
        <span className="font-spec rounded-[4px] bg-black/75 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#f5f5f5]">
          {design.meta.themeMode} · {categoryLabel}
        </span>
      </div>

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
            <div className="h-2 w-3/4 opacity-45" style={{ backgroundColor: colors.muted }} />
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
                  <span className="font-spec opacity-80">job_884{row}</span>
                  <span
                    className="font-spec px-1.5 py-0.5 text-[8px]"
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
                strokeOpacity={idx % 2 === 0 ? "0.78" : "0.55"}
              />
            ))}
          </svg>
          <div className="relative z-10 max-w-[75%] space-y-1">
            <div className="font-display text-base font-bold leading-tight">
              Lightfield Hero
            </div>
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
                <span
                  className="h-1.5 w-8 opacity-65"
                  style={{ backgroundColor: colors.ink }}
                />
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: item === 1 ? colors.accent : colors.muted,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid h-[calc(100%-34px)] grid-cols-[1.35fr_0.9fr] items-end gap-3">
          <div className="space-y-2 pb-2">
            <div
              className="text-lg leading-tight"
              style={{
                fontFamily:
                  design.meta.slug === "atelier-mono" ||
                  design.meta.slug === "meridian-wealth"
                    ? "var(--font-serif), Georgia, serif"
                    : "var(--font-display), var(--font-sans), sans-serif",
              }}
            >
              {design.meta.vibe}
            </div>
            <div
              className="h-1.5 w-3/4 opacity-50"
              style={{ backgroundColor: colors.muted }}
            />
            <div
              className="h-1.5 w-1/2 opacity-30"
              style={{ backgroundColor: colors.muted }}
            />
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
              <span
                className="h-2.5 w-2.5"
                style={{ backgroundColor: colors.accent }}
              />
              <span
                className="h-2.5 w-2.5"
                style={{ backgroundColor: colors.muted }}
              />
            </div>
            <div
              className="flex h-5 w-full items-center justify-center font-spec text-[8px] font-semibold"
              style={{
                backgroundColor: colors.accent,
                color: accentInk,
                borderRadius: geometry.radius,
              }}
            >
              DESIGN.md
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DesignCard({ design, locale, dict }: DesignCardProps) {
  const { bookmarks, toggleBookmark } = useTastefileUi();
  const [copied, setCopied] = useState(false);

  const isSaved = bookmarks.includes(design.meta.slug);
  const categoryLabel =
    dict.catalog.categories[design.meta.category] ?? design.meta.category;
  const href = localeHref(locale, `/templates/${design.meta.slug}`);
  const ratio = contrastRatio(design.tokens.colors.ink, design.tokens.colors.bg);

  const handleCopyDesignMd = async () => {
    try {
      await navigator.clipboard.writeText(design.designMd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement("textarea");
      textarea.value = design.designMd;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadMd = () => {
    const blob = new Blob([design.designMd], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${design.meta.slug}-DESIGN.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <article className="poster-card group flex flex-col overflow-hidden rounded-[12px]">
      <Link href={href} className="block overflow-hidden">
        <DesignSpecimenThumb design={design} categoryLabel={categoryLabel} />
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={href}
                className="font-display block truncate text-base font-bold tracking-tight text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
              >
                {design.meta.title}
              </Link>
              <div className="truncate text-xs text-[var(--ink-muted)]">
                {design.meta.vibe} · {design.meta.niche[locale]}
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleBookmark(design.meta.slug)}
              aria-label={isSaved ? dict.detail.bookmarkSaved : dict.detail.bookmarkSave}
              aria-pressed={isSaved}
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border transition-colors sm:h-9 sm:w-9 ${
                isSaved
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                  : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
              }`}
            >
              <BookmarkIcon filled={isSaved} size={15} />
            </button>
          </div>

          <p className="line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
            {design.meta.tagline[locale]}
          </p>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1.5" aria-label="Color tokens">
              {[
                design.tokens.colors.bg,
                design.tokens.colors.surface,
                design.tokens.colors.ink,
                design.tokens.colors.accent,
              ].map((hex, i) => (
                <span
                  key={`${hex}-${i}`}
                  className="h-3.5 w-3.5 rounded-[3px] border border-[var(--border-strong)]"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
            <span className="font-spec text-[11px] text-[var(--ink-muted)]">
              {ratio}:1 WCAG
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-3">
          <button
            type="button"
            onClick={handleCopyDesignMd}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[8px] border px-2.5 text-xs font-medium transition-colors sm:min-h-[36px] ${
              copied
                ? "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)]"
            }`}
          >
            {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
            <span className="truncate">
              {copied ? dict.catalog.copied : dict.catalog.copyDesignMd}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadMd}
            aria-label={`${dict.catalog.downloadMd}: ${design.meta.title}`}
            title={dict.catalog.downloadMd}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)] sm:min-h-[36px] sm:min-w-[36px]"
          >
            <DownloadIcon size={14} />
          </button>

          <Link
            href={href}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-[var(--primary-pill-bg)] px-3 text-xs font-semibold text-[var(--primary-pill-ink)] transition-colors hover:bg-[var(--primary-pill-bg-hover)] sm:min-h-[36px]"
          >
            {dict.home.heroPrimaryCta}
          </Link>
        </div>
      </div>
    </article>
  );
}
