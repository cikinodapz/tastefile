"use client";

import React, { useMemo, useState } from "react";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { useTastefileUi } from "@/components/layout/ThemeProvider";
import { DesignCard } from "./DesignCard";
import { BookmarkIcon, CloseIcon, SearchIcon } from "@/components/ui/Icons";

interface CatalogExplorerProps {
  designs: DesignRecord[];
  locale: Locale;
  dict: Dictionary;
  initialCategory?: string;
  initialMode?: string;
  initialSaved?: boolean;
}

type PolarityFilter = "all" | "dark" | "light";

export function CatalogExplorer({
  designs,
  locale,
  dict,
  initialCategory = "all",
  initialMode = "all",
  initialSaved = false,
}: CatalogExplorerProps) {
  const { bookmarks } = useTastefileUi();

  const categories = useMemo(() => {
    return Array.from(new Set(designs.map((d) => d.meta.category)));
  }, [designs]);

  const resolvedInitialCategory =
    initialCategory &&
    categories.includes(initialCategory as DesignRecord["meta"]["category"])
      ? initialCategory
      : "all";

  const resolvedInitialMode: PolarityFilter =
    initialMode === "dark" || initialMode === "light" ? initialMode : "all";

  const [mode, setMode] = useState<PolarityFilter>(resolvedInitialMode);
  const [category, setCategory] = useState<string>(resolvedInitialCategory);
  const [savedOnly, setSavedOnly] = useState<boolean>(initialSaved);
  const [query, setQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"newest" | "name">("newest");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = designs.filter((d) => {
      if (savedOnly && !bookmarks.includes(d.meta.slug)) return false;
      if (mode !== "all" && d.meta.themeMode !== mode) return false;
      if (category !== "all" && d.meta.category !== category) return false;
      if (q) {
        const match =
          d.meta.title.toLowerCase().includes(q) ||
          d.meta.vibe.toLowerCase().includes(q) ||
          d.meta.niche[locale].toLowerCase().includes(q) ||
          d.meta.tagline[locale].toLowerCase().includes(q) ||
          d.meta.tags.some((t) => t.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });

    if (sortBy === "name") {
      return [...list].sort((a, b) => a.meta.title.localeCompare(b.meta.title));
    }
    return [...list].sort((a, b) =>
      b.meta.publishedAt.localeCompare(a.meta.publishedAt)
    );
  }, [designs, bookmarks, savedOnly, mode, category, query, sortBy, locale]);

  const hasActiveFilter =
    savedOnly || mode !== "all" || category !== "all" || query.trim() !== "";

  const resetAll = () => {
    setSavedOnly(false);
    setMode("all");
    setCategory("all");
    setQuery("");
    setSortBy("newest");
  };

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = [];
    if (savedOnly) parts.push(dict.nav.savedLists);
    if (query.trim()) parts.push(`"${query.trim()}"`);
    if (mode !== "all") {
      parts.push(mode === "dark" ? dict.catalog.darkMode : dict.catalog.lightMode);
    }
    if (category !== "all") {
      parts.push(dict.catalog.categories[category] ?? category);
    }
    return parts.join(" · ");
  }, [savedOnly, query, mode, category, dict.catalog, dict.nav.savedLists]);

  return (
    <div className="space-y-6">
      {/* Compact Frosted Glass Filter Toolbar */}
      <section
        aria-label="Template filters"
        className="glass-surface space-y-3.5 rounded-[20px] p-3.5 sm:p-4"
      >
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          {/* Search Input (static surface, no tile lift) */}
          <div className="relative flex flex-1 items-center">
            <SearchIcon
              size={15}
              className="pointer-events-none absolute left-3.5 z-10 text-[var(--ink-muted)]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.catalog.searchPlaceholder}
              aria-label={dict.catalog.searchPlaceholder}
              className="h-10 w-full rounded-full border border-[var(--hairline-strong)] bg-[var(--glass-tile-bg)] pl-10 pr-10 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--border-strong)] focus:outline-none"
            />
            {query.trim() !== "" && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={dict.catalog.clearFilters}
                className="absolute right-1 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Theme Polarity Segmented Pill */}
            <div
              className="inline-flex h-10 flex-1 items-center gap-0.5 rounded-full border border-[var(--hairline)] bg-[var(--glass-tile-bg)] p-1 sm:flex-none"
              role="group"
              aria-label={dict.catalog.allModes}
            >
              {(["all", "dark", "light"] as const).map((polarity) => {
                const active = mode === polarity;
                const label =
                  polarity === "all"
                    ? dict.catalog.allModes
                    : polarity === "dark"
                      ? dict.catalog.darkMode
                      : dict.catalog.lightMode;
                return (
                  <button
                    key={polarity}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMode(polarity)}
                    className={`h-8 flex-1 rounded-full px-3.5 text-xs font-medium transition-all duration-150 sm:flex-none ${
                      active
                        ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Sort Segmented Pill */}
            <div
              className="inline-flex h-10 items-center gap-0.5 rounded-full border border-[var(--hairline)] bg-[var(--glass-tile-bg)] p-1"
              role="group"
              aria-label={`${dict.catalog.sortNewest} / ${dict.catalog.sortName}`}
            >
              {(
                [
                  { id: "newest", label: dict.catalog.sortNewest },
                  { id: "name", label: dict.catalog.sortName },
                ] as const
              ).map((option) => {
                const active = sortBy === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSortBy(option.id)}
                    className={`h-8 rounded-full px-3.5 text-xs font-medium transition-all duration-150 ${
                      active
                        ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Category Pills + Saved Filter + Inline Count & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-3">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={dict.catalog.allCategories}
          >
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
              className={`h-9 rounded-full px-3.5 text-xs font-medium transition-all duration-150 active:scale-[0.97] ${
                category === "all"
                  ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                  : "glass-tile text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {dict.catalog.allCategories}
            </button>

            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`h-9 rounded-full px-3.5 text-xs font-medium transition-all duration-150 active:scale-[0.97] ${
                    active
                      ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                      : "glass-tile text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {dict.catalog.categories[cat] ?? cat}
                </button>
              );
            })}

            {(bookmarks.length > 0 || savedOnly) && (
              <button
                type="button"
                aria-pressed={savedOnly}
                onClick={() => setSavedOnly((prev) => !prev)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-all duration-150 active:scale-[0.97] ${
                  savedOnly
                    ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                    : "glass-tile text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <BookmarkIcon filled={savedOnly} size={13} />
                <span>{dict.nav.savedLists}</span>
                <span className="font-spec tabular-nums opacity-80">
                  ({bookmarks.length})
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="font-spec text-xs text-[var(--ink-muted)] tabular-nums">
              {filtered.length}/{designs.length} {dict.catalog.designsUnit}
            </span>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetAll}
                className="glass-tile h-9 rounded-full px-3.5 text-xs font-medium text-[var(--ink)]"
              >
                {dict.catalog.clearFilters}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Empty State or 3-Column Poster Showcase Grid */}
      {filtered.length === 0 ? (
        <div
          role="status"
          className="glass-surface rounded-[20px] px-6 py-16 text-center"
        >
          <h2 className="font-display text-lg font-bold text-[var(--ink)]">
            {dict.catalog.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
            {dict.catalog.emptyBody}
          </p>
          {activeFilterSummary && (
            <p className="font-spec mt-3 text-xs text-[var(--ink-muted)]">
              {activeFilterSummary}
            </p>
          )}
          <button
            type="button"
            onClick={resetAll}
            className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary-pill-bg)] px-6 text-xs font-semibold text-[var(--primary-pill-ink)] transition-opacity hover:opacity-90"
          >
            {dict.catalog.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((design) => (
            <DesignCard
              key={design.meta.slug}
              design={design}
              locale={locale}
              dict={dict}
            />
          ))}
        </div>
      )}
    </div>
  );
}
