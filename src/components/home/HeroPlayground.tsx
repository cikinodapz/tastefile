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
    <section className="relative overflow-x-clip">
      {/* Subtle atmospheric ambient wash tied to the selected featured specimen's accent, fading seamlessly into --bg */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[640px] transition-[background] duration-500"
        style={{
          background: `radial-gradient(68% 58% at 76% 18%, rgba(${r}, ${g}, ${b}, 0.22) 0%, rgba(${r}, ${g}, ${b}, 0.06) 48%, transparent 78%), radial-gradient(48% 44% at 14% 26%, rgba(${r}, ${g}, ${b}, 0.11) 0%, transparent 70%)`,
          maskImage: "linear-gradient(180deg, black 0%, black 48%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, black 0%, black 48%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, var(--bg) 100%)",
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-4 pt-10 pb-14 sm:px-6 md:pt-32 md:pb-18 lg:px-8 lg:pt-36 lg:pb-20">
        <div className="grid gap-10 lg:grid-cols-[1.04fr_1.12fr] lg:items-end lg:gap-12">
          {/* Bottom-left editorial lead */}
          <div className="space-y-6">
            {/* Crisp metadata row separated by 4px dots (no decorative pill badge above H1) */}
            <div className="font-spec flex flex-wrap items-center gap-2.5 text-xs text-[var(--ink-muted)]">
              <span className="text-[var(--ink)]">{active.meta.title}</span>
              <span
                aria-hidden="true"
                className="inline-block h-1 w-1 rounded-full bg-[var(--border-strong)]"
              />
              <span>{categoryLabel}</span>
              <span
                aria-hidden="true"
                className="inline-block h-1 w-1 rounded-full bg-[var(--border-strong)]"
              />
              <span>{active.meta.vibe}</span>
              <span
                aria-hidden="true"
                className="inline-block h-1 w-1 rounded-full bg-[var(--border-strong)]"
              />
              <span className="uppercase">{active.meta.themeMode}</span>
              <span
                aria-hidden="true"
                className="inline-block h-1 w-1 rounded-full bg-[var(--border-strong)]"
              />
              <span>{ratio}:1 WCAG</span>
            </div>

            <h1 className="font-display text-[clamp(2.25rem,4.8vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--ink)]">
              {dict.home.heroTitleLead}{" "}
              <span className="font-editorial font-normal italic text-[var(--accent)]">
                {dict.home.heroTitleAccent}
              </span>
            </h1>

            <p className="max-w-[560px] text-[15px] leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {dict.home.heroSubtitle}
            </p>

            {/* Iconic high-contrast off-white rounded-full primary CTA + matte dark secondary controls */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={localeHref(locale, `/templates/${active.meta.slug}`)}
                className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-[var(--primary-pill-bg)] px-7 text-sm font-semibold text-[var(--primary-pill-ink)] transition-colors hover:bg-[var(--primary-pill-bg-hover)]"
              >
                {dict.home.heroPrimaryCta}
              </Link>

              <button
                type="button"
                onClick={handleCopyDesignMd}
                className={`inline-flex min-h-[50px] items-center justify-center gap-2 rounded-[10px] border px-5 text-sm font-medium transition-colors ${
                  isCopied
                    ? "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                    : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--ink)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)]"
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
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]"
              >
                <DownloadIcon size={15} />
                <span>{dict.catalog.downloadMd}</span>
              </button>
            </div>

            {/* Interactive Featured Specimen Switcher */}
            <div className="space-y-2.5 pt-3">
              <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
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
                      className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-[10px] border px-3.5 text-xs font-medium transition-colors ${
                        selected
                          ? "border-[var(--ink)] bg-[var(--surface-2)] text-[var(--ink)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-[3px] border border-white/15"
                        style={{ backgroundColor: item.tokens.colors.accent }}
                      />
                      <span>{item.meta.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Live Framed Specimen Preview + Synchronized DESIGN.md Excerpt */}
          <div className="overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-elevated)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5">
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

            {/* Live miniature specimen rendered with exact tokens */}
            <div
              className="flex flex-col justify-between gap-5 border-b border-[var(--border)] p-5 transition-colors duration-300 sm:p-6"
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
                    <div
                      className="font-spec text-[10px]"
                      style={{ color: colors.muted }}
                    >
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
                    <div
                      className="font-spec text-[10px]"
                      style={{ color: colors.muted }}
                    >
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
                    <div
                      className="font-spec text-[10px]"
                      style={{ color: colors.muted }}
                    >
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
                  className="inline-flex min-h-[34px] items-center px-3 text-xs font-semibold"
                  style={{
                    backgroundColor: colors.accent,
                    color: accentInk,
                    borderRadius: geometry.radius,
                  }}
                >
                  {categoryLabel}
                </span>
                <span
                  className="font-spec text-[11px]"
                  style={{ color: colors.muted }}
                >
                  E{active.meta.dials.energy} / R{active.meta.dials.rhythm} / M
                  {active.meta.dials.motion}
                </span>
              </div>
            </div>

            {/* Synchronized DESIGN.md token excerpt */}
            <div className="bg-[var(--surface)] p-4 sm:p-5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="font-spec text-xs font-medium text-[var(--ink)]">
                  DESIGN.md
                </span>
                <span className="font-spec rounded-[4px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 text-[10px] uppercase text-[var(--ink-muted)]">
                  {active.meta.themeMode} · {ratio}:1
                </span>
              </div>

              <pre className="font-spec overflow-x-auto rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-[11.5px] leading-relaxed text-[var(--ink-muted)]">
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
      </div>
    </section>
  );
}
