"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { contrastRatio, hexToRgb, pickReadableInk } from "@/lib/contrast";
import { CheckIcon, CopyIcon, DownloadIcon } from "@/components/ui/Icons";

interface HeroPlaygroundProps {
  designs: DesignRecord[];
  locale: Locale;
  dict: Dictionary;
}

export function HeroPlayground({ designs, locale, dict }: HeroPlaygroundProps) {
  const featured = designs.filter((d) => d.meta.featured);
  const specimens = featured.length >= 3 ? featured.slice(0, 4) : designs.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const active = specimens[activeIndex] ?? designs[0];
  if (!active) return null;

  const { colors, typography, geometry } = active.tokens;
  const ratio = contrastRatio(colors.ink, colors.bg);
  const accentInk = pickReadableInk(colors.accent);
  const [r, g, b] = hexToRgb(colors.accent);
  const categoryLabel =
    dict.catalog.categories[active.meta.category] ?? active.meta.category;

  const isCopied = copiedSlug === active.meta.slug;

  const handleCopyDesignMd = async () => {
    try {
      await navigator.clipboard.writeText(active.designMd);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = active.designMd;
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

  const handleDownloadDesignMd = () => {
    const blob = new Blob([active.designMd], {
      type: "text/markdown;charset=utf-8",
    });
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
    <section className="relative mx-auto max-w-[1320px] px-4 pt-6 pb-8 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8">
      {/* Subtle specimen-tinted radial aura layered over the misty slate-teal canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-8 -top-12 bottom-0 -z-10 transition-[background] duration-500"
        style={{
          background: `radial-gradient(52% 52% at 78% 36%, rgba(${r}, ${g}, ${b}, 0.16) 0%, transparent 72%)`,
        }}
      />

      <div className="grid gap-8 lg:grid-cols-[1.06fr_1.08fr] lg:items-center lg:gap-10">
        {/* Left: Compact editorial showcase lead */}
        <div className="space-y-5">
          <div className="font-spec flex flex-wrap items-center gap-2.5 text-xs text-[var(--ink-muted)]">
            <span className="font-medium text-[var(--ink)]">{active.meta.title}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[var(--border-strong)]" />
            <span>{categoryLabel}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[var(--border-strong)]" />
            <span>{active.meta.vibe}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[var(--border-strong)]" />
            <span className="uppercase">{active.meta.themeMode}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[var(--border-strong)]" />
            <span>{ratio}:1 WCAG</span>
          </div>

          <h1 className="font-display text-[clamp(2.1rem,4.4vw,3.65rem)] font-bold leading-[1.03] tracking-[-0.03em] text-[var(--ink)]">
            {dict.home.heroTitleLead}{" "}
            <span className="font-editorial font-normal italic text-[var(--accent)]">
              {dict.home.heroTitleAccent}
            </span>
          </h1>

          <p className="max-w-[540px] text-[15px] leading-relaxed text-[var(--ink-muted)] sm:text-base">
            {dict.home.heroSubtitle}
          </p>

          {/* Iconic crisp white pill primary CTA + frosted glass secondary controls */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href={localeHref(locale, `/templates/${active.meta.slug}`)}
              className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--primary-pill-bg)] px-7 text-sm font-semibold text-[var(--primary-pill-ink)] transition-colors hover:bg-[var(--primary-pill-bg-hover)]"
            >
              {dict.home.heroPrimaryCta}
            </Link>

            <button
              type="button"
              onClick={handleCopyDesignMd}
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
              onClick={handleDownloadDesignMd}
              aria-label={`${dict.catalog.downloadMd}: ${active.meta.title}`}
              className="glass-tile inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-4 text-sm font-medium text-[var(--ink)]"
            >
              <DownloadIcon size={15} />
              <span>{dict.catalog.downloadMd}</span>
            </button>
          </div>

          {/* Frosted glass featured specimen switcher */}
          <div className="space-y-2 pt-2">
            <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-subtle)]">
              {dict.home.heroFeaturedLabel}
            </div>
            <div
              className="flex flex-wrap gap-2"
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
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-3.5 text-xs font-medium transition-colors ${
                      selected
                        ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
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

        {/* Right: Frosted glass framed specimen preview + synchronized DESIGN.md pane */}
        <div className="glass-surface overflow-hidden rounded-[20px]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-4 py-2.5">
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

          {/* Live specimen miniature rendered with exact tokens */}
          <div
            className="flex flex-col justify-between gap-5 border-b border-[var(--hairline)] p-5 transition-colors duration-300 sm:p-6"
            style={{
              backgroundColor: colors.bg,
              color: colors.ink,
            }}
          >
            <div
              className="flex items-center justify-between gap-3 border-b pb-3"
              style={{ borderColor: colors.border }}
            >
              <span className="font-display text-sm font-bold tracking-tight">
                {active.meta.title}
              </span>
              <span
                className="font-spec px-2 py-0.5 text-[10px] uppercase"
                style={{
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
                  fontFamily:
                    active.meta.slug === "atelier-mono" ||
                    active.meta.slug === "meridian-wealth"
                      ? "var(--font-serif), Georgia, serif"
                      : "var(--font-display), var(--font-sans), sans-serif",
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
                  <div className="font-spec text-[10px]" style={{ color: colors.muted }}>
                    BG
                  </div>
                  <div className="font-spec mt-0.5 truncate text-xs font-medium">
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
                  <div className="font-spec text-[10px]" style={{ color: colors.muted }}>
                    ACCENT
                  </div>
                  <div
                    className="font-spec mt-0.5 truncate text-xs font-medium"
                    style={{ color: colors.accent }}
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
                  <div className="font-spec text-[10px]" style={{ color: colors.muted }}>
                    CONTRAST
                  </div>
                  <div className="font-spec mt-0.5 text-xs font-medium">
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
              <span className="font-spec text-[11px]" style={{ color: colors.muted }}>
                E{active.meta.dials.energy} / R{active.meta.dials.rhythm} / M
                {active.meta.dials.motion}
              </span>
            </div>
          </div>

          {/* Synchronized frosted DESIGN.md token pane */}
          <div className="p-4 sm:p-5">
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

            <p className="mt-3 text-xs leading-relaxed text-[var(--ink-muted)]">
              {dict.home.heroPlaygroundHint}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
