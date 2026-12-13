import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale, localeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n";

export default async function LicensePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-[960px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-10 space-y-3 border-b border-[var(--border)] pb-8">
        <h1 className="font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-[1.08] tracking-tight text-[var(--ink)]">
          {dict.licensePage.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
          {dict.licensePage.subtitle}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-display text-base font-bold text-[var(--ok)]">
            {dict.licensePage.allowedTitle}
          </h2>
          <ul className="space-y-3.5 text-sm leading-relaxed text-[var(--ink)]">
            {dict.licensePage.allowed.map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="font-spec mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[var(--ok-soft)] text-xs font-semibold text-[var(--ok)]"
                >
                  +
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-display text-base font-bold text-[var(--accent)]">
            {dict.licensePage.restrictedTitle}
          </h2>
          <ul className="space-y-3.5 text-sm leading-relaxed text-[var(--ink)]">
            {dict.licensePage.restricted.map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="font-spec mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent-ink)]"
                >
                  -
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-base font-bold text-[var(--ink)]">
          {dict.licensePage.privacyTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
          {dict.licensePage.privacyBody}
        </p>
        <div className="mt-5 flex flex-wrap gap-3 border-t border-[var(--border)] pt-5">
          <Link
            href={localeHref(locale, "/templates")}
            className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--primary-pill-bg)] px-5 text-xs font-semibold text-[var(--primary-pill-ink)] transition-colors hover:bg-[var(--primary-pill-bg-hover)]"
          >
            {dict.home.closingPrimaryCta}
          </Link>
          <Link
            href={localeHref(locale, "/design-md")}
            className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-4 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)]"
          >
            {dict.home.closingSecondaryCta}
          </Link>
        </div>
      </section>
    </div>
  );
}
