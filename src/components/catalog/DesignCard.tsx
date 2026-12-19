"use client";

import React, { useState } from "react";
import Link from "next/link";
import type {
  DesignMeta,
  DesignRecord,
  DesignTokens,
} from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { useTastefileUi } from "@/components/layout/ThemeProvider";
import {
  BookmarkIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
} from "@/components/ui/Icons";
import { contrastRatio } from "@/lib/contrast";
import { compileDesignExport } from "@/lib/compiler";
import { DEFAULT_REMIX_STATE } from "@/lib/remix";

export interface HomeDesignSummary {
  meta: DesignMeta;
  tokens: DesignTokens;
  compiledDesignMd?: {
    content: string;
    filename: string;
    mimeType: string;
  };
  sectionCount: number;
}

const designMdCache = new Map<
  string,
  { content: string; filename: string; mimeType: string }
>();

export async function fetchCompiledDesignMd(
  slug: string
): Promise<{ content: string; filename: string; mimeType: string }> {
  const cached = designMdCache.get(slug);
  if (cached) return cached;
  const res = await fetch(
    `/api/designs/${encodeURIComponent(slug)}/raw?format=design-md&stack=agnostic`
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch DESIGN.md (${res.status})`);
  }
  const content = await res.text();
  const result = {
    content,
    filename: `${slug}-DESIGN.md`,
    mimeType: "text/markdown;charset=utf-8",
  };
  designMdCache.set(slug, result);
  return result;
}

export interface DesignCardProps {
  design: DesignRecord | HomeDesignSummary;
  locale: Locale;
  dict: Dictionary;
}

function InspectArrowIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M6 14L14 6M14 6H7.5M14 6V12.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PreviewThumbnail({
  design,
}: {
  design: DesignRecord | HomeDesignSummary;
}) {
  const [failed, setFailed] = useState(false);
  const { colors, typography } = design.tokens;

  if (failed) {
    return (
      <div
        className="flex h-full w-full flex-col justify-between p-5 pt-14 pb-32"
        style={{ backgroundColor: colors.bg, color: colors.ink }}
      >
        <span
          className="font-spec text-[10px] uppercase tracking-wider"
          style={{ color: colors.accent }}
        >
          {design.meta.vibe}
        </span>
        <span
          className="text-2xl font-bold leading-tight tracking-tight"
          style={{ fontFamily: typography.displayFont }}
        >
          {design.meta.title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={`/previews/${design.meta.slug}.jpg`}
      alt={`${design.meta.title} preview`}
      width={960}
      height={1200}
      loading="eager"
      decoding="sync"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover object-top"
      style={{ backgroundColor: colors.bg }}
    />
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
  const sectionCount =
    "sectionCount" in design ? design.sectionCount : design.sections.length;

  const resolveCompiledDesignMd = async () => {
    if ("compiledDesignMd" in design && design.compiledDesignMd) {
      return design.compiledDesignMd;
    }
    if ("designMd" in design) {
      return compileDesignExport(
        design,
        "design-md",
        "agnostic",
        DEFAULT_REMIX_STATE
      );
    }
    return fetchCompiledDesignMd(design.meta.slug);
  };

  const prefetchDesignMd = () => {
    if (!("compiledDesignMd" in design) && !("designMd" in design)) {
      void fetchCompiledDesignMd(design.meta.slug).catch(() => {});
    }
  };

  const handleCopyDesignMd = async () => {
    const { content } = await resolveCompiledDesignMd();
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = content;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadMd = async () => {
    const { content, mimeType } = await resolveCompiledDesignMd();
    const blob = new Blob([content], { type: mimeType });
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
    <article className="poster-card group relative aspect-[4/5] w-full overflow-hidden rounded-[14px]">
      {/* Full-bleed real preview screenshot */}
      <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]">
        <PreviewThumbnail design={design} />
      </div>

      {/* Top corner controls */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
        <span className="font-spec rounded-[6px] border border-white/25 bg-[#0d1417]/88 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-[#f5f7f8]">
          {design.meta.themeMode}
        </span>

        <button
          type="button"
          onClick={() => toggleBookmark(design.meta.slug)}
          aria-label={isSaved ? dict.detail.bookmarkSaved : dict.detail.bookmarkSave}
          aria-pressed={isSaved}
          className={`pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-[10px] border transition-colors sm:h-9 sm:w-9 ${
            isSaved
              ? "border-[#ff8a92] bg-[#b82218]/92 text-white"
              : "border-white/25 bg-[#0d1417]/82 text-[#f5f7f8] hover:border-white/45 hover:bg-[#0d1417]"
          }`}
        >
          <BookmarkIcon filled={isSaved} size={15} />
        </button>
      </div>

      {/* Full-poster clickable inspect overlay with frosted Workbench pill on hover/focus */}
      <Link
        href={href}
        aria-label={`${dict.home.heroPrimaryCta}: ${design.meta.title}`}
        className="group/inspect absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/28 pb-20 opacity-0 transition-opacity duration-200 hover:opacity-100 focus-visible:opacity-100 group-hover:opacity-100"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-[#0d1417]/88 px-4 py-2 text-xs font-semibold text-white shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover/inspect:scale-[1.03]">
          <span>{dict.home.heroInspectLink}</span>
          <InspectArrowIcon />
        </span>
        <span className="font-spec rounded-[6px] border border-white/25 bg-[#0d1417]/88 px-3 py-1 text-[10.5px] font-medium text-[#f5f7f8]">
          {ratio}:1 WCAG · {sectionCount} {dict.catalog.sectionsLabel}
        </span>
      </Link>

      {/* Bottom dark frosted scrim with title, palette swatches & always-accessible 1-click actions */}
      <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#081012]/98 via-[#081012]/92 to-transparent px-3.5 pt-12 pb-3.5 text-[#f5f7f8]">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="font-spec truncate text-[10px] uppercase tracking-wider text-[#b8c7cc]">
            {categoryLabel}
          </span>
          <div
            className="flex shrink-0 items-center gap-1"
            aria-label={locale === "id" ? "Token warna" : "Color tokens"}
          >
            {[
              design.tokens.colors.bg,
              design.tokens.colors.surface,
              design.tokens.colors.ink,
              design.tokens.colors.accent,
            ].map((hex, i) => (
              <span
                key={`${hex}-${i}`}
                className="h-2.5 w-2.5 rounded-full border border-white/35"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
          </div>
        </div>

        <Link
          href={href}
          className="font-display block truncate text-[16px] font-bold leading-snug tracking-tight text-[#f5f7f8] transition-colors hover:text-white"
        >
          {design.meta.title}
        </Link>
        <p className="truncate text-[11.5px] text-[#c3d2d6]">
          {design.meta.niche[locale]}
        </p>

        <div className="mt-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onMouseEnter={prefetchDesignMd}
            onFocus={prefetchDesignMd}
            onClick={() => void handleCopyDesignMd()}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[10px] border px-2.5 text-[11px] font-medium transition-colors active:scale-[0.98] sm:min-h-[36px] ${
              copied
                ? "border-[#56dfa0]/75 bg-[#0f2c22] text-[#56dfa0]"
                : "border-white/25 bg-white/12 text-[#f5f7f8] hover:border-white/40 hover:bg-white/22"
            }`}
          >
            {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            <span className="truncate">
              {copied ? dict.catalog.copied : dict.catalog.copyDesignMd}
            </span>
          </button>

          <button
            type="button"
            onMouseEnter={prefetchDesignMd}
            onFocus={prefetchDesignMd}
            onClick={() => void handleDownloadMd()}
            aria-label={`${dict.catalog.downloadMd}: ${design.meta.title}`}
            title={dict.catalog.downloadMd}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-white/25 bg-white/12 text-[#f5f7f8] transition-colors hover:border-white/40 hover:bg-white/22 active:scale-[0.97] sm:h-9 sm:w-9"
          >
            <DownloadIcon size={13} />
          </button>

          <Link
            href={href}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-[#f5f7f8] px-3.5 text-[11px] font-semibold text-[#0d1417] transition-colors hover:bg-white active:scale-[0.97] sm:min-h-[36px]"
          >
            {dict.detail.remixToggle}
          </Link>
        </div>
      </div>
    </article>
  );
}
