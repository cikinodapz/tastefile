import React from "react";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";

export default async function LicensePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-[920px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-10 space-y-2 border-b border-[var(--border)] pb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
          {dict.licensePage.title}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
          {dict.licensePage.subtitle}
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <section className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="text-base font-semibold text-[var(--ok)]">
            {dict.licensePage.allowedTitle}
          </h2>
          <ul className="space-y-3 text-sm leading-relaxed text-[var(--ink)]">
            {dict.licensePage.allowed.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="font-spec text-[var(--ok)]">+</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4 border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="text-base font-semibold text-[var(--accent)]">
            {dict.licensePage.restrictedTitle}
          </h2>
          <ul className="space-y-3 text-sm leading-relaxed text-[var(--ink)]">
            {dict.licensePage.restricted.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="font-spec text-[var(--accent)]">-</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-8 border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="text-base font-semibold text-[var(--ink)]">
          {dict.licensePage.privacyTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
          {dict.licensePage.privacyBody}
        </p>
      </section>
    </div>
  );
}
