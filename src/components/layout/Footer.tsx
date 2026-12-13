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
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
        <div className="space-y-3">
          <Link
            href={localeHref(locale, "/")}
            className="inline-flex items-center gap-2.5 text-[var(--ink)]"
          >
            <BrandMark size={20} />
            <span className="text-base font-semibold tracking-tight">Tastefile</span>
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-[var(--ink-muted)]">
            {dict.footer.tagline}
          </p>
        </div>

        <div className="space-y-3">
          <div className="font-spec text-xs uppercase tracking-wider text-[var(--ink-muted)]">
            {dict.footer.colLibrary}
          </div>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                href={localeHref(locale, "/templates")}
                className="text-[var(--ink)] hover:text-[var(--accent)]"
              >
                {dict.nav.templates}
              </Link>
            </li>
            <li>
              <Link
                href={localeHref(locale, "/design-md")}
                className="text-[var(--ink)] hover:text-[var(--accent)]"
              >
                {dict.nav.designMd}
              </Link>
            </li>
            <li>
              <Link
                href={localeHref(locale, "/pricing")}
                className="text-[var(--ink)] hover:text-[var(--accent)]"
              >
                {dict.nav.pricing}
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <div className="font-spec text-xs uppercase tracking-wider text-[var(--ink-muted)]">
            {dict.footer.colLegal}
          </div>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                href={localeHref(locale, "/license")}
                className="text-[var(--ink)] hover:text-[var(--accent)]"
              >
                {dict.nav.license}
              </Link>
            </li>
            <li>
              <Link
                href={locale === "en" ? "/id" : "/"}
                className="text-[var(--ink)] hover:text-[var(--accent)]"
              >
                {locale === "en" ? "Bahasa Indonesia" : "English"}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-[var(--ink-muted)] sm:px-6 lg:px-8">
          <span>{dict.footer.rights}</span>
          <span className="font-spec">SPEC / DESIGN.MD + CLAUDE.MD + CURSOR + AGENTS.MD</span>
        </div>
      </div>
    </footer>
  );
}
