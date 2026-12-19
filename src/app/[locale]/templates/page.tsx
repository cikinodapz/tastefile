import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, localeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getAllDesigns } from "@/lib/registry";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: `${dict.catalog.title} | ${dict.meta.siteName}`,
    description: dict.catalog.subtitle,
    alternates: {
      canonical: localeHref(locale, "/templates"),
      languages: {
        en: localeHref("en", "/templates"),
        id: localeHref("id", "/templates"),
      },
    },
  };
}

export default async function TemplatesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; mode?: string; saved?: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const sp = await searchParams;
  const dict = getDictionary(locale);
  const designs = getAllDesigns();
  const initialSaved = sp.saved === "1" || sp.saved === "true";

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="mx-auto mb-10 max-w-2xl space-y-3 text-center">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
          {dict.catalog.title}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
          {dict.catalog.subtitle}
        </p>
      </header>

      <CatalogExplorer
        key={`${sp.category ?? ""}|${sp.mode ?? ""}|${initialSaved}`}
        designs={designs}
        locale={locale}
        dict={dict}
        initialCategory={sp.category}
        initialMode={sp.mode}
        initialSaved={initialSaved}
      />
    </div>
  );
}
