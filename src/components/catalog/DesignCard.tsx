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
import { contrastRatio, pickReadableInk } from "@/lib/contrast";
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

function PosterArtwork({ design }: { design: DesignRecord | HomeDesignSummary }) {
  const { colors, geometry } = design.tokens;
  const slug = design.meta.slug;
  const cat = design.meta.category;
  const accentInk = pickReadableInk(colors.accent);

  if (slug === "fulcrum-growth") {
    const dotHeights = [2, 5, 4, 2, 6, 8, 5, 3, 7, 4, 6, 3];
    return (
      <div
        className="flex h-full w-full flex-col justify-between p-4 pb-32"
        style={{ backgroundColor: colors.bg, color: colors.ink }}
      >
        <div
          className="flex items-center justify-between border-b pb-2 pt-8"
          style={{ borderColor: colors.border }}
        >
          <span className="font-spec text-[9.5px] font-semibold uppercase tracking-wider opacity-85">
            FULCRUM / GOALS
          </span>
          <span
            className="font-spec rounded-full px-2 py-0.5 text-[8.5px] font-semibold"
            style={{ backgroundColor: colors.accent, color: accentInk }}
          >
            + AI AGENT
          </span>
        </div>

        <div className="my-2.5 grid flex-1 grid-cols-[26px_1fr_44px] gap-1.5">
          {/* Mini Left Rail */}
          <div
            className="flex flex-col justify-between p-1.5"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: geometry.radius,
            }}
          >
            <div className="space-y-1.5">
              <span className="block h-2 w-full rounded-[2px]" style={{ backgroundColor: colors.accent }} />
              <span className="block h-1.5 w-full rounded-[2px] opacity-35" style={{ backgroundColor: colors.muted }} />
              <span className="block h-1.5 w-3/4 rounded-[2px] opacity-30" style={{ backgroundColor: colors.muted }} />
              <span className="block h-1.5 w-4/5 rounded-[2px] opacity-25" style={{ backgroundColor: colors.muted }} />
            </div>
            <span className="block h-2.5 w-full rounded-[3px] opacity-60" style={{ backgroundColor: colors.accent }} />
          </div>

          {/* Mini Center Workspace: Dual KPIs + Dot-Matrix Progress */}
          <div className="flex flex-col gap-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: "TOTAL", val: "15,612" },
                { label: "IMPACT", val: "$780K" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="p-2"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: geometry.radius,
                  }}
                >
                  <div className="font-spec text-[7px] opacity-70">{kpi.label}</div>
                  <div className="mt-0.5 text-[12px] font-bold tracking-tight tabular-nums">
                    {kpi.val}
                  </div>
                </div>
              ))}
            </div>

            {/* Dot-Matrix Progress Grid */}
            <div
              className="flex flex-1 items-end p-2"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: geometry.radius,
              }}
            >
              <svg viewBox="0 0 118 46" className="h-full w-full" aria-hidden="true">
                <defs>
                  <pattern
                    id="tf-dot-rows"
                    width="10"
                    height="6"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="7" height="4" rx="1" fill="#ffffff" />
                  </pattern>
                  <mask id="tf-dot-mask">
                    <rect width="118" height="46" fill="url(#tf-dot-rows)" />
                  </mask>
                </defs>
                <g mask="url(#tf-dot-mask)">
                  {dotHeights.map((count, colIdx) => {
                    const x = colIdx * 10;
                    const activeH = count * 6;
                    return (
                      <React.Fragment key={colIdx}>
                        <rect
                          x={x}
                          y={0}
                          width={7}
                          height={46}
                          fill={colors.border}
                          opacity={0.45}
                        />
                        <rect
                          x={x}
                          y={48 - activeH}
                          width={7}
                          height={activeH}
                          fill={colors.accent}
                        />
                      </React.Fragment>
                    );
                  })}
                </g>
              </svg>
            </div>
          </div>

          {/* Mini Right AI Agent Panel */}
          <div
            className="flex flex-col items-center justify-between p-1.5"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: geometry.radius,
            }}
          >
            <span
              className="mt-2 h-3.5 w-3.5 rounded-full"
              style={{ backgroundColor: "#e8593c" }}
            />
            <div className="w-full space-y-1">
              <span className="block h-1.5 w-full rounded-[2px] opacity-30" style={{ backgroundColor: colors.muted }} />
              <span className="block h-1.5 w-4/5 rounded-[2px] opacity-25" style={{ backgroundColor: colors.muted }} />
            </div>
            <span
              className="h-3.5 w-full rounded-[4px]"
              style={{ backgroundColor: colors.accent }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (slug === "pulse-ops" || cat === "dashboard") {
    return (
      <div
        className="flex h-full w-full flex-col justify-between p-4 pb-32"
        style={{ backgroundColor: colors.bg, color: colors.ink }}
      >
        <div
          className="flex items-center justify-between border-b pb-2.5 pt-8"
          style={{ borderColor: colors.border }}
        >
          <span className="font-spec text-[10px] uppercase tracking-wider opacity-80">
            QUEUE / LIVE OPS
          </span>
          <span
            className="font-spec rounded-[4px] px-1.5 py-0.5 text-[9px] font-semibold"
            style={{ backgroundColor: colors.accent, color: accentInk }}
          >
            4 WORKERS
          </span>
        </div>

        <div className="my-3 grid grid-cols-[36px_1fr] gap-2.5">
          <div
            className="flex flex-col gap-2 p-1.5"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: geometry.radius,
            }}
          >
            <span className="h-2.5 w-full rounded-[2px]" style={{ backgroundColor: colors.accent }} />
            <span className="h-2 w-full rounded-[2px] opacity-40" style={{ backgroundColor: colors.muted }} />
            <span className="h-2 w-3/4 rounded-[2px] opacity-30" style={{ backgroundColor: colors.muted }} />
            <span className="h-2 w-4/5 rounded-[2px] opacity-25" style={{ backgroundColor: colors.muted }} />
          </div>

          <div className="space-y-2.5">
            {/* Stepped throughput bars */}
            <div
              className="flex h-16 items-end gap-1 p-2"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: geometry.radius,
              }}
            >
              {[35, 58, 42, 76, 64, 92, 48, 84, 70, 52].map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t-[2px]"
                  style={{
                    height: `${h}%`,
                    backgroundColor: i === 5 || i === 7 ? colors.accent : colors.border,
                  }}
                />
              ))}
            </div>

            {/* Job queue rows */}
            <div
              className="space-y-1.5 p-2.5"
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: geometry.radius,
              }}
            >
              {[
                { id: "job_9041", st: "retry", active: true },
                { id: "job_9042", st: "ok", active: false },
                { id: "job_9043", st: "ok", active: false },
              ].map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between border-b pb-1 last:border-b-0 last:pb-0"
                  style={{ borderColor: colors.border }}
                >
                  <span className="font-spec text-[9px] opacity-85">{row.id}</span>
                  <span
                    className="font-spec px-1.5 py-0.5 text-[8px] uppercase"
                    style={{
                      border: `1px solid ${row.active ? colors.accent : colors.border}`,
                      color: row.active ? colors.accent : colors.muted,
                    }}
                  >
                    {row.st}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === "prism-drift" || cat === "hero-shader") {
    return (
      <div
        className="relative flex h-full w-full flex-col justify-between overflow-hidden p-4 pb-32"
        style={{ backgroundColor: colors.bg, color: colors.ink }}
      >
        <svg
          viewBox="0 0 280 340"
          className="absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          {[36, 62, 88, 114, 140, 166, 192, 218, 244].map((y, idx) => (
            <path
              key={y}
              d={`M-10 ${y} C 65 ${y - 34}, 145 ${y + 38}, 290 ${y - 16}`}
              stroke={idx % 3 === 1 ? colors.accent : colors.border}
              strokeWidth={idx % 3 === 1 ? "1.9" : "1.1"}
              strokeOpacity={idx % 3 === 1 ? "0.9" : "0.55"}
            />
          ))}
        </svg>

        <div className="relative z-10 pt-9">
          <div className="font-spec text-[10px] uppercase tracking-widest" style={{ color: colors.accent }}>
            LIGHTFIELD / 0 DEPS
          </div>
          <div className="font-display mt-2 text-2xl font-bold leading-[1.02] tracking-tight">
            Topographic Canvas Hero
          </div>
        </div>

        <div
          className="relative z-10 flex items-center justify-between border-t pt-2.5 font-spec text-[9px]"
          style={{ borderColor: colors.border, color: colors.muted }}
        >
          <span>60FPS CONTOUR</span>
          <span>REMIX REACTIVE</span>
        </div>
      </div>
    );
  }

  if (slug === "meridian-wealth") {
    return (
      <div
        className="flex h-full w-full flex-col justify-between p-4 pb-32"
        style={{ backgroundColor: colors.bg, color: colors.ink }}
      >
        <div
          className="mt-8 flex h-full flex-col justify-between border p-3.5"
          style={{ borderColor: colors.border, backgroundColor: colors.surface }}
        >
          <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: colors.border }}>
            <span className="font-editorial text-sm">Meridian</span>
            <span className="font-spec text-[9px] uppercase" style={{ color: colors.accent }}>
              TREASURY
            </span>
          </div>

          <div className="my-3 space-y-2">
            <div className="font-editorial text-xl leading-[1.08]">
              Capital allocation with institutional restraint.
            </div>
            <div className="grid grid-cols-3 gap-1.5 pt-2">
              {[
                { label: "30D", val: "44%" },
                { label: "90D", val: "36%" },
                { label: "180D", val: "20%" },
              ].map((b) => (
                <div
                  key={b.label}
                  className="border p-1.5 text-center"
                  style={{ borderColor: colors.border, backgroundColor: colors.bg }}
                >
                  <div className="font-spec text-[8px]" style={{ color: colors.muted }}>
                    {b.label}
                  </div>
                  <div className="font-spec mt-0.5 text-[11px] font-semibold" style={{ color: colors.accent }}>
                    {b.val}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-end gap-1.5 pt-1">
            {[45, 72, 58, 88, 66].map((h, i) => (
              <span
                key={i}
                className="flex-1"
                style={{
                  height: `${Math.round(h * 0.36)}px`,
                  backgroundColor: i === 3 ? colors.accent : colors.border,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (slug === "forge-cli") {
    return (
      <div
        className="flex h-full w-full flex-col justify-between p-4 pb-32"
        style={{ backgroundColor: colors.bg, color: colors.ink }}
      >
        <div
          className="mt-8 flex items-center justify-between border-b pb-2"
          style={{ borderColor: colors.border }}
        >
          <span className="font-spec text-[10px] font-semibold">FORGE CLI</span>
          <span className="font-spec text-[9px]" style={{ color: colors.accent }}>
            REV 04.2
          </span>
        </div>

        <div className="my-3 space-y-2.5">
          <div
            className="border p-2.5 font-spec text-[10px]"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: geometry.radius,
            }}
          >
            <span style={{ color: colors.accent }}>$</span> forge run --fast --json
          </div>

          <div className="flex flex-wrap gap-1">
            {["--concurrency=8", "--cache", "--dag"].map((flag, i) => (
              <span
                key={flag}
                className="font-spec px-1.5 py-0.5 text-[8.5px]"
                style={{
                  backgroundColor: i === 0 ? colors.accent : colors.surface,
                  color: i === 0 ? accentInk : colors.muted,
                  border: `1px solid ${i === 0 ? colors.accent : colors.border}`,
                  borderRadius: geometry.radius,
                }}
              >
                {flag}
              </span>
            ))}
          </div>

          {/* Mini DAG flow */}
          <div
            className="flex items-center justify-between border p-2.5"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: geometry.radius,
            }}
          >
            {["PARSE", "BUILD", "SHIP"].map((node, i) => (
              <React.Fragment key={node}>
                <span
                  className="font-spec px-1.5 py-1 text-[8px] font-medium"
                  style={{
                    border: `1px solid ${i === 1 ? colors.accent : colors.border}`,
                    color: i === 1 ? colors.accent : colors.ink,
                  }}
                >
                  {node}
                </span>
                {i < 2 && (
                  <span className="h-px flex-1 mx-1" style={{ backgroundColor: colors.border }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (slug === "kanso-commerce" || cat === "ecommerce") {
    return (
      <div
        className="flex h-full w-full flex-col justify-between p-4 pb-32"
        style={{ backgroundColor: colors.bg, color: colors.ink }}
      >
        <div
          className="mt-8 flex items-center justify-between border-b pb-2"
          style={{ borderColor: colors.border }}
        >
          <span className="font-editorial text-sm">Kanso Objects</span>
          <span className="font-spec text-[9px]" style={{ color: colors.muted }}>
            ARCHIVE 06
          </span>
        </div>

        <div className="my-3 grid flex-1 grid-cols-2 gap-2">
          <div
            className="col-span-2 flex items-center justify-between border p-3"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: geometry.radius,
            }}
          >
            <div className="space-y-1">
              <div className="font-editorial text-base leading-tight">
                Stoneware Carafe
              </div>
              <div className="flex gap-1.5 pt-1">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors.ink }} />
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors.accent }} />
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors.muted }} />
              </div>
            </div>
            <svg width="46" height="58" viewBox="0 0 46 58" fill="none" aria-hidden="true">
              <ellipse cx="23" cy="52" rx="14" ry="3" fill={colors.border} />
              <path
                d="M17 10H29L33 24C35 32 33 48 23 48C13 48 11 32 13 24L17 10Z"
                fill={colors.accent}
                fillOpacity="0.82"
              />
            </svg>
          </div>

          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between border p-2"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: geometry.radius,
              }}
            >
              <div
                className="h-10 w-full"
                style={{ backgroundColor: colors.bg, border: `1px solid ${colors.border}` }}
              />
              <div className="mt-2 h-1.5 w-2/3 opacity-60" style={{ backgroundColor: colors.ink }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* Default: Editorial Swiss specimen (atelier-mono & editorial landing pages) */
  return (
    <div
      className="flex h-full w-full flex-col justify-between p-4 pb-32"
      style={{ backgroundColor: colors.bg, color: colors.ink }}
    >
      <div
        className="mt-8 flex items-center justify-between border-b pb-2"
        style={{ borderColor: colors.border }}
      >
        <span className="font-spec text-[9px] uppercase tracking-wider" style={{ color: colors.muted }}>
          FOLIO 01 / SWISS GRID
        </span>
        <span
          className="h-2.5 w-6"
          style={{ backgroundColor: colors.accent, borderRadius: geometry.radius }}
        />
      </div>

      <div className="my-3 space-y-3">
        <div className="font-editorial text-2xl leading-[1.03] tracking-tight">
          {design.meta.vibe}
        </div>
        <div className="grid grid-cols-[1.2fr_0.8fr] gap-2">
          <div
            className="space-y-1.5 border p-2.5"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: geometry.radius,
            }}
          >
            <div className="font-spec text-[8.5px]" style={{ color: colors.muted }}>
              SPECIMEN
            </div>
            <div className="h-1.5 w-full opacity-75" style={{ backgroundColor: colors.ink }} />
            <div className="h-1.5 w-4/5 opacity-45" style={{ backgroundColor: colors.muted }} />
            <div className="h-1.5 w-3/5 opacity-30" style={{ backgroundColor: colors.muted }} />
          </div>
          <div
            className="flex flex-col justify-between p-2.5"
            style={{
              backgroundColor: colors.accent,
              color: accentInk,
              borderRadius: geometry.radius,
            }}
          >
            <span className="font-spec text-[8px] uppercase opacity-85">INK</span>
            <span className="font-spec text-[10px] font-semibold">{colors.accent}</span>
          </div>
        </div>
      </div>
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
      {/* Full-bleed poster miniature artwork */}
      <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]">
        <PosterArtwork design={design} />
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
      <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#081012]/96 via-[#081012]/86 to-transparent px-3.5 pt-10 pb-3.5 text-[#f5f7f8]">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="font-spec truncate text-[10px] uppercase tracking-wider text-[#b8c7cc]">
            {categoryLabel}
          </span>
          <div className="flex shrink-0 items-center gap-1" aria-label="Color tokens">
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
            Remix
          </Link>
        </div>
      </div>
    </article>
  );
}
