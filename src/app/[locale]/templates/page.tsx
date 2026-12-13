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
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2.5">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            {dict.catalog.title}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            {dict.catalog.subtitle}
          </p>
        </div>

        <div className="glass-tile font-spec inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs text-[var(--ink-muted)] tabular-nums">
          <span className="font-semibold text-[var(--ink)]">{designs.length}</span>
          <span>{dict.catalog.designsUnit}</span>
        </div>
      </header>

      <CatalogExplorer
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
