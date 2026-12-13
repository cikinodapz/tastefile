import React from "react";
import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { BrandMark } from "@/components/ui/Icons";

export interface FooterDesignItem {
  slug: string;
  title: string;
  featured: boolean;
  accent?: string;
}

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
  designs?: FooterDesignItem[];
}

const EXPORT_BADGES = [
  "DESIGN.md",
  "CLAUDE.md",
  ".mdc",
  "AGENTS.md",
  "GEMINI.md",
  "Tailwind v4",
] as const;

export function Footer({ locale, dict, designs = [] }: FooterProps) {
  const featured = designs.filter((d) => d.featured).slice(0, 4);
  const featuredList = featured.length > 0 ? featured : designs.slice(0, 4);

  return (
    <footer className="relative z-10 border-t border-[var(--hairline)]">
      <div className="mx-auto w-full max-w-[1320px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.45fr_0.9fr_0.85fr]">
          {/* Brand & supported agent formats */}
          <div className="space-y-4">
            <Link
              href={localeHref(locale, "/")}
              className="inline-flex min-h-[44px] items-center gap-2.5 text-[var(--ink)] transition-opacity hover:opacity-80 md:min-h-[36px]"
            >
              <BrandMark size={19} />
              <span className="font-display text-base font-bold tracking-tight">
                Tastefile
              </span>
            </Link>

            <p className="max-w-sm text-xs leading-relaxed text-[var(--ink-muted)] sm:text-[13px]">
              {dict.footer.tagline}
            </p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {EXPORT_BADGES.map((badge) => (
                <span
                  key={badge}
                  className="font-spec rounded-[6px] border border-[var(--hairline-strong)] bg-[var(--glass-tile-bg)] px-2.5 py-0.5 text-[10.5px] text-[var(--ink-muted)]"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Featured templates quick jump */}
          <div className="space-y-3">
            <div className="font-spec text-[11px] font-medium uppercase tracking-wider text-[var(--ink-subtle)]">
              {dict.home.railFeaturedHeading}
            </div>
            <nav aria-label="Featured design systems" className="flex flex-col gap-0.5">
              {featuredList.map((item) => (
                <Link
                  key={item.slug}
                  href={localeHref(locale, `/templates/${item.slug}`)}
                  className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] md:min-h-[36px]"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full border border-white/25"
                    style={{ backgroundColor: item.accent ?? "var(--accent)" }}
                  />
                  <span className="truncate">{item.title}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Showcase & legal links + language switcher */}
          <div className="space-y-3">
            <div className="font-spec text-[11px] font-medium uppercase tracking-wider text-[var(--ink-subtle)]">
              {dict.footer.colLibrary}
            </div>
            <nav aria-label="Footer navigation" className="flex flex-col gap-0.5">
              <Link
                href={localeHref(locale, "/")}
                className="inline-flex min-h-[44px] items-center text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] md:min-h-[36px]"
              >
                {dict.nav.home}
              </Link>
              <Link
                href={localeHref(locale, "/templates")}
                className="inline-flex min-h-[44px] items-center text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] md:min-h-[36px]"
              >
                {dict.nav.templates}
              </Link>
              <Link
                href={localeHref(locale, "/templates?saved=1")}
                className="inline-flex min-h-[44px] items-center text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] md:min-h-[36px]"
              >
                {dict.nav.savedLists}
              </Link>
              <Link
                href={localeHref(locale, "/license")}
                className="inline-flex min-h-[44px] items-center text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] md:min-h-[36px]"
              >
                {dict.nav.license}
              </Link>
              <div className="pt-2">
                <Link
                  href={locale === "en" ? "/id" : "/"}
                  className="glass-tile font-spec inline-flex min-h-[44px] items-center rounded-full px-4 text-[11.5px] font-medium text-[var(--ink)] md:min-h-[36px]"
                >
                  {locale === "en" ? "Bahasa Indonesia" : "English"}
                </Link>
              </div>
            </nav>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2.5 border-t border-[var(--hairline)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
            {dict.footer.rights}
          </p>
          <span className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-subtle)]">
            {designs.length > 0 ? `${designs.length} SYSTEMS · ` : ""}WCAG AA · ZERO LOGIN
          </span>
        </div>
      </div>
    </footer>
  );
}
