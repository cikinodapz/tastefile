import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale, localeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getAllDesigns } from "@/lib/registry";
import { HeroPlayground } from "@/components/home/HeroPlayground";
import { AntiSlopSlider } from "@/components/home/AntiSlopSlider";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { DesignCard } from "@/components/catalog/DesignCard";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const designs = getAllDesigns();

  // Compute real category counts from actual design registry (zero fabricated counts)
  const categoryCounts = designs.reduce<Record<string, number>>((acc, item) => {
    const key = item.meta.category;
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  const categoryTiles = Object.entries(categoryCounts).map(([key, count]) => ({
    key,
    label: dict.catalog.categories[key] ?? key,
    count,
    href: localeHref(locale, `/templates?category=${encodeURIComponent(key)}`),
  }));

  const workflowSteps = [
    {
      num: "01",
      title: dict.home.workflowStep1Title,
      body: dict.home.workflowStep1Body,
      tag: "DESKTOP / TABLET / MOBILE",
    },
    {
      num: "02",
      title: dict.home.workflowStep2Title,
      body: dict.home.workflowStep2Body,
      tag: "7 COMPILED FORMATS",
    },
    {
      num: "03",
      title: dict.home.workflowStep3Title,
      body: dict.home.workflowStep3Body,
      tag: "FULL PAGE OR SECTION",
    },
    {
      num: "04",
      title: dict.home.workflowStep4Title,
      body: dict.home.workflowStep4Body,
      tag: "REPO ROOT READY",
    },
  ];

  const agentFormats = [
    "DESIGN.md",
    "Master Prompt",
    "CLAUDE.md",
    ".cursor/rules/*.mdc",
    "AGENTS.md",
    "GEMINI.md",
    "Tailwind v4 @theme",
  ];

  return (
    <div>
      {/* Section 1: Atmospheric Showcase Hero + Interactive Specimen Switcher */}
      <HeroPlayground designs={designs} locale={locale} dict={dict} />

      {/* Section 2: Recessed Category Rail + Open Showcase Poster Cards */}
      <section className="mx-auto max-w-[1280px] px-4 pt-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-[clamp(1.45rem,2.4vw,2rem)] font-bold leading-[1.15] tracking-tight text-[var(--ink)]">
              {dict.home.catalogHeading}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {dict.home.catalogSubheading}
            </p>
          </div>
          <Link
            href={localeHref(locale, "/templates")}
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--primary-pill-bg)] hover:text-[var(--primary-pill-ink)]"
          >
            {dict.home.catalogViewAll} ({designs.length})
          </Link>
        </div>

        {/* Recessed Category Rail (watched.cx service-rail rhythm) */}
        <div
          aria-label={dict.home.categoriesHeading}
          className="mb-8 overflow-x-auto rounded-[18px] border border-[var(--hairline)] bg-[var(--rail-bg)] p-2"
        >
          <div className="flex min-w-max items-center gap-2">
            <Link
              href={localeHref(locale, "/templates")}
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[12px] bg-[var(--primary-pill-bg)] px-4 text-xs font-semibold text-[var(--primary-pill-ink)] transition-colors hover:bg-[var(--primary-pill-bg-hover)]"
            >
              <span>{dict.catalog.allCategories}</span>
              <span className="font-spec opacity-75">{designs.length}</span>
            </Link>

            {categoryTiles.map((tile) => (
              <Link
                key={tile.key}
                href={tile.href}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[12px] bg-[var(--rail-tile-bg)] px-4 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--rail-tile-hover)]"
              >
                <span>{tile.label}</span>
                <span className="font-spec text-[11px] text-[var(--ink-muted)]">
                  {tile.count}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* 6 Showcase Poster Cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {designs.map((design) => (
            <DesignCard
              key={design.meta.slug}
              design={design}
              locale={locale}
              dict={dict}
            />
          ))}
        </div>
      </section>

      {/* Section 3: Anti-AI-Slop Before / After Interactive Comparison */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]/55">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:px-8">
          <div className="space-y-4">
            <h2 className="font-display text-[clamp(1.45rem,2.4vw,2rem)] font-bold leading-[1.15] tracking-tight text-[var(--ink)]">
              {dict.home.compareHeading}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {dict.home.compareSubheading}
            </p>
            <div className="pt-2">
              <Link
                href={localeHref(locale, "/templates/atelier-mono")}
                className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-4 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)]"
              >
                {dict.home.heroInspectLink}: Atelier Mono
              </Link>
            </div>
          </div>

          <AntiSlopSlider dict={dict} />
        </div>
      </section>

      {/* Section 4: 4-Row Hairline Multi-Agent Workflow Index (Asymmetric RHYTHM 3) */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div className="space-y-2">
            <h2 className="font-display text-[clamp(1.45rem,2.4vw,2rem)] font-bold leading-[1.15] tracking-tight text-[var(--ink)]">
              {dict.home.workflowHeading}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {dict.home.workflowSubheading}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 lg:justify-end">
            {agentFormats.map((fmt) => (
              <span
                key={fmt}
                className="font-spec rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--ink-muted)]"
              >
                {fmt}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-[var(--border)]">
          {workflowSteps.map((step) => (
            <div
              key={step.num}
              className="grid gap-3 border-b border-[var(--border)] py-6 md:grid-cols-[56px_1fr_1.35fr_auto] md:items-baseline md:gap-6"
            >
              <span className="font-spec text-xs font-medium text-[var(--accent)]">
                {step.num}
              </span>
              <h3 className="font-display text-lg font-bold tracking-tight text-[var(--ink)]">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                {step.body}
              </p>
              <span className="font-spec text-[11px] text-[var(--ink-muted)] md:text-right">
                {step.tag}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Concise 3-Item Open-Showcase FAQ + Direct Open Closing Band */}
      <section className="border-t border-[var(--border)]">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-16 sm:px-6 sm:py-22 lg:grid-cols-[0.78fr_1.22fr] lg:px-8">
          <div className="space-y-3">
            <h2 className="font-display text-[clamp(1.45rem,2.4vw,2rem)] font-bold leading-[1.15] tracking-tight text-[var(--ink)]">
              {dict.home.faqHeading}
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              <Link
                href={localeHref(locale, "/license")}
                className="underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--ink)]"
              >
                {dict.licensePage.title}
              </Link>
            </p>
          </div>

          <FaqAccordion items={dict.home.faq} />
        </div>
      </section>

      {/* Direct Open Closing Band */}
      <section className="mx-auto max-w-[1280px] px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="flex flex-col justify-between gap-6 rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-[clamp(1.45rem,2.4vw,2rem)] font-bold leading-[1.15] tracking-tight text-[var(--ink)]">
              {dict.home.closingHeading}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {dict.home.closingBody}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={localeHref(locale, "/templates")}
              className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--primary-pill-bg)] px-6 text-sm font-semibold text-[var(--primary-pill-ink)] transition-colors hover:bg-[var(--primary-pill-bg-hover)]"
            >
              {dict.home.closingPrimaryCta}
            </Link>
            <Link
              href={localeHref(locale, "/design-md")}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] px-5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)]"
            >
              {dict.home.closingSecondaryCta}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
