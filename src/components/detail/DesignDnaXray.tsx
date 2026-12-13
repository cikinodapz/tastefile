"use client";

import React, { useState } from "react";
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
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const colorEntries = [
    { key: "--tf-bg", label: "Background", hex: resolved.colors.bg },
    { key: "--tf-surface", label: "Surface", hex: resolved.colors.surface },
    { key: "--tf-ink", label: "Primary Ink", hex: resolved.colors.ink },
    { key: "--tf-muted", label: "Muted Ink", hex: resolved.colors.muted },
    { key: "--tf-accent", label: "Accent", hex: resolved.colors.accent },
    { key: "--tf-border", label: "Border", hex: resolved.colors.border },
  ];

  const handleCopyHex = (hex: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  return (
    <div className="space-y-8">
      {/* Color Palette & Live WCAG Audit */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-[var(--ink)]">
            {dict.detail.dnaPaletteTitle}
          </h3>
          <span className="font-spec text-xs text-[var(--ink-muted)]">
            {dict.detail.dnaContrastAgainstBg} ({resolved.colors.bg})
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {colorEntries.map((item) => {
            const ratio = contrastRatio(item.hex, resolved.colors.bg);
            const grade = wcagGrade(ratio);
            const oklch = hexToApproxOklch(item.hex);
            const isBg = item.key === "--tf-bg";

            return (
              <div
                key={item.key}
                className="flex flex-col justify-between gap-3 border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-10 w-10 shrink-0 border border-[var(--border-strong)]"
                      style={{ backgroundColor: item.hex }}
                    />
                    <div>
                      <div className="text-sm font-semibold text-[var(--ink)]">
                        {item.label}
                      </div>
                      <div className="font-spec text-xs text-[var(--ink-muted)]">
                        {item.key}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyHex(item.hex)}
                    aria-label={`Copy ${item.hex}`}
                    className="inline-flex h-8 w-8 items-center justify-center border border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                  >
                    {copiedHex === item.hex ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                  </button>
                </div>

                <div className="space-y-1 border-t border-[var(--border)] pt-2.5">
                  <div className="font-spec flex items-center justify-between text-xs text-[var(--ink)]">
                    <span>{item.hex}</span>
                    {!isBg && (
                      <span
                        className={`border px-1.5 py-0.5 text-[10px] ${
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
                    )}
                  </div>
                  <div className="font-spec text-[11px] text-[var(--ink-muted)]">
                    {oklch}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Typography & Geometry */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="mb-4 text-base font-semibold text-[var(--ink)]">
            {dict.detail.dnaTypeTitle}
          </h3>
          <div className="space-y-4">
            <div className="border-b border-[var(--border)] pb-3">
              <div className="font-spec mb-1 text-[11px] text-[var(--ink-muted)]">
                DISPLAY / {resolved.displayFont} ({design.tokens.typography.scale.display})
              </div>
              <div className="text-2xl leading-tight text-[var(--ink)]">
                {resolved.brandName}: Crisp editorial hierarchy.
              </div>
            </div>
            <div className="border-b border-[var(--border)] pb-3">
              <div className="font-spec mb-1 text-[11px] text-[var(--ink-muted)]">
                BODY / {resolved.bodyFont} ({design.tokens.typography.scale.body})
              </div>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                Readable body copy tuned for contrast-verified surfaces and structured rhythm across desktop and mobile.
              </p>
            </div>
            <div>
              <div className="font-spec mb-1 text-[11px] text-[var(--ink-muted)]">
                MONO / {resolved.monoFont} ({design.tokens.typography.scale.mono})
              </div>
              <div className="font-spec text-xs text-[var(--ink)]">
                --tf-accent: {resolved.colors.accent}; --tf-radius: {resolved.radius};
              </div>
            </div>
          </div>
        </div>

        <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="mb-4 text-base font-semibold text-[var(--ink)]">
            {dict.detail.dnaGeometryTitle}
          </h3>
          <dl className="divide-y divide-[var(--border)] text-sm">
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--ink-muted)]">Corner Radius</dt>
              <dd className="font-spec text-[var(--ink)]">{resolved.radius}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--ink-muted)]">Container Max</dt>
              <dd className="font-spec text-[var(--ink)]">
                {design.tokens.geometry.containerMax}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--ink-muted)]">Border Stroke</dt>
              <dd className="font-spec text-[var(--ink)]">
                {design.tokens.geometry.borderWidth}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--ink-muted)]">Motion Curve</dt>
              <dd className="font-spec text-right text-xs text-[var(--ink)]">
                {design.tokens.geometry.motionDuration} ·{" "}
                {design.tokens.geometry.motionEase}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--ink-muted)]">Liveliness Dials</dt>
              <dd className="font-spec text-[var(--ink)]">
                ENERGY {design.meta.dials.energy}/3 · RHYTHM {design.meta.dials.rhythm}/3 ·
                MOTION {design.meta.dials.motion}/3
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
