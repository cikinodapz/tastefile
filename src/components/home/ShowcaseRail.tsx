"use client";

import React, { useRef } from "react";
import Link from "next/link";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { DesignCard, type HomeDesignSummary } from "@/components/catalog/DesignCard";

interface ShowcaseRailProps {
  heading: string;
  subheading?: string;
  designs: Array<DesignRecord | HomeDesignSummary>;
  locale: Locale;
  dict: Dictionary;
  viewAllHref?: string;
  viewAllLabel?: string;
}

function ChevronIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d={dir === "left" ? "M12.5 4.5L7 10L12.5 15.5" : "M7.5 4.5L13 10L7.5 15.5"}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShowcaseRail({
  heading,
  subheading,
  designs,
  locale,
  dict,
  viewAllHref,
  viewAllLabel,
}: ShowcaseRailProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByCards = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;

    const behavior: ScrollBehavior = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
      ? "auto"
      : "smooth";

    if (dir === -1 && el.scrollLeft <= 2) {
      el.scrollTo({ left: maxScroll, behavior });
      return;
    }
    if (dir === 1 && el.scrollLeft >= maxScroll - 2) {
      el.scrollTo({ left: 0, behavior });
      return;
    }

    const distance = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: dir * distance, behavior });
  };

  if (designs.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1320px] overflow-x-clip px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-[clamp(1.35rem,2.2vw,1.85rem)] font-bold leading-[1.15] tracking-tight text-[var(--ink)]">
            {heading}
          </h2>
          {subheading && (
            <p className="max-w-2xl text-sm text-[var(--ink-muted)]">
              {subheading}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {viewAllHref && viewAllLabel && (
            <Link
              href={viewAllHref}
              className="glass-tile inline-flex min-h-[44px] items-center rounded-full px-4 text-xs font-semibold text-[var(--ink)] sm:min-h-[38px]"
            >
              {viewAllLabel}
            </Link>
          )}

          <button
            type="button"
            onClick={() => scrollByCards(-1)}
            aria-label={dict.home.scrollPrev}
            className="glass-tile inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--ink)] sm:h-9 sm:w-9"
          >
            <ChevronIcon dir="left" />
          </button>

          <button
            type="button"
            onClick={() => scrollByCards(1)}
            aria-label={dict.home.scrollNext}
            className="glass-tile inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--ink)] sm:h-9 sm:w-9"
          >
            <ChevronIcon dir="right" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="no-scrollbar flex snap-x snap-proximity gap-4 overflow-x-auto pt-1 pb-3"
      >
        {designs.map((design) => (
          <div
            key={design.meta.slug}
            className="w-[248px] shrink-0 snap-start sm:w-[266px] lg:w-[274px]"
          >
            <DesignCard design={design} locale={locale} dict={dict} />
          </div>
        ))}
      </div>
    </section>
  );
}
