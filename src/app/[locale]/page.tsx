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
      tag: "DESIGN.MD / CLAUDE.MD / CURSOR / AGENTS.MD",
    },
    {
      num: "03",
      title: dict.home.workflowStep3Title,
      body: dict.home.workflowStep3Body,
      tag: "FULL PAGE OR SINGLE SECTION",
    },
    {
      num: "04",
      title: dict.home.workflowStep4Title,
      body: dict.home.workflowStep4Body,
      tag: "REPO ROOT + CLI READY",
    },
  ];

  const agentFormats = [
    "DESIGN.md",
    "CLAUDE.md",
    ".cursor/rules/*.mdc",
    "AGENTS.md",
    "GEMINI.md",
    "Tailwind v4 @theme",
  ];

  return (
    <div>
      {/* Section 1: Asymmetric Editorial Hero + Live Interactive Specimen */}
      <section className="border-b border-[var(--border)]">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div className="space-y-6">
              <h1 className="text-4xl font-semibold leading-[1.02] tracking-tight text-[var(--ink)] sm:text-5xl lg:text-6xl">
                {dict.home.heroTitleLead}{" "}
                <span className="font-editorial font-normal italic text-[var(--accent)]">
                  {dict.home.heroTitleAccent}
                </span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
                {dict.home.heroSubtitle}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={localeHref(locale, "/templates")}
                  className="inline-flex min-h-[46px] items-center bg-[var(--accent-btn)] px-6 text-sm font-semibold text-[var(--accent-btn-ink)] transition-colors hover:bg-[var(--accent-btn-hover)]"
                >
                  {dict.home.heroPrimaryCta}
                </Link>
                <Link
                  href={localeHref(locale, "/design-md")}
                  className="inline-flex min-h-[46px] items-center border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
                >
                  {dict.home.heroSecondaryCta}
                </Link>
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div className="font-spec mb-3 text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                COMPILED EXPORT TARGETS
              </div>
              <div className="flex flex-wrap gap-2">
                {agentFormats.map((fmt) => (
                  <span
                    key={fmt}
                    className="font-spec border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--ink)]"
                  >
                    {fmt}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 lg:mt-12">
            <HeroPlayground designs={designs} locale={locale} dict={dict} />
          </div>
        </div>
      </section>

      {/* Section 2: Flagship Systems Catalog Preview */}
      <section className="border-b border-[var(--border)]">
        <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
                {dict.home.catalogHeading}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                {dict.home.catalogSubheading}
              </p>
            </div>
            <Link
              href={localeHref(locale, "/templates")}
              className="inline-flex min-h-[42px] items-center border border-[var(--ink)] px-4 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)]"
            >
              {dict.home.catalogViewAll}
            </Link>
          </div>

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
        </div>
      </section>

      {/* Section 3: Anti-AI-Slop Before / After Split Comparison */}
      <section className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/55">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:px-8">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
              {dict.home.compareHeading}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {dict.home.compareSubheading}
            </p>
            <div className="pt-2">
              <Link
                href={localeHref(locale, "/templates/atelier-mono")}
                className="inline-flex min-h-[44px] items-center border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
              >
                {dict.home.heroInspectLink}: Atelier Mono
              </Link>
            </div>
          </div>

          <AntiSlopSlider dict={dict} />
        </div>
      </section>

      {/* Section 4: Editorial Spec Index for Agent Workflow (4 Horizontal Hairline Rows) */}
      <section className="border-b border-[var(--border)]">
        <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-10 max-w-2xl space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
              {dict.home.workflowHeading}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {dict.home.workflowSubheading}
            </p>
          </div>

          <div className="border-t border-[var(--border)]">
            {workflowSteps.map((step) => (
              <div
                key={step.num}
                className="grid gap-4 border-b border-[var(--border)] py-6 md:grid-cols-[64px_1fr_1.3fr_auto] md:items-baseline"
              >
                <span className="font-spec text-xs font-medium text-[var(--accent)]">
                  {step.num}
                </span>
                <h3 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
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
        </div>
      </section>

      {/* Section 5: Split FAQ */}
      <section className="border-b border-[var(--border)]">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
              {dict.home.faqHeading}
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              <Link
                href={localeHref(locale, "/license")}
                className="underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--ink)]"
              >
                {dict.licensePage.title}
              </Link>
            </p>
          </div>

          <FaqAccordion items={dict.home.faq} />
        </div>
      </section>

      {/* Section 6: Direct Closing Action Band */}
      <section className="bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
              {dict.home.closingHeading}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {dict.home.closingBody}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={localeHref(locale, "/templates?tier=free")}
              className="inline-flex min-h-[46px] items-center bg-[var(--accent-btn)] px-6 text-sm font-semibold text-[var(--accent-btn-ink)] hover:bg-[var(--accent-btn-hover)]"
            >
              {dict.home.closingPrimaryCta}
            </Link>
            <Link
              href={localeHref(locale, "/pricing")}
              className="inline-flex min-h-[46px] items-center border border-[var(--border-strong)] px-5 text-sm font-medium text-[var(--ink)] hover:border-[var(--ink)]"
            >
              {dict.home.closingSecondaryCta}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
