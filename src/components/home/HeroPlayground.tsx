"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { contrastRatio } from "@/lib/contrast";

interface HeroPlaygroundProps {
  designs: DesignRecord[];
  locale: Locale;
  dict: Dictionary;
}

export function HeroPlayground({ designs, locale, dict }: HeroPlaygroundProps) {
  const specimens = designs.slice(0, 3);
  const [activeIndex, setActiveIndex] = useState(0);
  const active = specimens[activeIndex] ?? designs[0];

  if (!active) return null;

  const { colors, typography, geometry } = active.tokens;
  const ratio = contrastRatio(colors.ink, colors.bg);

  return (
    <div className="border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5">
        <span className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
          {dict.home.heroPlaygroundLabel}
        </span>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={dict.home.heroPlaygroundLabel}>
          {specimens.map((item, idx) => (
            <button
              key={item.meta.slug}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              onClick={() => setActiveIndex(idx)}
              className={`font-spec min-h-[34px] border px-2.5 text-xs transition-colors ${
                idx === activeIndex
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
              }`}
            >
              {item.meta.title}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-[1.15fr_0.85fr]">
        {/* Live miniature specimen rendered using the design's exact tokens */}
        <div
          className="flex flex-col justify-between gap-6 border-b border-[var(--border)] p-6 transition-colors duration-200 md:border-b-0 md:border-r"
          style={{
            backgroundColor: colors.bg,
            color: colors.ink,
          }}
        >
          <div className="flex items-center justify-between gap-3 border-b pb-3" style={{ borderColor: colors.border }}>
            <span className="text-sm font-semibold tracking-tight">{active.meta.title}</span>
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

          <div className="space-y-3">
            <div
              className="text-2xl leading-tight sm:text-3xl"
              style={{
                fontFamily: active.meta.slug === "atelier-mono" ? "var(--font-serif), Georgia, serif" : "var(--font-sans), sans-serif",
              }}
            >
              {active.meta.tagline[locale]}
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2">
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
                <div className="font-spec text-xs font-medium">{colors.bg}</div>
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
                <div className="font-spec text-xs font-medium" style={{ color: colors.accent }}>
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
                <div className="font-spec text-xs font-medium">{ratio}:1</div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span
              className="inline-flex min-h-[36px] items-center px-3.5 text-xs font-semibold"
              style={{
                backgroundColor: colors.accent,
                color: "#ffffff",
                borderRadius: geometry.radius,
              }}
            >
              {active.meta.category}
            </span>
            <Link
              href={localeHref(locale, `/templates/${active.meta.slug}`)}
              className="font-spec text-xs underline underline-offset-4"
              style={{ color: colors.ink }}
            >
              {dict.home.heroInspectLink}
            </Link>
          </div>
        </div>

        {/* Synchronized DESIGN.md token excerpt */}
        <div className="flex flex-col justify-between bg-[var(--surface)] p-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
              <span className="font-spec text-xs font-medium text-[var(--ink)]">
                DESIGN.md
              </span>
              <span className="font-spec text-[11px] text-[var(--ink-muted)]">
                {active.meta.tier.toUpperCase()}
              </span>
            </div>
            <pre className="font-spec overflow-x-auto text-[11.5px] leading-relaxed text-[var(--ink-muted)]">
{`# ${active.meta.title}
--tf-bg: ${colors.bg}
--tf-surface: ${colors.surface}
--tf-ink: ${colors.ink}
--tf-accent: ${colors.accent}
--tf-border: ${colors.border}
--tf-radius: ${geometry.radius}
display: ${typography.displayFont.split(",")[0]}
dials: E${active.meta.dials.energy} / R${active.meta.dials.rhythm} / M${active.meta.dials.motion}`}
            </pre>
          </div>
          <p className="mt-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--ink-muted)]">
            {dict.home.heroPlaygroundHint}
          </p>
        </div>
      </div>
    </div>
  );
}
