import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidLocale, localeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getAllDesigns } from "@/lib/registry";
import { HeroPlayground } from "@/components/home/HeroPlayground";
import { ShowcaseRail } from "@/components/home/ShowcaseRail";
import { AntiSlopSlider } from "@/components/home/AntiSlopSlider";
import { FaqAccordion } from "@/components/home/FaqAccordion";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: localeHref(locale, "/"),
      languages: {
        en: localeHref("en", "/"),
        id: localeHref("id", "/"),
      },
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const designs = getAllDesigns();

  // Featured rail prioritizes featured designs first; All Open Templates shows full catalog rotated for variety
  const featuredDesigns = [
    ...designs.filter((d) => d.meta.featured),
    ...designs.filter((d) => !d.meta.featured),
  ];
  const allDesignsRotated = [
    ...designs.slice(2),
    ...designs.slice(0, 2),
  ];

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
    <div className="pt-4 md:pt-24">
      {/* Section 1B: Compact Frosted Glass Showcase Hero */}
      <HeroPlayground designs={designs} locale={locale} dict={dict} />

      {/* Section 2: Horizontal Poster Showcase Rail: Featured Design Systems */}
      <ShowcaseRail
        heading={dict.home.railFeaturedHeading}
        designs={featuredDesigns}
        locale={locale}
        dict={dict}
        viewAllHref={localeHref(locale, "/templates")}
        viewAllLabel={`${dict.home.catalogViewAll} (${designs.length})`}
        direction="left"
        speed={34}
      />

      {/* Section 3: Horizontal Poster Showcase Rail: All Open Templates */}
      <ShowcaseRail
        heading={dict.home.railAllHeading}
        subheading={dict.home.catalogSubheading}
        designs={allDesignsRotated}
        locale={locale}
        dict={dict}
        viewAllHref={localeHref(locale, "/templates")}
        viewAllLabel={dict.home.catalogViewAll}
        direction="right"
        speed={28}
      />

      {/* Section 4A: Glassmorphic Anti-AI-Slop Before / After Split Comparison */}
      <section className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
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
                className="glass-tile inline-flex min-h-[44px] items-center rounded-full px-5 text-xs font-semibold text-[var(--ink)]"
              >
                {dict.home.heroInspectLink}: Atelier Mono
              </Link>
            </div>
          </div>

          <AntiSlopSlider dict={dict} />
        </div>
      </section>

      {/* Section 4B: 4-Row Hairline Multi-Agent Workflow Index */}
      <section className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="glass-surface rounded-[22px] p-6 sm:p-8 lg:p-10">
          <div className="mb-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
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
                  className="font-spec rounded-full border border-[var(--hairline-strong)] bg-[var(--glass-tile-bg)] px-3 py-1 text-[11px] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                >
                  {fmt}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-[var(--hairline)]">
            {workflowSteps.map((step) => (
              <div
                key={step.num}
                className="grid gap-3 rounded-[10px] border-b border-[var(--hairline)] px-2 py-5 transition-colors duration-200 last:border-b-0 hover:bg-white/[0.025] md:grid-cols-[56px_1fr_1.35fr_auto] md:items-baseline md:gap-6"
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
                <span className="font-spec text-[11px] text-[var(--ink-subtle)] md:text-right">
                  {step.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4C: Concise 3-Item Open-Showcase FAQ */}
      <section className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.78fr_1.22fr]">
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

      {/* Section 4D: Frosted Glass Open Closing Banner */}
      <section className="mx-auto max-w-[1320px] px-4 pt-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="glass-surface flex flex-col justify-between gap-6 rounded-[22px] p-7 sm:p-10 md:flex-row md:items-center">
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
              className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--primary-pill-bg)] px-6 text-sm font-semibold text-[var(--primary-pill-ink)] transition-all duration-200 hover:-translate-y-[1px] hover:bg-[var(--primary-pill-bg-hover)] active:scale-[0.97]"
            >
              {dict.home.closingPrimaryCta}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
