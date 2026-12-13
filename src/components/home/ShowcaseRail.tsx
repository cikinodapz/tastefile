"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { DesignCard } from "@/components/catalog/DesignCard";

interface ShowcaseRailProps {
  heading: string;
  subheading?: string;
  designs: DesignRecord[];
  locale: Locale;
  dict: Dictionary;
  viewAllHref?: string;
  viewAllLabel?: string;
  direction?: "left" | "right";
  speed?: number;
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
  direction = "left",
  speed = 36,
}: ShowcaseRailProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(0);
  const pausedRef = useRef(false);
  const manualPauseUntilRef = useRef(0);
  const initializedRef = useRef(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    pausedRef.current = isPaused;
    if (!isPaused && trackRef.current) {
      posRef.current = trackRef.current.scrollLeft;
    }
  }, [isPaused]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || designs.length === 0) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > 0) {
        if (!initializedRef.current) {
          initializedRef.current = true;
          posRef.current = direction === "right" ? halfWidth : 0;
          el.scrollLeft = posRef.current;
        }

        if (!pausedRef.current && now >= manualPauseUntilRef.current) {
          const delta = speed * dt * (direction === "left" ? 1 : -1);
          posRef.current += delta;

          if (posRef.current >= halfWidth) {
            posRef.current -= halfWidth;
          } else if (posRef.current < 0) {
            posRef.current += halfWidth;
          }

          el.scrollLeft = posRef.current;
        } else {
          posRef.current = el.scrollLeft;
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [designs.length, direction, speed]);

  const scrollByCards = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    manualPauseUntilRef.current = performance.now() + 900;
    const halfWidth = el.scrollWidth / 2;
    if (halfWidth > 0) {
      if (dir === -1 && el.scrollLeft < 240) {
        el.scrollLeft += halfWidth;
      } else if (dir === 1 && el.scrollLeft > halfWidth - 40) {
        el.scrollLeft -= halfWidth;
      }
    }
    const distance = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: dir * distance, behavior: "smooth" });
  };

  if (designs.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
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
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsPaused(false);
          }
        }}
        onWheel={() => {
          manualPauseUntilRef.current = performance.now() + 900;
        }}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => {
          manualPauseUntilRef.current = performance.now() + 900;
          setIsPaused(false);
        }}
        className="no-scrollbar flex overflow-x-auto pt-1 pb-3"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)",
        }}
      >
        <div className="flex w-max">
          <div className="flex shrink-0 gap-4 pr-4">
            {designs.map((design) => (
              <div
                key={`primary-${design.meta.slug}`}
                className="w-[248px] shrink-0 sm:w-[266px] lg:w-[274px]"
              >
                <DesignCard design={design} locale={locale} dict={dict} />
              </div>
            ))}
          </div>

          <div className="flex shrink-0 gap-4 pr-4" aria-hidden="true">
            {designs.map((design) => (
              <div
                key={`loop-${design.meta.slug}`}
                className="w-[248px] shrink-0 sm:w-[266px] lg:w-[274px]"
              >
                <DesignCard design={design} locale={locale} dict={dict} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
