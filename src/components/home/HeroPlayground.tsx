"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  fetchCompiledDesignMd,
  type HomeDesignSummary,
} from "@/components/catalog/DesignCard";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { contrastRatio, hexToRgb, pickReadableInk } from "@/lib/contrast";
import { CheckIcon, CopyIcon, DownloadIcon } from "@/components/ui/Icons";

interface HeroPlaygroundProps {
  designs: HomeDesignSummary[];
  locale: Locale;
  dict: Dictionary;
}

export function HeroPlayground({ designs, locale, dict }: HeroPlaygroundProps) {
  const featured = designs.filter((d) => d.meta.featured);
  const specimens = featured.length >= 3 ? featured.slice(0, 4) : designs.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const active = specimens[activeIndex] ?? designs[0];

  useEffect(() => {
    const query = active?.tokens.typography.googleFontsQuery;
    const slug = active?.meta.slug;
    if (!query || !slug) return;
    const linkId = `tf-hero-font-${slug}`;
    if (document.getElementById(linkId)) return;
    const link = document.createElement("link");
    link.id = linkId;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${query}&display=swap`;
    document.head.appendChild(link);
  }, [active]);

  if (!active) return null;

  const { colors, typography, geometry } = active.tokens;
  const normalizedDisplayFont = typography.displayFont
    .toLowerCase()
    .replace(/\bsans-serif\b/g, "");
  const isSerifDisplay =
    /\bserif\b|garamond|playfair|newsreader|fraunces|lora|merriweather|instrument\s+serif|source\s+serif|georgia/.test(
      normalizedDisplayFont
    );
  const ratio = contrastRatio(colors.ink, colors.bg);
  const accentInk = pickReadableInk(colors.accent);
  const [r, g, b] = hexToRgb(colors.accent);
  const categoryLabel =
    dict.catalog.categories[active.meta.category] ?? active.meta.category;

  const isCopied = copiedSlug === active.meta.slug;

  const resolveActiveDesignMd = async () => {
    if (active.compiledDesignMd) return active.compiledDesignMd;
    return fetchCompiledDesignMd(active.meta.slug);
  };

  const prefetchActive = () => {
    if (!active.compiledDesignMd) {
      void fetchCompiledDesignMd(active.meta.slug).catch(() => {});
    }
  };

  const handleCopyDesignMd = async () => {
    const { content } = await resolveActiveDesignMd();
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
    setCopiedSlug(active.meta.slug);
    setTimeout(() => {
      setCopiedSlug((prev) => (prev === active.meta.slug ? null : prev));
    }, 1800);
  };

  const handleDownloadDesignMd = async () => {
    const { content, mimeType } = await resolveActiveDesignMd();
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${active.meta.slug}-DESIGN.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="relative mx-auto max-w-[1320px] overflow-x-clip px-4 pt-6 pb-8 sm:px-6 sm:pt-10 sm:pb-12 lg:px-8">
      {/* Subtle specimen-tinted radial aura centered behind the hero */}
      <div
        aria-hidden="true"
        className="animate-tf-aura pointer-events-none absolute -inset-x-8 -top-12 bottom-0 -z-10 transition-[background] duration-700"
        style={{
          background: `radial-gradient(56% 52% at 50% 30%, rgba(${r}, ${g}, ${b}, 0.18) 0%, transparent 72%)`,
        }}
      />

      {/* Centered editorial hero lead */}
      <div className="mx-auto max-w-[780px] space-y-5 text-center">
        <h1 className="font-display text-[clamp(2.2rem,4.6vw,3.85rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--ink)]">
          {dict.home.heroTitleLead}{" "}
          <span className="font-editorial font-normal italic text-[var(--accent)]">
            {dict.home.heroTitleAccent}
          </span>
        </h1>

        <p className="mx-auto max-w-[580px] text-[15px] leading-relaxed text-[var(--ink-muted)] sm:text-base">
          {dict.home.heroSubtitle}
        </p>

        {/* Iconic crisp white pill primary CTA + frosted glass secondary controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Link
            href={localeHref(locale, `/templates/${active.meta.slug}`)}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--primary-pill-bg)] px-7 text-sm font-semibold text-[var(--primary-pill-ink)] transition-all duration-200 hover:-translate-y-[1px] hover:bg-[var(--primary-pill-bg-hover)] active:scale-[0.97]"
          >
            {dict.home.heroPrimaryCta}
          </Link>

          <button
            type="button"
            onMouseEnter={prefetchActive}
            onFocus={prefetchActive}
            onClick={() => void handleCopyDesignMd()}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors ${
              isCopied
                ? "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                : "glass-tile text-[var(--ink)]"
            }`}
          >
            {isCopied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
            <span>
              {isCopied ? dict.catalog.copied : dict.home.heroSecondaryCta}
            </span>
          </button>

          <button
            type="button"
            onMouseEnter={prefetchActive}
            onFocus={prefetchActive}
            onClick={() => void handleDownloadDesignMd()}
            aria-label={`${dict.catalog.downloadMd}: ${active.meta.title}`}
            className="glass-tile inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-4 text-sm font-medium text-[var(--ink)]"
          >
            <DownloadIcon size={15} />
            <span>{dict.catalog.downloadMd}</span>
          </button>
        </div>

        {/* Frosted glass featured specimen switcher */}
        <div className="space-y-2.5 pt-2">
          <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-subtle)]">
            {dict.home.heroFeaturedLabel}
          </div>
          <div
            className="flex flex-wrap items-center justify-center gap-2"
            role="tablist"
            aria-label={dict.home.heroPlaygroundLabel}
          >
            {specimens.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.meta.slug}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-3.5 text-xs font-medium transition-all duration-200 active:scale-[0.97] ${
                    selected
                      ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)] shadow-sm"
                      : "glass-tile text-[var(--ink)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/30"
                    style={{ backgroundColor: item.tokens.colors.accent }}
                  />
                  <span>{item.meta.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Centered frosted glass framed specimen preview + synchronized DESIGN.md pane */}
      <div className="glass-surface mx-auto mt-10 max-w-[980px] overflow-hidden rounded-[20px] transition-shadow duration-300">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-4 py-2.5 sm:px-5">
          <span className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            {dict.home.heroPlaygroundLabel} · {active.meta.slug}
          </span>
          <Link
            href={localeHref(locale, `/templates/${active.meta.slug}`)}
            className="font-spec text-xs font-medium text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
          >
            {dict.home.heroInspectLink}
          </Link>
        </div>

        <div key={active.meta.slug} className="animate-tf-specimen grid md:grid-cols-[1.08fr_0.92fr]">
          {/* Live specimen miniature rendered with exact tokens */}
          <div
            className="flex min-w-0 flex-col justify-between gap-5 border-b border-[var(--hairline)] p-5 transition-colors duration-300 sm:p-6 md:border-r md:border-b-0"
            style={{
              backgroundColor: colors.bg,
              color: colors.ink,
              fontFamily: typography.bodyFont,
            }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
              style={{ borderColor: colors.border }}
            >
              <span
                className="text-sm font-bold tracking-tight"
                style={{
                  fontFamily: `${typography.displayFont}, ${
                    isSerifDisplay
                      ? "var(--font-serif), Georgia, serif"
                      : "var(--font-display), var(--font-sans), sans-serif"
                  }`,
                }}
              >
                {active.meta.title}
              </span>
              <span
                className="px-2 py-0.5 text-[10px] uppercase"
                style={{
                  fontFamily: typography.monoFont,
                  border: `1px solid ${colors.border}`,
                  color: colors.muted,
                  borderRadius: geometry.radius,
                }}
              >
                {active.meta.vibe}
              </span>
            </div>

            <div className="space-y-4">
              <div
                className="text-xl leading-snug sm:text-2xl"
                style={{
                  fontFamily: `${typography.displayFont}, ${
                    isSerifDisplay
                      ? "var(--font-serif), Georgia, serif"
                      : "var(--font-display), var(--font-sans), sans-serif"
                  }`,
                }}
              >
                {active.meta.tagline[locale]}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div
                  className="p-2.5"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: geometry.radius,
                  }}
                >
                  <div
                    className="text-[10px]"
                    style={{ color: colors.muted, fontFamily: typography.monoFont }}
                  >
                    BG
                  </div>
                  <div
                    className="mt-0.5 truncate text-xs font-medium"
                    style={{ fontFamily: typography.monoFont }}
                  >
                    {colors.bg}
                  </div>
                </div>

                <div
                  className="p-2.5"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: geometry.radius,
                  }}
                >
                  <div
                    className="text-[10px]"
                    style={{ color: colors.muted, fontFamily: typography.monoFont }}
                  >
                    ACCENT
                  </div>
                  <div
                    className="mt-0.5 truncate text-xs font-medium"
                    style={{ color: colors.accent, fontFamily: typography.monoFont }}
                  >
                    {colors.accent}
                  </div>
                </div>

                <div
                  className="p-2.5"
                  style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: geometry.radius,
                  }}
                >
                  <div
                    className="text-[10px]"
                    style={{ color: colors.muted, fontFamily: typography.monoFont }}
                  >
                    CONTRAST
                  </div>
                  <div
                    className="mt-0.5 text-xs font-medium"
                    style={{ fontFamily: typography.monoFont }}
                  >
                    {ratio}:1
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span
                className="inline-flex min-h-[32px] items-center px-3 text-xs font-semibold"
                style={{
                  backgroundColor: colors.accent,
                  color: accentInk,
                  borderRadius: geometry.radius,
                }}
              >
                {categoryLabel}
              </span>
              <span
                className="text-[11px]"
                style={{ color: colors.muted, fontFamily: typography.monoFont }}
              >
                E{active.meta.dials.energy} / R{active.meta.dials.rhythm} / M
                {active.meta.dials.motion}
              </span>
            </div>
          </div>

          {/* Synchronized frosted DESIGN.md token pane */}
          <div className="flex min-w-0 flex-col justify-between gap-3 p-5 sm:p-6">
            <div>
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="font-spec text-xs font-medium text-[var(--ink)]">
                  DESIGN.md
                </span>
                <span className="font-spec rounded-full border border-[var(--hairline-strong)] bg-[var(--glass-tile-bg)] px-2.5 py-0.5 text-[10px] uppercase text-[var(--ink-muted)]">
                  {active.meta.themeMode} · {ratio}:1
                </span>
              </div>

              <pre className="font-spec overflow-x-auto rounded-[12px] border border-[var(--hairline)] bg-[var(--glass-tile-bg)] p-3 text-[11.5px] leading-relaxed text-[var(--ink-muted)]">
{`# ${active.meta.title}
--tf-bg: ${colors.bg}   --tf-surface: ${colors.surface}
--tf-ink: ${colors.ink}  --tf-accent: ${colors.accent}
--tf-radius: ${geometry.radius}  --tf-font: ${typography.displayFont.split(",")[0]}`}
              </pre>
            </div>

            <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
              {dict.home.heroPlaygroundHint}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
