"use client";

import React, { useMemo, useState } from "react";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { DesignCard } from "./DesignCard";
import { SearchIcon } from "@/components/ui/Icons";

interface CatalogExplorerProps {
  designs: DesignRecord[];
  locale: Locale;
  dict: Dictionary;
  initialTier?: string;
}

export function CatalogExplorer({
  designs,
  locale,
  dict,
  initialTier = "all",
}: CatalogExplorerProps) {
  const [tier, setTier] = useState<string>(
    initialTier === "free" || initialTier === "pro" ? initialTier : "all"
  );
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"newest" | "name">("newest");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(designs.map((d) => d.meta.category)));
    return unique;
  }, [designs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = designs.filter((d) => {
      if (tier !== "all" && d.meta.tier !== tier) return false;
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
  }, [designs, tier, category, query, sortBy, locale]);

  const hasActiveFilter =
    tier !== "all" || category !== "all" || query.trim() !== "";

  const resetAll = () => {
    setTier("all");
    setCategory("all");
    setQuery("");
    setSortBy("newest");
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-3 border border-[var(--border)] bg-[var(--surface)] p-4 lg:grid-cols-[1.2fr_auto_auto_auto]">
        <div className="relative flex items-center">
          <SearchIcon
            size={15}
            className="pointer-events-none absolute left-3 text-[var(--ink-muted)]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.catalog.searchPlaceholder}
            aria-label={dict.catalog.searchPlaceholder}
            className="min-h-[42px] w-full border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Tier filter">
          {(["all", "free", "pro"] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tier === t}
              onClick={() => setTier(t)}
              className={`min-h-[42px] border px-3.5 text-xs font-medium transition-colors ${
                tier === t
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
              }`}
            >
              {t === "all"
                ? dict.catalog.allTiers
                : t === "free"
                  ? dict.catalog.free
                  : dict.catalog.pro}
            </button>
          ))}
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label={dict.catalog.allCategories}
          className="min-h-[42px] border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)]"
        >
          <option value="all">{dict.catalog.allCategories}</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {dict.catalog.categories[cat] ?? cat}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "newest" | "name")}
          aria-label="Sort order"
          className="min-h-[42px] border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)]"
        >
          <option value="newest">{dict.catalog.sortNewest}</option>
          <option value="name">{dict.catalog.sortName}</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
        <span className="font-spec">
          {dict.catalog.showingCount} {filtered.length} {dict.catalog.ofTotal}{" "}
          {designs.length} {dict.catalog.designsUnit}
        </span>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetAll}
            className="font-spec text-[var(--accent)] underline underline-offset-4"
          >
            {dict.catalog.clearFilters}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center">
          <h3 className="text-base font-semibold text-[var(--ink)]">
            {dict.catalog.emptyTitle}
          </h3>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            {dict.catalog.emptyBody}
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-5 inline-flex min-h-[42px] items-center bg-[var(--ink)] px-4 text-xs font-semibold text-[var(--bg)]"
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
