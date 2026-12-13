import React from "react";
import { notFound } from "next/navigation";
import { isValidLocale, LOCALES } from "@/i18n/config";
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
    .slice(0, 4);

  return (
    <div className="relative overflow-x-clip">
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
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
    </div>
  );
}
