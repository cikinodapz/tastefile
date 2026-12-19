"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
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
type SortOption = "newest" | "name";

function CatalogUrlSync({
  onInitialParams,
}: {
  onInitialParams: (params: URLSearchParams) => void;
}) {
  const searchParams = useSearchParams();
  const didInitRef = useRef(false);

  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    onInitialParams(new URLSearchParams(searchParams.toString()));
  }, [onInitialParams, searchParams]);

  return null;
}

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
    const counts = new Map<string, number>();
    for (const d of designs) {
      counts.set(d.meta.category, (counts.get(d.meta.category) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .filter(([, count]) => count >= 1)
      .map(([cat]) => cat);
  }, [designs]);

  const vibes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const d of designs) {
      counts.set(d.meta.vibe, (counts.get(d.meta.vibe) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .filter(([, count]) => count >= 1)
      .map(([v]) => v);
  }, [designs]);

  const resolvedInitialCategory =
    initialCategory && categories.includes(initialCategory)
      ? initialCategory
      : "all";

  const resolvedInitialMode: PolarityFilter =
    initialMode === "dark" || initialMode === "light" ? initialMode : "all";

  const [mode, setMode] = useState<PolarityFilter>(resolvedInitialMode);
  const [category, setCategory] = useState<string>(resolvedInitialCategory);
  const [vibe, setVibe] = useState<string>("all");
  const [savedOnly, setSavedOnly] = useState<boolean>(initialSaved);
  const [query, setQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [urlHydrated, setUrlHydrated] = useState(false);

  const handleInitialParams = useCallback(
    (params: URLSearchParams) => {
      const rawQ = params.get("q");
      const rawCategory = params.get("category");
      const rawMode = params.get("mode");
      const rawVibe = params.get("vibe");
      const rawSort = params.get("sort");
      const rawSaved = params.get("saved");

      if (rawQ !== null) {
        setQuery(rawQ);
      }
      if (rawCategory && categories.includes(rawCategory)) {
        setCategory(rawCategory);
      }
      if (rawMode === "dark" || rawMode === "light") {
        setMode(rawMode);
      }
      if (rawVibe && vibes.includes(rawVibe)) {
        setVibe(rawVibe);
      }
      if (rawSort === "name" || rawSort === "newest") {
        setSortBy(rawSort);
      }
      if (rawSaved === "1" || rawSaved === "true") {
        setSavedOnly(true);
      }

      setUrlHydrated(true);
    },
    [categories, vibes]
  );

  useEffect(() => {
    if (!urlHydrated || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (query.trim()) {
      params.set("q", query.trim());
    }
    if (category !== "all") {
      params.set("category", category);
    }
    if (mode !== "all") {
      params.set("mode", mode);
    }
    if (vibe !== "all") {
      params.set("vibe", vibe);
    }
    if (sortBy !== "newest") {
      params.set("sort", sortBy);
    }
    if (savedOnly) {
      params.set("saved", "1");
    }

    const qs = params.toString();
    const nextUrl = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [category, mode, query, savedOnly, sortBy, urlHydrated, vibe]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = designs.filter((d) => {
      if (savedOnly && !bookmarks.includes(d.meta.slug)) return false;
      if (mode !== "all" && d.meta.themeMode !== mode) return false;
      if (category !== "all" && d.meta.category !== category) return false;
      if (vibe !== "all" && d.meta.vibe !== vibe) return false;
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
  }, [designs, bookmarks, savedOnly, mode, category, vibe, query, sortBy, locale]);

  const hasActiveFilter =
    savedOnly ||
    mode !== "all" ||
    category !== "all" ||
    vibe !== "all" ||
    query.trim() !== "";

  const resetAll = () => {
    setSavedOnly(false);
    setMode("all");
    setCategory("all");
    setVibe("all");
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
    if (vibe !== "all") {
      parts.push(vibe);
    }
    return parts.join(" · ");
  }, [savedOnly, query, mode, category, vibe, dict.catalog, dict.nav.savedLists]);

  const allVibesLabel =
    locale === "id" ? "Semua Arah Visual" : "All Directions";

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <CatalogUrlSync onInitialParams={handleInitialParams} />
      </Suspense>

      {/* Compact Frosted Glass Filter Toolbar */}
      <section
        aria-label={dict.catalog.title}
        className="glass-surface space-y-3.5 rounded-[18px] p-3.5 sm:p-4"
      >
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          {/* Search Input */}
          <div className="relative flex flex-1 items-center">
            <label htmlFor="catalog-search" className="sr-only">
              {dict.catalog.searchPlaceholder}
            </label>
            <SearchIcon
              size={15}
              className="pointer-events-none absolute left-3.5 z-10 text-[var(--ink-muted)]"
            />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.catalog.searchPlaceholder}
              className="min-h-[44px] w-full rounded-[12px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] pl-10 pr-11 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:outline-none md:min-h-[40px]"
            />
            {query.trim() !== "" && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={dict.catalog.clearFilters}
                className="absolute right-0.5 inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)] md:h-9 md:w-9"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Theme Polarity Segmented Control */}
            <div
              className="inline-flex min-h-[44px] flex-1 items-center gap-1 rounded-[12px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] p-1 sm:flex-none md:min-h-[40px]"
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
                    className={`min-h-[36px] flex-1 rounded-[8px] px-3.5 text-xs font-medium transition-colors sm:flex-none md:min-h-[30px] ${
                      active
                        ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                        : "text-[var(--ink-muted)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Vibe / Aesthetic Direction Select */}
            {vibes.length > 0 && (
              <div className="min-w-[160px] flex-1 sm:flex-none">
                <label htmlFor="catalog-vibe-select" className="sr-only">
                  {allVibesLabel}
                </label>
                <select
                  id="catalog-vibe-select"
                  value={vibe}
                  onChange={(e) => setVibe(e.target.value)}
                  className="min-h-[44px] w-full rounded-[12px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:outline-none md:min-h-[40px]"
                >
                  <option
                    value="all"
                    className="bg-[var(--surface)] text-[var(--ink)]"
                  >
                    {allVibesLabel}
                  </option>
                  {vibes.map((v) => (
                    <option
                      key={v}
                      value={v}
                      className="bg-[var(--surface)] text-[var(--ink)]"
                    >
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Sort Segmented Control */}
            <div
              className="inline-flex min-h-[44px] items-center gap-1 rounded-[12px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] p-1 md:min-h-[40px]"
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
                    className={`min-h-[36px] rounded-[8px] px-3.5 text-xs font-medium transition-colors md:min-h-[30px] ${
                      active
                        ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                        : "text-[var(--ink-muted)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Category Chips (>= 1 template only) + Saved Filter + Reset */}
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
              className={`min-h-[44px] rounded-[10px] border px-3.5 text-xs font-medium transition-colors active:scale-[0.98] md:min-h-[36px] ${
                category === "all"
                  ? "border-transparent bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                  : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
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
                  className={`min-h-[44px] rounded-[10px] border px-3.5 text-xs font-medium transition-colors active:scale-[0.98] md:min-h-[36px] ${
                    active
                      ? "border-transparent bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                      : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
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
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border px-3.5 text-xs font-medium transition-colors active:scale-[0.98] md:min-h-[36px] ${
                  savedOnly
                    ? "border-transparent bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                    : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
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
              className="min-h-[44px] rounded-full border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-4 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] active:scale-[0.97] md:min-h-[36px]"
            >
              {dict.catalog.clearFilters}
            </button>
          )}
        </div>
      </section>

      {/* Empty State or 3-Column Poster Showcase Grid */}
      {filtered.length === 0 ? (
        <div
          role="status"
          className="glass-surface rounded-[18px] px-6 py-16 text-center"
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
            className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary-pill-bg)] px-6 text-xs font-semibold text-[var(--primary-pill-ink)] transition-opacity hover:opacity-90 active:scale-[0.97]"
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
