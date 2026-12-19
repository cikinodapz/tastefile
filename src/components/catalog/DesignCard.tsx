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

function getDisplayFontClass(displayFont: string, tags: Set<string>): string {
  const normalized = displayFont.toLowerCase().replace(/\bsans-serif\b/g, "");
  if (
    /\bserif\b|garamond|playfair|newsreader|fraunces|lora|merriweather|instrument\s+serif|source\s+serif|georgia/.test(
      normalized
    )
  ) {
    return "font-editorial";
  }
  return tags.has("cli") || tags.has("terminal") ? "font-spec" : "font-display";
}

function getFontLabel(fontStack: string): string {
  return (fontStack.split(",")[0] ?? "").trim().replace(/^["']|["']$/g, "") || "Sans";
}

function PosterArtwork({ design }: { design: DesignRecord | HomeDesignSummary }) {
  const dotMaskId = React.useId();
  const { colors, geometry, typography } = design.tokens;
  const { category, dials, tags, title, vibe } = design.meta;
  const accentInk = pickReadableInk(colors.accent);
  const tagSet = new Set(tags.map((t) => t.toLowerCase()));
  const hasTag = (...keys: string[]) => keys.some((k) => tagSet.has(k));
  const displayClass = getDisplayFontClass(typography.displayFont, tagSet);
  const fontLabel = getFontLabel(typography.displayFont);

  const border = `${geometry.borderWidth} solid ${colors.border}`;
  const card: React.CSSProperties = { backgroundColor: colors.surface, border, borderRadius: geometry.radius };
  const shell: React.CSSProperties = { backgroundColor: colors.bg, color: colors.ink };
  const bar = (w: string, bg: string, opacity = 1, h = "h-1.5") => (
    <span className={`block ${h} ${w}`} style={{ backgroundColor: bg, opacity }} />
  );
  const header = (left: React.ReactNode, right: React.ReactNode) => (
    <div className="flex items-center justify-between gap-2 pb-2" style={{ borderBottom: border }}>
      {left}
      {right}
    </div>
  );
  const pill = (text: string) => (
    <span className="font-spec shrink-0 px-1.5 py-0.5 text-[8px] font-semibold uppercase" style={{ backgroundColor: colors.accent, color: accentInk, borderRadius: geometry.radius }}>
      {text}
    </span>
  );

  if (category === "hero-shader") {
    const count = 5 + dials.energy * 2;
    const amp = 18 + dials.motion * 10;
    return (
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden p-4 pt-12 pb-32" style={shell}>
        <svg viewBox="0 0 280 340" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => {
            const y = 34 + i * Math.round(210 / count);
            const acc = i % 3 === 1;
            return <path key={i} d={`M-10 ${y} C 70 ${y - amp}, 150 ${y + amp}, 290 ${y - Math.round(amp * 0.45)}`} stroke={acc ? colors.accent : colors.border} strokeWidth={acc ? "2" : "1.1"} strokeOpacity={acc ? "0.92" : "0.55"} />;
          })}
        </svg>
        <div className="relative z-10">
          <div className="font-spec text-[9.5px] uppercase tracking-widest" style={{ color: colors.accent }}>{vibe}</div>
          <div className={`${displayClass} mt-2 text-2xl font-bold leading-[1.03] tracking-tight`}>{title}</div>
        </div>
        <div className="relative z-10 flex items-center justify-between pt-2.5 font-spec text-[9px]" style={{ borderTop: border, color: colors.muted }}>
          <span className="truncate">{fontLabel}</span>
          {pill(colors.accent)}
        </div>
      </div>
    );
  }

  let body: React.ReactNode;
  if (category === "ecommerce") {
    const cols = dials.rhythm === 3 ? 3 : 2;
    body = (
      <>
        {header(<span className={`${displayClass} truncate text-sm font-semibold`}>{title}</span>, <span className="font-spec text-[8.5px] uppercase" style={{ color: colors.muted }}>{vibe}</span>)}
        <div className="my-2.5 flex flex-1 flex-col gap-2">
          <div className="flex flex-1 items-center justify-between p-3" style={card}>
            <div className="space-y-1.5">
              <div className={`${displayClass} text-sm leading-tight`}>{fontLabel}</div>
              {bar("w-20", colors.muted, 0.5)}
              <div className="flex gap-1.5 pt-1">
                {[colors.ink, colors.accent, colors.muted].map((hex, i) => <span key={i} className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: hex }} />)}
              </div>
            </div>
            <svg width="46" height="54" viewBox="0 0 46 54" fill="none" aria-hidden="true">
              <ellipse cx="23" cy="49" rx="14" ry="3" fill={colors.border} />
              <path d="M17 8H29L33 22C35 30 33 45 23 45C13 45 11 30 13 22L17 8Z" fill={colors.accent} fillOpacity="0.85" />
            </svg>
          </div>
          <div className={`grid gap-2 ${cols === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {Array.from({ length: cols }, (_, i) => (
              <div key={i} className="flex flex-col justify-between p-2" style={card}>
                <div className="h-9 w-full" style={{ backgroundColor: colors.bg, border, borderRadius: geometry.radius }} />
                <div className="mt-2">{bar("w-2/3", colors.ink, 0.65)}</div>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  } else if (category === "design-system") {
    const rightRail = dials.rhythm >= 2;
    body = (
      <>
        {header(<div className="flex flex-1 items-center gap-1.5 px-2 py-1" style={card}><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colors.accent }} />{bar("w-16", colors.muted, 0.45)}</div>, pill(geometry.radius))}
        <div className={`my-2.5 grid flex-1 gap-1.5 ${rightRail ? "grid-cols-[34px_1fr_30px]" : "grid-cols-[38px_1fr]"}`}>
          <div className="space-y-1.5 p-1.5" style={card}>
            {bar("w-full", colors.accent)}{bar("w-4/5", colors.muted, 0.45)}{bar("w-3/4", colors.muted, 0.35)}{bar("w-full", colors.muted, 0.25)}
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="space-y-1.5 p-2" style={card}>
              <div className={`${displayClass} truncate text-xs font-semibold`}>{vibe}</div>
              {bar("w-full", colors.ink, 0.65)}{bar("w-5/6", colors.muted, 0.35)}
            </div>
            <div className="flex flex-1 flex-col justify-center gap-1 p-2 font-spec text-[8px]" style={card}>
              <div><span style={{ color: colors.accent }}>--bg</span> {colors.bg}</div>
              <div><span style={{ color: colors.accent }}>--accent</span> {colors.accent}</div>
            </div>
          </div>
          {rightRail && (
            <div className="space-y-1.5 p-1.5" style={card}>
              {bar("w-full", colors.accent, 1, "h-1")}{bar("w-3/4", colors.muted, 0.4, "h-1")}{bar("w-4/5", colors.muted, 0.3, "h-1")}
            </div>
          )}
        </div>
      </>
    );
  } else if (category === "dashboard" && hasTag("auth", "security", "onboarding", "login", "passkey", "account")) {
    body = (
      <>
        {header(<span className="font-spec truncate text-[9px] uppercase tracking-wider" style={{ color: colors.muted }}>{vibe}</span>, <span className="h-2 w-2 rounded-full" style={{ backgroundColor: colors.accent }} />)}
        <div className="my-2.5 flex flex-1 flex-col justify-center gap-2 p-3" style={card}>
          <div className="grid grid-cols-2 gap-1 p-1" style={{ backgroundColor: colors.bg, border, borderRadius: geometry.radius }}>
            <span className="h-2.5" style={{ backgroundColor: colors.accent, borderRadius: geometry.radius }} />
            <span className="h-2.5 opacity-25" style={{ backgroundColor: colors.muted, borderRadius: geometry.radius }} />
          </div>
          {[0, 1].map((i) => <div key={i} className="h-5 w-full" style={{ backgroundColor: colors.bg, border, borderRadius: geometry.radius }} />)}
          <div className="flex h-6 items-center justify-center font-spec text-[8.5px] font-semibold uppercase" style={{ backgroundColor: colors.accent, color: accentInk, borderRadius: geometry.radius }}>
            {fontLabel}
          </div>
        </div>
      </>
    );
  } else if (category === "dashboard" && hasTag("mobile", "pwa", "habit", "consumer", "checklist", "tracker")) {
    body = (
      <div className="mx-auto flex h-full w-4/5 flex-col justify-between p-2.5" style={card}>
        <div className="flex items-center justify-between">
          <span className={`${displayClass} truncate text-xs font-semibold`}>{vibe}</span>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke={colors.border} strokeWidth="2.5" />
            <circle cx="12" cy="12" r="9" fill="none" stroke={colors.accent} strokeWidth="2.5" strokeDasharray="38 18" strokeLinecap="round" />
          </svg>
        </div>
        <div className="space-y-1.5">
          {[true, true, false].map((checked, i) => (
            <div key={i} className="flex items-center gap-2 px-2 py-1.5" style={{ backgroundColor: colors.bg, border, borderRadius: geometry.radius }}>
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: checked ? colors.accent : "transparent", border }} />
              {bar("flex-1", checked ? colors.ink : colors.muted, 0.6)}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-1 pt-1" style={{ borderTop: border }}>
          {[0, 1, 2].map((t) => <span key={t} className="h-2" style={{ backgroundColor: t === 0 ? colors.accent : colors.border, borderRadius: geometry.radius }} />)}
        </div>
      </div>
    );
  } else if (category === "dashboard" && hasTag("copilot", "chat", "assistant", "thread") && !hasTag("dot-matrix", "analytics")) {
    body = (
      <>
        {header(<span className="font-spec truncate text-[9px] uppercase tracking-wider" style={{ color: colors.muted }}>{vibe}</span>, <span className="h-2 w-8" style={{ backgroundColor: colors.accent, borderRadius: geometry.radius }} />)}
        <div className="my-2.5 grid flex-1 grid-cols-[26px_1fr_32px] gap-1.5">
          <div className="space-y-1.5 p-1.5" style={card}>{bar("w-full", colors.accent, 1, "h-2")}{bar("w-4/5", colors.muted, 0.35)}{bar("w-full", colors.muted, 0.25)}</div>
          <div className="flex flex-col justify-between gap-1.5">
            <div className="space-y-1.5 p-2" style={{ ...card, borderLeft: `2px solid ${colors.accent}` }}>{bar("w-4/5", colors.ink, 0.75)}{bar("w-full", colors.muted, 0.4)}{bar("w-3/5", colors.muted, 0.3)}</div>
            <div className="flex items-center justify-between px-2 py-1.5" style={card}>{bar("w-16", colors.muted, 0.45)}<span className="h-2.5 w-4" style={{ backgroundColor: colors.accent, borderRadius: geometry.radius }} /></div>
          </div>
          <div className="space-y-1.5 p-1.5" style={card}>{bar("w-full", colors.border, 0.6, "h-3")}{bar("w-full", colors.muted, 0.4)}</div>
        </div>
      </>
    );
  } else if (category === "dashboard") {
    const useDot = hasTag("dot-matrix");
    const hasDrawer = hasTag("ai-agent", "copilot", "drawer");
    body = (
      <>
        {header(<span className="font-spec truncate text-[9px] uppercase tracking-wider opacity-80">{vibe}</span>, pill(geometry.radius))}
        <div className={`my-2.5 grid flex-1 gap-1.5 ${hasDrawer ? "grid-cols-[24px_1fr_36px]" : "grid-cols-[28px_1fr]"}`}>
          <div className="space-y-1.5 p-1.5" style={card}>{bar("w-full", colors.accent, 1, "h-2")}{bar("w-full", colors.muted, 0.35)}{bar("w-3/4", colors.muted, 0.25)}</div>
          <div className="flex flex-col gap-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              {[0, 1].map((i) => (
                <div key={i} className="space-y-1.5 p-2" style={card}>
                  {bar("w-8", colors.muted, 0.55, "h-1")}{bar("w-12", i === 0 ? colors.accent : colors.ink, 1, "h-2.5")}
                </div>
              ))}
            </div>
            <div className="flex flex-1 items-end p-2" style={card}>
              {useDot ? (
                <svg viewBox="0 0 118 46" className="h-full w-full" aria-hidden="true">
                  <defs>
                    <pattern id={`${dotMaskId}-p`} width="10" height="6" patternUnits="userSpaceOnUse"><rect width="7" height="4" rx="1" fill="#ffffff" /></pattern>
                    <mask id={`${dotMaskId}-m`}><rect width="118" height="46" fill={`url(#${dotMaskId}-p)`} /></mask>
                  </defs>
                  <g mask={`url(#${dotMaskId}-m)`}>
                    {[2, 5, 4, 3, 6, 8, 5, 4, 7, 4, 6, 3].map((cnt, i) => (
                      <React.Fragment key={i}>
                        <rect x={i * 10} y={0} width={7} height={46} fill={colors.border} opacity={0.45} />
                        <rect x={i * 10} y={48 - cnt * 6} width={7} height={cnt * 6} fill={colors.accent} />
                      </React.Fragment>
                    ))}
                  </g>
                </svg>
              ) : (
                <div className="flex h-full w-full items-end gap-1">
                  {[36, 62, 44, 78, 56, 90, 48, 82, 66, 50].map((h, i) => (
                    <span key={i} className="flex-1 rounded-t-[2px]" style={{ height: `${h}%`, backgroundColor: i === 5 || i === 7 ? colors.accent : colors.border }} />
                  ))}
                </div>
              )}
            </div>
          </div>
          {hasDrawer && (
            <div className="flex flex-col justify-between p-1.5" style={card}>
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: colors.accent }} />
              <div className="space-y-1">{bar("w-full", colors.muted, 0.35)}{bar("w-4/5", colors.muted, 0.25)}</div>
              <span className="h-3 w-full" style={{ backgroundColor: colors.accent, borderRadius: geometry.radius }} />
            </div>
          )}
        </div>
      </>
    );
  } else if (hasTag("cli", "devtool", "terminal", "technical", "sdk")) {
    body = (
      <>
        {header(<span className="font-spec truncate text-[9.5px] font-semibold uppercase">{title}</span>, <span className="font-spec text-[8.5px]" style={{ color: colors.accent }}>{fontLabel}</span>)}
        <div className="my-2.5 flex-1 space-y-2">
          <div className="p-2 font-spec text-[9.5px]" style={card}><span style={{ color: colors.accent }}>$</span> <span className="opacity-85">{vibe.toLowerCase()}</span></div>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => <span key={i} className="h-3.5 flex-1" style={{ backgroundColor: i === 0 ? colors.accent : colors.surface, border: i === 0 ? `1px solid ${colors.accent}` : border, borderRadius: geometry.radius }} />)}
          </div>
          <div className="flex items-center justify-between p-2.5" style={card}>
            {[0, 1, 2].map((n) => (
              <React.Fragment key={n}>
                <span className="h-4 w-10" style={{ border: n === 1 ? `1px solid ${colors.accent}` : border, backgroundColor: n === 1 ? colors.accent : colors.bg, borderRadius: geometry.radius }} />
                {n < 2 && <span className="mx-1 h-px flex-1" style={{ backgroundColor: colors.border }} />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </>
    );
  } else {
    body = (
      <>
        {header(<span className="font-spec truncate text-[9px] uppercase tracking-wider" style={{ color: colors.muted }}>{vibe}</span>, <span className="h-2.5 w-6" style={{ backgroundColor: colors.accent, borderRadius: geometry.radius }} />)}
        <div className="my-2.5 space-y-2.5">
          <div className={`${displayClass} line-clamp-2 text-[20px] leading-[1.05] tracking-tight`}>{title}</div>
          <div className={`grid gap-2 ${dials.rhythm === 3 ? "grid-cols-[1.25fr_0.75fr]" : "grid-cols-2"}`}>
            <div className="space-y-1.5 p-2.5" style={card}>
              <div className="font-spec truncate text-[8px]" style={{ color: colors.muted }}>{fontLabel}</div>
              {bar("w-full", colors.ink, 0.8)}{bar("w-4/5", colors.muted, 0.45)}{bar("w-3/5", colors.muted, 0.3)}
            </div>
            <div className="flex flex-col justify-between p-2.5" style={{ backgroundColor: colors.accent, color: accentInk, borderRadius: geometry.radius }}>
              <span className="font-spec text-[8px] uppercase opacity-85">{geometry.radius}</span>
              <span className="font-spec text-[10px] font-semibold">{colors.accent}</span>
            </div>
          </div>
        </div>
      </>
    );
  }

  return <div className="flex h-full w-full flex-col justify-between p-4 pt-12 pb-32" style={shell}>{body}</div>;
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
