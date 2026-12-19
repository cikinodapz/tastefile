"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { DesignMeta } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  designs: DesignMeta[];
  locale: Locale;
  dict: Dictionary;
}

export function CommandPalette({
  open,
  onClose,
  designs,
  locale,
  dict,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) {
      setQuery("");
      setActiveIndex(0);
      return;
    }
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const filteredDesigns = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return designs;
    return designs.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.vibe.toLowerCase().includes(q) ||
        d.themeMode.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.niche[locale].toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [designs, locale, query]);

  const navPages = useMemo(
    () => [
      { label: dict.nav.home, href: localeHref(locale, "/") },
      { label: dict.nav.templates, href: localeHref(locale, "/templates") },
      { label: dict.nav.license, href: localeHref(locale, "/license") },
    ],
    [dict, locale]
  );

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return navPages;
    return navPages.filter((p) => p.label.toLowerCase().includes(q));
  }, [navPages, query]);

  const items = useMemo(() => {
    const designItems = filteredDesigns.map((design) => ({
      id: `cmd-option-design-${design.slug}`,
      href: localeHref(locale, `/templates/${design.slug}`),
    }));
    const pageItems = filteredPages.map((page, idx) => ({
      id: `cmd-option-page-${idx}`,
      href: page.href,
    }));
    return [...designItems, ...pageItems];
  }, [filteredDesigns, filteredPages, locale]);

  const safeActiveIndex =
    items.length > 0 ? Math.min(Math.max(activeIndex, 0), items.length - 1) : -1;
  const activeItem = safeActiveIndex >= 0 ? items[safeActiveIndex] : undefined;

  useEffect(() => {
    if (!open || !activeItem) return;
    const el = document.getElementById(activeItem.id);
    el?.scrollIntoView({ block: "nearest" });
  }, [open, activeItem]);

  if (!open) return null;

  const navigate = (href: string) => {
    onClose();
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (items.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
    } else if (e.key === "Enter" && activeItem) {
      e.preventDefault();
      navigate(activeItem.href);
    }
  };

  return (
    <div
      className="animate-tf-fade-in fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={dict.nav.search}
      onClick={onClose}
    >
      <div
        className="glass-popover animate-tf-pop-in w-full max-w-xl overflow-hidden rounded-[20px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--hairline)] px-4 py-3.5">
          <SearchIcon className="shrink-0 text-[var(--ink-muted)]" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={open}
            aria-controls="command-palette-listbox"
            aria-autocomplete="list"
            aria-activedescendant={activeItem?.id}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder={dict.commandPalette.placeholder}
            aria-label={dict.commandPalette.placeholder}
            className="min-h-[36px] w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.nav.menuClose}
            className="glass-tile inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <CloseIcon />
          </button>
        </div>

        <div
          ref={listboxRef}
          id="command-palette-listbox"
          role="listbox"
          aria-label={dict.nav.search}
          className="max-h-[60vh] overflow-y-auto p-3"
        >
          {items.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--ink-muted)]">
              {dict.commandPalette.empty}
            </p>
          ) : (
            <div className="space-y-4">
              {filteredDesigns.length > 0 && (
                <div role="group" aria-labelledby="cmd-group-designs">
                  <div
                    id="cmd-group-designs"
                    className="font-spec px-2 pb-1.5 text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
                  >
                    {dict.commandPalette.sectionDesigns}
                  </div>
                  <ul role="presentation" className="space-y-1">
                    {filteredDesigns.map((design, idx) => {
                      const optionId = `cmd-option-design-${design.slug}`;
                      const isActive = safeActiveIndex === idx;
                      const catLabel =
                        dict.catalog.categories[design.category] ?? design.category;
                      return (
                        <li key={design.slug} role="presentation">
                          <button
                            id={optionId}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() =>
                              navigate(localeHref(locale, `/templates/${design.slug}`))
                            }
                            className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-[12px] border px-3 py-2 text-left transition-colors ${
                              isActive
                                ? "border-[var(--border-strong)] bg-[var(--glass-tile-hover)]"
                                : "border-transparent hover:border-[var(--hairline)] hover:bg-[var(--glass-tile-hover)]"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="truncate text-sm font-medium text-[var(--ink)]">
                                {design.title}
                              </div>
                              <div className="truncate text-xs text-[var(--ink-muted)]">
                                {catLabel} · {design.vibe} · {design.niche[locale]}
                              </div>
                            </div>
                            <span className="font-spec shrink-0 rounded-full border border-[var(--hairline-strong)] bg-[var(--glass-tile-bg)] px-2.5 py-0.5 text-[11px] uppercase text-[var(--ink-muted)]">
                              {design.themeMode}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {filteredPages.length > 0 && (
                <div role="group" aria-labelledby="cmd-group-pages">
                  <div
                    id="cmd-group-pages"
                    className="font-spec px-2 pb-1.5 text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
                  >
                    {dict.commandPalette.sectionPages}
                  </div>
                  <ul role="presentation" className="space-y-1">
                    {filteredPages.map((page, idx) => {
                      const flatIdx = filteredDesigns.length + idx;
                      const optionId = `cmd-option-page-${idx}`;
                      const isActive = safeActiveIndex === flatIdx;
                      return (
                        <li key={page.href} role="presentation">
                          <button
                            id={optionId}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onMouseEnter={() => setActiveIndex(flatIdx)}
                            onClick={() => navigate(page.href)}
                            className={`flex min-h-[44px] w-full items-center justify-between rounded-[12px] border px-3 py-2 text-left text-sm text-[var(--ink)] transition-colors ${
                              isActive
                                ? "border-[var(--border-strong)] bg-[var(--glass-tile-hover)]"
                                : "border-transparent hover:bg-[var(--glass-tile-hover)]"
                            }`}
                          >
                            <span>{page.label}</span>
                            <span className="font-spec text-xs text-[var(--ink-muted)]">
                              {page.href}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--hairline)] px-4 py-2.5 text-xs text-[var(--ink-muted)]">
          <span className="font-spec">Tastefile Open Index</span>
          <span className="font-spec">{dict.commandPalette.closeHint}</span>
        </div>
      </div>
    </div>
  );
}
