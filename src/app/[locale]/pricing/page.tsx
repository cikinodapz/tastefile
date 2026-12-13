import React from "react";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { PricingBoard } from "@/components/pricing/PricingBoard";
import { FaqAccordion } from "@/components/home/FaqAccordion";

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-10 max-w-2xl space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
          {dict.pricing.title}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
          {dict.pricing.subtitle}
        </p>
      </div>

      <PricingBoard locale={locale} dict={dict} />

      <section className="mt-16 grid gap-10 border-t border-[var(--border)] pt-12 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">
          {dict.pricing.faqHeading}
        </h2>
        <FaqAccordion items={dict.pricing.faq} />
      </section>
    </div>
  );
}
