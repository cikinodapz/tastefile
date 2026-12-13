import React from "react";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getAllDesigns } from "@/lib/registry";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";

export default async function TemplatesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tier?: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const sp = await searchParams;
  const dict = getDictionary(locale);
  const designs = getAllDesigns();

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8 max-w-2xl space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
          {dict.catalog.title}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
          {dict.catalog.subtitle}
        </p>
      </div>

      <CatalogExplorer
        designs={designs}
        locale={locale}
        dict={dict}
        initialTier={sp.tier}
      />
    </div>
  );
}
