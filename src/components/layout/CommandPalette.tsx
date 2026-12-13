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
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) {
      setQuery("");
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
        d.niche[locale].toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [designs, locale, query]);

  const navPages = useMemo(
    () => [
      { label: dict.nav.templates, href: localeHref(locale, "/templates") },
      { label: dict.nav.designMd, href: localeHref(locale, "/design-md") },
      { label: dict.nav.pricing, href: localeHref(locale, "/pricing") },
      { label: dict.nav.license, href: localeHref(locale, "/license") },
    ],
    [dict, locale]
  );

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return navPages;
    return navPages.filter((p) => p.label.toLowerCase().includes(q));
  }, [navPages, query]);

  if (!open) return null;

  const navigate = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label={dict.nav.search}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-elevated)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
          <SearchIcon className="shrink-0 text-[var(--ink-muted)]" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.commandPalette.placeholder}
            aria-label={dict.commandPalette.placeholder}
            className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.nav.menuClose}
            className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {filteredDesigns.length === 0 && filteredPages.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--ink-muted)]">
              {dict.commandPalette.empty}
            </p>
          ) : (
            <div className="space-y-4">
              {filteredDesigns.length > 0 && (
                <div>
                  <div className="font-spec px-2 pb-1.5 text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    {dict.commandPalette.sectionDesigns}
                  </div>
                  <ul className="space-y-1">
                    {filteredDesigns.map((design) => (
                      <li key={design.slug}>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(localeHref(locale, `/templates/${design.slug}`))
                          }
                          className="flex w-full items-center justify-between gap-3 border border-transparent px-3 py-2.5 text-left hover:border-[var(--border)] hover:bg-[var(--surface-subtle)]"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-[var(--ink)]">
                              {design.title}
                            </div>
                            <div className="truncate text-xs text-[var(--ink-muted)]">
                              {design.vibe} · {design.niche[locale]}
                            </div>
                          </div>
                          <span
                            className={`font-spec shrink-0 border px-2 py-0.5 text-[11px] uppercase ${
                              design.tier === "free"
                                ? "border-[var(--ok)] text-[var(--ok)]"
                                : "border-[var(--border-strong)] text-[var(--ink-muted)]"
                            }`}
                          >
                            {design.tier}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {filteredPages.length > 0 && (
                <div>
                  <div className="font-spec px-2 pb-1.5 text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    {dict.commandPalette.sectionPages}
                  </div>
                  <ul className="space-y-1">
                    {filteredPages.map((page) => (
                      <li key={page.href}>
                        <button
                          type="button"
                          onClick={() => navigate(page.href)}
                          className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
                        >
                          <span>{page.label}</span>
                          <span className="font-spec text-xs text-[var(--ink-muted)]">
                            {page.href}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-2 text-xs text-[var(--ink-muted)]">
          <span className="font-spec">Tastefile Index</span>
          <span className="font-spec">{dict.commandPalette.closeHint}</span>
        </div>
      </div>
    </div>
  );
}
