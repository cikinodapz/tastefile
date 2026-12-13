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
    return parts.join(" / ");
  }, [savedOnly, query, mode, category, dict.catalog, dict.nav.savedLists]);

  return (
    <div className="space-y-6">
      {/* Frosted Glass Filter Bar */}
      <section
        aria-label="Template filters"
        className="glass-surface space-y-4 rounded-[18px] p-4 sm:p-5"
      >
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.25fr)_auto_auto]">
          {/* Search Input */}
          <div className="relative flex items-center">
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
              className="glass-tile min-h-[44px] w-full rounded-[12px] pl-10 pr-11 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors"
            />
            {query.trim() !== "" && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={dict.catalog.clearFilters}
                className="absolute right-1 inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>

          {/* Theme Polarity Segmented Pill */}
          <div
            className="glass-tile inline-flex flex-wrap items-center gap-1 rounded-full p-1"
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
                  className={`min-h-[44px] flex-1 rounded-full px-4 text-xs font-medium transition-colors sm:flex-none ${
                    active
                      ? "bg-[var(--primary-pill-bg,var(--ink))] font-semibold text-[var(--primary-pill-ink,var(--bg))]"
                      : "text-[var(--ink-muted)] hover:bg-white/[0.08] hover:text-[var(--ink)]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Sort Select */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "newest" | "name")}
            aria-label={`${dict.catalog.sortNewest} / ${dict.catalog.sortName}`}
            className="glass-tile min-h-[44px] rounded-[12px] px-4 text-xs font-medium text-[var(--ink)] transition-colors"
          >
            <option value="newest" className="bg-[var(--surface)] text-[var(--ink)]">
              {dict.catalog.sortNewest}
            </option>
            <option value="name" className="bg-[var(--surface)] text-[var(--ink)]">
              {dict.catalog.sortName}
            </option>
          </select>
        </div>

        {/* Category Pills + Saved Filter + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline,var(--border))] pt-4">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label={dict.catalog.allCategories}
          >
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
              className={`min-h-[44px] rounded-full px-4 text-xs font-medium transition-colors ${
                category === "all"
                  ? "bg-[var(--primary-pill-bg,var(--ink))] font-semibold text-[var(--primary-pill-ink,var(--bg))]"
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
                  className={`min-h-[44px] rounded-full px-4 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[var(--primary-pill-bg,var(--ink))] font-semibold text-[var(--primary-pill-ink,var(--bg))]"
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
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors ${
                  savedOnly
                    ? "bg-[var(--primary-pill-bg,var(--ink))] font-semibold text-[var(--primary-pill-ink,var(--bg))]"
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

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetAll}
              className="glass-tile min-h-[44px] rounded-full px-4 text-xs font-medium text-[var(--ink)] transition-colors"
            >
              {dict.catalog.clearFilters}
            </button>
          )}
        </div>
      </section>

      {/* Active Result Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--ink-muted)]">
        <span className="font-spec tabular-nums">
          {dict.catalog.showingCount} {filtered.length} {dict.catalog.ofTotal}{" "}
          {designs.length} {dict.catalog.designsUnit}
          {activeFilterSummary ? ` (${activeFilterSummary})` : ""}
        </span>
      </div>

      {/* Empty State or Poster Showcase Grid */}
      {filtered.length === 0 ? (
        <div
          role="status"
          className="glass-surface rounded-[16px] px-6 py-16 text-center"
        >
          <h2 className="text-lg font-semibold text-[var(--ink)]">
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
            className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary-pill-bg,var(--ink))] px-6 text-xs font-semibold text-[var(--primary-pill-ink,var(--bg))] transition-opacity hover:opacity-90"
          >
            {dict.catalog.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
