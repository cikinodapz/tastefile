import React from "react";
import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { BrandMark } from "@/components/ui/Icons";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function Footer({ locale, dict }: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-[var(--hairline)]">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-4 py-8 text-[13px] text-[var(--ink-muted)] sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            href={localeHref(locale, "/")}
            className="inline-flex min-h-[36px] items-center gap-2 text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
          >
            <BrandMark size={17} />
            <span className="font-display text-sm font-bold tracking-tight">
              Tastefile
            </span>
          </Link>
          <span
            className="hidden h-3.5 w-px bg-[var(--hairline-strong)] sm:inline-block"
            aria-hidden="true"
          />
          <span className="text-xs leading-relaxed text-[var(--ink-muted)]">
            {dict.footer.rights}
          </span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium"
        >
          <Link
            href={localeHref(locale, "/templates")}
            className="inline-flex min-h-[36px] items-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          >
            {dict.nav.templates}
          </Link>
          <Link
            href={localeHref(locale, "/design-md")}
            className="inline-flex min-h-[36px] items-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          >
            {dict.nav.designMd}
          </Link>
          <Link
            href={localeHref(locale, "/license")}
            className="inline-flex min-h-[36px] items-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          >
            {dict.nav.license}
          </Link>
          <Link
            href={locale === "en" ? "/id" : "/"}
            className="font-spec inline-flex min-h-[36px] items-center text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
          >
            {locale === "en" ? "Bahasa Indonesia" : "English"}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
