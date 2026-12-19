import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, localeHref, LOCALES } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getAllDesigns, getDesignBySlug } from "@/lib/registry";
import { DesignWorkbench } from "@/components/detail/DesignWorkbench";
import { DesignCard } from "@/components/catalog/DesignCard";

export function generateStaticParams() {
  const designs = getAllDesigns();
  return LOCALES.flatMap((locale) =>
    designs.map((design) => ({ locale, slug: design.meta.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const design = getDesignBySlug(slug);
  if (!design) return {};

  const dict = getDictionary(locale);
  const routePath = `/templates/${design.meta.slug}`;

  return {
    title: `${design.meta.title}: ${design.meta.niche[locale]} | ${dict.meta.siteName}`,
    description: `${design.meta.niche[locale]}: ${design.meta.tagline[locale]}`,
    alternates: {
      canonical: localeHref(locale, routePath),
      languages: {
        en: localeHref("en", routePath),
        id: localeHref("id", routePath),
      },
    },
  };
}

export default async function DesignDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();

  const design = getDesignBySlug(slug);
  if (!design) notFound();

  const dict = getDictionary(locale);
  const related = getAllDesigns()
    .filter((d) => d.meta.slug !== design.meta.slug)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <DesignWorkbench design={design} locale={locale} dict={dict} />

      <section
        aria-labelledby="related-templates-heading"
        className="mt-16 border-t border-[var(--hairline,var(--border))] pt-12"
      >
        <h2
          id="related-templates-heading"
          className="mb-6 text-xl font-semibold tracking-tight text-[var(--ink)]"
        >
          {dict.detail.relatedHeading}
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <DesignCard
              key={item.meta.slug}
              design={item}
              locale={locale}
              dict={dict}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
