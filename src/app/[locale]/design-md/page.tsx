import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale, localeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getAllDesigns } from "@/lib/registry";
import { contrastRatio } from "@/lib/contrast";

export default async function DesignMdLibraryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const designs = getAllDesigns();

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-12 max-w-3xl space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
          {dict.designMd.title}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
          {dict.designMd.subtitle}
        </p>
      </div>

      {/* Anatomy Spec Strip */}
      <section className="mb-14 border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] bg-[var(--surface-subtle)] px-5 py-3">
          <h2 className="font-spec text-xs font-medium uppercase tracking-wider text-[var(--ink)]">
            {dict.designMd.anatomyHeading}
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4">
          {dict.designMd.anatomyItems.map((item, idx) => (
            <div
              key={item.code}
              className={`space-y-2 p-5 ${
                idx < 3 ? "border-b border-[var(--border)] lg:border-b-0 lg:border-r" : ""
              }`}
            >
              <span className="font-spec text-xs text-[var(--accent)]">
                {item.code}
              </span>
              <h3 className="text-sm font-semibold text-[var(--ink)]">
                {item.title}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* DESIGN.md File Index */}
      <div className="border-t border-[var(--border)]">
        {designs.map((design) => {
          const ratio = contrastRatio(design.tokens.colors.ink, design.tokens.colors.bg);
          return (
            <article
              key={design.meta.slug}
              className="grid gap-5 border-b border-[var(--border)] py-6 md:grid-cols-[1.2fr_1fr_auto] md:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={localeHref(locale, `/templates/${design.meta.slug}`)}
                    className="text-lg font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    {design.meta.title}
                  </Link>
                  <span
                    className={`font-spec border px-2 py-0.5 text-[11px] uppercase ${
                      design.meta.tier === "free"
                        ? "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                        : "border-[var(--border-strong)] text-[var(--ink-muted)]"
                    }`}
                  >
                    {design.meta.tier}
                  </span>
                </div>
                <p className="text-sm text-[var(--ink-muted)]">
                  {design.meta.tagline[locale]}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5">
                  {Object.entries(design.tokens.colors).map(([name, hex]) => (
                    <span
                      key={name}
                      title={`${name}: ${hex}`}
                      className="h-5 w-5 border border-[var(--border-strong)]"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="font-spec text-[11px] text-[var(--ink-muted)]">
                  {design.tokens.typography.displayFont.split(",")[0].replaceAll("'", "")} ·{" "}
                  Contrast {ratio}:1 · {design.sections.length} sections
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={localeHref(locale, `/templates/${design.meta.slug}`)}
                  className="inline-flex min-h-[42px] items-center bg-[var(--ink)] px-4 text-xs font-semibold text-[var(--bg)] hover:opacity-90"
                >
                  {dict.designMd.openFile}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
