"use client";

import React, { useMemo, useState } from "react";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { DesignCard } from "./DesignCard";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";

interface CatalogExplorerProps {
  designs: DesignRecord[];
  locale: Locale;
  dict: Dictionary;
  initialCategory?: string;
  initialMode?: string;
}

type PolarityFilter = "all" | "dark" | "light";

export function CatalogExplorer({
  designs,
  locale,
  dict,
  initialCategory = "all",
  initialMode = "all",
}: CatalogExplorerProps) {
  const categories = useMemo(() => {
    return Array.from(new Set(designs.map((d) => d.meta.category)));
  }, [designs]);

  const resolvedInitialCategory =
    initialCategory && categories.includes(initialCategory as DesignRecord["meta"]["category"])
      ? initialCategory
      : "all";

  const resolvedInitialMode: PolarityFilter =
    initialMode === "dark" || initialMode === "light" ? initialMode : "all";

  const [mode, setMode] = useState<PolarityFilter>(resolvedInitialMode);
  const [category, setCategory] = useState<string>(resolvedInitialCategory);
  const [query, setQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"newest" | "name">("newest");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = designs.filter((d) => {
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
  }, [designs, mode, category, query, sortBy, locale]);

  const hasActiveFilter =
    mode !== "all" || category !== "all" || query.trim() !== "";

  const resetAll = () => {
    setMode("all");
    setCategory("all");
    setQuery("");
    setSortBy("newest");
  };

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = [];
    if (query.trim()) parts.push(`"${query.trim()}"`);
    if (mode !== "all") {
      parts.push(mode === "dark" ? dict.catalog.darkMode : dict.catalog.lightMode);
    }
    if (category !== "all") {
      parts.push(dict.catalog.categories[category] ?? category);
    }
    return parts.join(" / ");
  }, [query, mode, category, dict.catalog]);

  return (
    <div className="space-y-6">
      {/* Recessed Filter Bar */}
      <section
        aria-label="Template filters"
        className="space-y-3.5 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
      >
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.25fr)_auto_auto]">
          {/* Search Input */}
          <div className="relative flex items-center">
            <SearchIcon
              size={15}
              className="pointer-events-none absolute left-3.5 text-[var(--ink-muted)]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.catalog.searchPlaceholder}
              aria-label={dict.catalog.searchPlaceholder}
              className="min-h-[44px] w-full rounded-[10px] border border-[var(--border)] bg-[var(--bg)] pl-10 pr-11 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)]"
            />
            {query.trim() !== "" && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={dict.catalog.clearFilters}
                className="absolute right-1 inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>

          {/* Theme Polarity Segmented Control */}
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-[12px] border border-[var(--border)] bg-[var(--surface-2,var(--surface-subtle))] p-1"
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
                  className={`min-h-[44px] flex-1 rounded-[10px] px-3.5 text-xs font-medium transition-colors sm:flex-none ${
                    active
                      ? "bg-[var(--ink)] text-[var(--bg)]"
                      : "text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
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
            className="min-h-[44px] rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)]"
          >
            <option value="newest">{dict.catalog.sortNewest}</option>
            <option value="name">{dict.catalog.sortName}</option>
          </select>
        </div>

        {/* Category Pills + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3.5">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={dict.catalog.allCategories}
          >
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
              className={`min-h-[44px] rounded-[10px] border px-3.5 text-xs font-medium transition-colors ${
                category === "all"
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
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
                  className={`min-h-[44px] rounded-[10px] border px-3.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                  }`}
                >
                  {dict.catalog.categories[cat] ?? cat}
                </button>
              );
            })}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetAll}
              className="min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-2,var(--surface-subtle))] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
            >
              {dict.catalog.clearFilters}
            </button>
          )}
        </div>
      </section>

      {/* Active Result Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
        <span className="font-spec tabular-nums">
          {dict.catalog.showingCount} {filtered.length} {dict.catalog.ofTotal}{" "}
          {designs.length} {dict.catalog.designsUnit}
          {activeFilterSummary ? ` (${activeFilterSummary})` : ""}
        </span>
      </div>

      {/* Empty State or Template Grid */}
      {filtered.length === 0 ? (
        <div
          role="status"
          className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center"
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
            className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[var(--ink)] px-6 text-xs font-semibold text-[var(--bg)] transition-opacity hover:opacity-90"
          >
            {dict.catalog.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
