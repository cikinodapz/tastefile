import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale, localeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getAllDesigns } from "@/lib/registry";
import { contrastRatio, wcagGrade } from "@/lib/contrast";
import { DesignMdRowActions } from "@/components/design-md/DesignMdRowActions";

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
      {/* Editorial Header */}
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl space-y-2.5">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            {dict.designMd.title}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            {dict.designMd.subtitle}
          </p>
        </div>

        <div className="font-spec inline-flex items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs text-[var(--ink-muted)] tabular-nums">
          <span className="font-semibold text-[var(--ink)]">{designs.length}</span>
          <span>DESIGN.md</span>
        </div>
      </header>

      {/* 4-Column Spec Anatomy Card */}
      <section
        aria-labelledby="anatomy-heading"
        className="mb-12 overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--surface)]"
      >
        <div className="border-b border-[var(--border)] bg-[var(--surface-2,var(--surface-subtle))] px-5 py-3.5">
          <h2
            id="anatomy-heading"
            className="font-spec text-xs font-medium uppercase tracking-wider text-[var(--ink)]"
          >
            {dict.designMd.anatomyHeading}
          </h2>
        </div>
        <div className="grid divide-y divide-[var(--border)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {dict.designMd.anatomyItems.map((item, idx) => (
            <div
              key={item.code}
              className={`space-y-2 p-5 ${
                idx < 2 ? "sm:border-b sm:border-[var(--border)] lg:border-b-0" : ""
              } ${idx % 2 === 0 ? "sm:border-r sm:border-[var(--border)] lg:border-r-0" : ""}`}
            >
              <span className="font-spec text-xs font-medium text-[var(--accent)] tabular-nums">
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

      {/* DESIGN.md Showcase Rows */}
      <section aria-label={dict.designMd.title} className="space-y-3.5">
        {designs.map((design) => {
          const ratio = contrastRatio(design.tokens.colors.ink, design.tokens.colors.bg);
          const grade = wcagGrade(ratio);
          const displayFontName = design.tokens.typography.displayFont
            .split(",")[0]
            .replaceAll("'", "");
          const categoryLabel =
            dict.catalog.categories[design.meta.category] ?? design.meta.category;
          const modeLabel =
            design.meta.themeMode === "dark"
              ? dict.catalog.darkMode
              : dict.catalog.lightMode;
          const workbenchHref = localeHref(locale, `/templates/${design.meta.slug}`);

          return (
            <article
              key={design.meta.slug}
              className="grid gap-5 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--border-strong)] sm:p-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)_auto] lg:items-center"
            >
              {/* Title, Category/Polarity & Tagline */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={workbenchHref}
                    className="text-lg font-semibold tracking-tight text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                  >
                    {design.meta.title}
                  </Link>
                  <span className="font-spec rounded-[6px] border border-[var(--border)] bg-[var(--surface-2,var(--surface-subtle))] px-2 py-0.5 text-[11px] text-[var(--ink-muted)]">
                    {categoryLabel}
                  </span>
                  <span className="font-spec rounded-[6px] border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] text-[var(--ink-muted)]">
                    {modeLabel}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                  {design.meta.tagline[locale]}
                </p>
              </div>

              {/* Swatches, Font, Contrast & Section Count */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5" aria-label="Color palette">
                  {Object.entries(design.tokens.colors).map(([name, hex]) => (
                    <span
                      key={name}
                      title={`${name}: ${hex}`}
                      className="h-5 w-5 rounded-[6px] border border-[var(--border-strong)]"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="font-spec flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-muted)] tabular-nums">
                  <span className="text-[var(--ink)]">{displayFontName}</span>
                  <span aria-hidden="true">/</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span>
                      {dict.designMd.contrastLabel} {ratio}:1
                    </span>
                    <span
                      className={`rounded-[5px] border px-1.5 py-0.5 text-[10px] font-medium ${
                        grade === "LOW"
                          ? "border-[var(--warn)] bg-[var(--warn-soft)] text-[var(--warn)]"
                          : "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                      }`}
                    >
                      {grade === "AAA"
                        ? dict.detail.dnaPassAAA
                        : grade === "AA"
                          ? dict.detail.dnaPassAA
                          : dict.detail.dnaLowContrast}
                    </span>
                  </span>
                  <span aria-hidden="true">/</span>
                  <span>
                    {design.sections.length} {dict.designMd.sectionsLabel}
                  </span>
                </div>
              </div>

              {/* 3 Direct Working Actions */}
              <DesignMdRowActions
                slug={design.meta.slug}
                title={design.meta.title}
                designMd={design.designMd}
                workbenchHref={workbenchHref}
                labels={{
                  copyDesignMd: dict.designMd.copyDesignMd,
                  downloadMd: dict.designMd.downloadMd,
                  openFile: dict.designMd.openFile,
                  copied: dict.designMd.copied,
                }}
              />
            </article>
          );
        })}
      </section>
    </div>
  );
}
