"use client";

import React, { useEffect, useState } from "react";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { ResolvedRemix } from "@/lib/remix";
import { contrastRatio, hexToApproxOklch, wcagGrade } from "@/lib/contrast";
import { CheckIcon, CopyIcon } from "@/components/ui/Icons";

interface DesignDnaXrayProps {
  design: DesignRecord;
  resolved: ResolvedRemix;
  dict: Dictionary;
}

export function DesignDnaXray({ design, resolved, dict }: DesignDnaXrayProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const query = resolved.googleFontsQuery?.trim();
    if (!query) return;

    const href = `https://fonts.googleapis.com/css2?${query}&display=swap`;
    const linkId = "tf-dna-specimen-fonts";
    let link = document.getElementById(linkId) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    if (link.href !== href) {
      link.href = href;
    }

    return () => {
      document.getElementById(linkId)?.remove();
    };
  }, [resolved.googleFontsQuery]);

  const contrastPairs = [
    {
      id: "ink-bg",
      label: dict.detail.dnaPairInkBg,
      fgToken: "--tf-ink",
      bgToken: "--tf-bg",
      fg: resolved.colors.ink,
      bg: resolved.colors.bg,
    },
    {
      id: "ink-surface",
      label: dict.detail.dnaPairInkSurface,
      fgToken: "--tf-ink",
      bgToken: "--tf-surface",
      fg: resolved.colors.ink,
      bg: resolved.colors.surface,
    },
    {
      id: "muted-bg",
      label: dict.detail.dnaPairMutedBg,
      fgToken: "--tf-muted",
      bgToken: "--tf-bg",
      fg: resolved.colors.muted,
      bg: resolved.colors.bg,
    },
    {
      id: "muted-surface",
      label: dict.detail.dnaPairMutedSurface,
      fgToken: "--tf-muted",
      bgToken: "--tf-surface",
      fg: resolved.colors.muted,
      bg: resolved.colors.surface,
    },
    {
      id: "accent-bg",
      label: dict.detail.dnaPairAccentBg,
      fgToken: "--tf-accent",
      bgToken: "--tf-bg",
      fg: resolved.colors.accent,
      bg: resolved.colors.bg,
    },
    {
      id: "accent-ink",
      label: dict.detail.dnaPairAccentInk,
      fgToken: "--tf-accent-ink",
      bgToken: "--tf-accent",
      fg: resolved.colors.accentInk,
      bg: resolved.colors.accent,
    },
  ];

  const colorTokens = [
    { key: "--tf-bg", name: "bg", hex: resolved.colors.bg },
    { key: "--tf-surface", name: "surface", hex: resolved.colors.surface },
    { key: "--tf-ink", name: "ink", hex: resolved.colors.ink },
    { key: "--tf-muted", name: "muted", hex: resolved.colors.muted },
    { key: "--tf-accent", name: "accent", hex: resolved.colors.accent },
    { key: "--tf-accent-ink", name: "accentInk", hex: resolved.colors.accentInk },
    { key: "--tf-border", name: "border", hex: resolved.colors.border },
  ];

  const handleCopyHex = async (id: string, hex: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(hex);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = hex;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
      }
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1500);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Section 1: 6 Valid WCAG Foreground/Background Contrast Pairs */}
      <div className="glass-surface rounded-[18px] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-[var(--ink)]">
            {dict.detail.dnaPairsTitle}
          </h3>
          <span className="font-spec text-xs text-[var(--ink-muted)] tabular-nums">
            WCAG 2.1 AA (4.5:1) / AAA (7:1)
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {contrastPairs.map((pair) => {
            const ratio = contrastRatio(pair.fg, pair.bg);
            const grade = wcagGrade(ratio);

            return (
              <div
                key={pair.id}
                className="flex flex-col justify-between gap-3 rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--glass-tile-bg)] p-3.5"
              >
                <div className="flex items-start gap-3">
                  <div
                    aria-hidden="true"
                    className="flex h-11 w-14 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border-strong)] text-base font-bold tracking-tight"
                    style={{
                      backgroundColor: pair.bg,
                      color: pair.fg,
                      fontFamily: resolved.displayFont,
                    }}
                  >
                    Aa
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[var(--ink)]">
                      {pair.label}
                    </div>
                    <div className="font-spec mt-0.5 truncate text-[11px] text-[var(--ink-muted)]">
                      {pair.fgToken} / {pair.bgToken}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5">
                  <span className="font-spec text-xs text-[var(--ink-muted)] tabular-nums">
                    {pair.fg} / {pair.bg}
                  </span>
                  <span
                    className={`font-spec rounded-[6px] border px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                      grade === "LOW"
                        ? "border-[var(--warn)] bg-[var(--warn-soft)] text-[var(--warn)]"
                        : "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                    }`}
                  >
                    {ratio}:1{" "}
                    {grade === "AAA"
                      ? dict.detail.dnaPassAAA
                      : grade === "AA"
                        ? dict.detail.dnaPassAA
                        : dict.detail.dnaLowContrast}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: All 7 Color Tokens with HEX, OKLCH & 1-Click Copy */}
      <div className="glass-surface rounded-[18px] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-[var(--ink)]">
            {dict.detail.dnaSwatchesTitle}
          </h3>
          <span className="font-spec text-xs text-[var(--ink-muted)] tabular-nums">
            HEX + OKLCH ({colorTokens.length})
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {colorTokens.map((item) => {
            const oklch = hexToApproxOklch(item.hex);
            const isCopied = copiedId === item.key;

            return (
              <div
                key={item.key}
                className="flex flex-col justify-between gap-3 rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--glass-tile-bg)] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-9 w-9 shrink-0 rounded-[8px] border border-[var(--border-strong)]"
                      style={{ backgroundColor: item.hex }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[var(--ink)]">
                        {item.name}
                      </div>
                      <div className="font-spec truncate text-[11px] text-[var(--ink-muted)]">
                        {item.key}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleCopyHex(item.key, item.hex)}
                    aria-label={
                      isCopied
                        ? dict.catalog.copied
                        : `${item.key} (${item.hex})`
                    }
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border transition-colors md:h-9 md:w-9 ${
                      isCopied
                        ? "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                        : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {isCopied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                  </button>
                </div>

                <div className="space-y-1 border-t border-[var(--hairline)] pt-2.5">
                  <div className="font-spec text-xs font-medium text-[var(--ink)] tabular-nums">
                    {item.hex}
                  </div>
                  <div className="font-spec text-[11px] text-[var(--ink-muted)] tabular-nums">
                    {oklch}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 3: Live Typography Specimen & Geometry */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="glass-surface space-y-4 rounded-[18px] p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-[var(--ink)]">
              {dict.detail.dnaSpecimenHeading}
            </h3>
            <span className="font-spec text-xs text-[var(--ink-muted)]">
              {resolved.brandName}
            </span>
          </div>

          <div
            className="space-y-4 rounded-[14px] border border-[var(--border-strong)] p-5"
            style={{
              backgroundColor: resolved.colors.bg,
              color: resolved.colors.ink,
              borderRadius: resolved.radius,
            }}
          >
            <div className="space-y-1">
              <span
                className="block text-[10px] uppercase tracking-widest opacity-70"
                style={{ fontFamily: resolved.monoFont, color: resolved.colors.muted }}
              >
                H1 · {design.tokens.typography.scale.display}
              </span>
              <p
                className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl"
                style={{ fontFamily: resolved.displayFont }}
              >
                {resolved.brandName}
              </p>
            </div>

            <div className="space-y-1">
              <span
                className="block text-[10px] uppercase tracking-widest opacity-70"
                style={{ fontFamily: resolved.monoFont, color: resolved.colors.muted }}
              >
                H2 · {design.tokens.typography.scale.h2}
              </span>
              <p
                className="text-lg font-semibold leading-snug"
                style={{ fontFamily: resolved.displayFont }}
              >
                {design.meta.title}
              </p>
            </div>

            <div className="space-y-1">
              <span
                className="block text-[10px] uppercase tracking-widest opacity-70"
                style={{ fontFamily: resolved.monoFont, color: resolved.colors.muted }}
              >
                BODY · {design.tokens.typography.scale.body}
              </span>
              <p
                className="text-sm leading-relaxed"
                style={{ fontFamily: resolved.bodyFont, color: resolved.colors.ink }}
              >
                {dict.detail.dnaSpecimenSample}
              </p>
            </div>

            <div
              className="rounded-[8px] border px-3 py-2 text-xs tabular-nums"
              style={{
                fontFamily: resolved.monoFont,
                backgroundColor: resolved.colors.surface,
                borderColor: resolved.colors.border,
                color: resolved.colors.muted,
                borderRadius: resolved.radius,
              }}
            >
              --tf-radius: {resolved.radius}; --tf-accent: {resolved.colors.accent}; ({design.tokens.typography.scale.mono})
            </div>
          </div>

          <dl className="divide-y divide-[var(--hairline)] text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-2">
              <dt className="font-spec text-xs text-[var(--ink-muted)]">DISPLAY</dt>
              <dd className="font-spec text-right text-xs text-[var(--ink)]">
                {resolved.displayFont}
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-2">
              <dt className="font-spec text-xs text-[var(--ink-muted)]">BODY</dt>
              <dd className="font-spec text-right text-xs text-[var(--ink)]">
                {resolved.bodyFont}
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-2">
              <dt className="font-spec text-xs text-[var(--ink-muted)]">MONO</dt>
              <dd className="font-spec text-right text-xs text-[var(--ink)]">
                {resolved.monoFont}
              </dd>
            </div>
          </dl>
        </div>

        <div className="glass-surface rounded-[18px] p-5 sm:p-6">
          <h3 className="mb-4 text-base font-semibold text-[var(--ink)]">
            {dict.detail.dnaGeometryTitle}
          </h3>
          <dl className="divide-y divide-[var(--hairline)] text-sm">
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="font-spec text-xs text-[var(--ink-muted)]">--tf-radius</dt>
              <dd className="font-spec text-[var(--ink)] tabular-nums">
                {resolved.radius}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="font-spec text-xs text-[var(--ink-muted)]">max-width</dt>
              <dd className="font-spec text-[var(--ink)] tabular-nums">
                {design.tokens.geometry.containerMax}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="font-spec text-xs text-[var(--ink-muted)]">border / motion</dt>
              <dd className="font-spec text-right text-xs text-[var(--ink)] tabular-nums">
                {design.tokens.geometry.borderWidth} · {design.tokens.geometry.motionDuration}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="font-spec text-xs text-[var(--ink-muted)]">motion-ease</dt>
              <dd className="font-spec text-right text-xs text-[var(--ink)] tabular-nums">
                {design.tokens.geometry.motionEase}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
