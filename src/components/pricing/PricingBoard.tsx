"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { CloseIcon } from "@/components/ui/Icons";

interface PricingBoardProps {
  locale: Locale;
  dict: Dictionary;
}

export function PricingBoard({ locale, dict }: PricingBoardProps) {
  const [currency, setCurrency] = useState<"idr" | "usd">(
    locale === "id" ? "idr" : "usd"
  );
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPlan) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedPlan(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedPlan]);

  return (
    <div className="space-y-10">
      {/* Currency Switcher */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Currency">
        <button
          type="button"
          aria-pressed={currency === "idr"}
          onClick={() => setCurrency("idr")}
          className={`font-spec min-h-[42px] border px-4 text-xs font-medium ${
            currency === "idr"
              ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
              : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
          }`}
        >
          {dict.pricing.currencyIdr}
        </button>
        <button
          type="button"
          aria-pressed={currency === "usd"}
          onClick={() => setCurrency("usd")}
          className={`font-spec min-h-[42px] border px-4 text-xs font-medium ${
            currency === "usd"
              ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
              : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
          }`}
        >
          {dict.pricing.currencyUsd}
        </button>
      </div>

      {/* 4-Column One-Time Tier Matrix */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {dict.pricing.tiers.map((tier) => {
          const isFounder = tier.id === "pro_life";
          const isFree = tier.id === "free";
          const price = currency === "idr" ? tier.priceIdr : tier.priceUsd;

          return (
            <article
              key={tier.id}
              className={`flex flex-col justify-between gap-6 border p-6 ${
                isFounder
                  ? "border-[var(--accent)] bg-[var(--surface)]"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold text-[var(--ink)]">
                    {tier.name}
                  </h2>
                  {tier.badge && (
                    <span className="font-spec border border-[var(--accent)] bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] uppercase text-[var(--accent-ink)]">
                      {tier.badge}
                    </span>
                  )}
                </div>

                <div>
                  <div className="font-spec text-3xl font-semibold tracking-tight text-[var(--ink)]">
                    {price}
                  </div>
                  <div className="mt-1 text-xs text-[var(--ink-muted)]">
                    {tier.cadence}
                  </div>
                </div>

                <ul className="space-y-2.5 border-t border-[var(--border)] pt-4 text-xs leading-relaxed text-[var(--ink)]">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex gap-2">
                      <span className="font-spec text-[var(--accent)]">/</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                {isFree ? (
                  <Link
                    href={localeHref(locale, "/templates?tier=free")}
                    className="flex min-h-[44px] w-full items-center justify-center border border-[var(--ink)] px-4 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)]"
                  >
                    {tier.cta}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedPlan(`${tier.name} (${price})`)}
                    className={`flex min-h-[44px] w-full items-center justify-center px-4 text-xs font-semibold transition-colors ${
                      isFounder
                        ? "bg-[var(--accent-btn)] text-[var(--accent-btn-ink)] hover:bg-[var(--accent-btn-hover)]"
                        : "bg-[var(--ink)] text-[var(--bg)] hover:opacity-90"
                    }`}
                  >
                    {tier.cta}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Honest Milestone A Checkout Notice Dialog */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
          role="dialog"
          aria-modal="true"
          aria-label={dict.pricing.checkoutNoticeTitle}
          onClick={() => setSelectedPlan(null)}
        >
          <div
            className="w-full max-w-md border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-elevated)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-3">
              <div>
                <div className="font-spec text-[11px] uppercase text-[var(--accent)]">
                  {selectedPlan}
                </div>
                <h3 className="mt-1 text-base font-semibold text-[var(--ink)]">
                  {dict.pricing.checkoutNoticeTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                aria-label={dict.pricing.closeModal}
                className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                <CloseIcon />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)]">
              {dict.pricing.checkoutNoticeBody}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Link
                href={localeHref(locale, "/templates?tier=free")}
                onClick={() => setSelectedPlan(null)}
                className="inline-flex min-h-[40px] items-center bg-[var(--accent-btn)] px-4 text-xs font-semibold text-[var(--accent-btn-ink)]"
              >
                {dict.home.closingPrimaryCta}
              </Link>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="inline-flex min-h-[40px] items-center border border-[var(--border)] px-4 text-xs font-medium text-[var(--ink)]"
              >
                {dict.pricing.closeModal}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
