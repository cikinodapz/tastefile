"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LOCALE_OPTIONS, switchLocalePath, type Locale } from "@/i18n/config";

export type LanguageSwitcherVariant = "pill" | "compact" | "popover" | "footer";

interface LanguageSwitcherProps {
  locale: Locale;
  groupLabel: string;
  variant?: LanguageSwitcherVariant;
  onSelect?: () => void;
}

function LanguageSwitcherLinks({
  locale,
  groupLabel,
  variant = "pill",
  onSelect,
  search,
}: LanguageSwitcherProps & { search: string }) {
  const pathname = usePathname() || "/";

  const containerClass =
    variant === "pill"
      ? "inline-flex items-center gap-0.5 rounded-full border border-[var(--hairline)] bg-[var(--glass-tile-bg)] p-0.5"
      : variant === "compact"
        ? "glass-tile inline-flex items-center gap-0.5 rounded-full p-0"
        : variant === "popover"
          ? "inline-flex items-center gap-0.5 rounded-full border border-[var(--hairline-strong)] bg-[var(--glass-tile-bg)] p-0.5"
          : "glass-tile inline-flex items-center gap-0.5 rounded-full p-0.5";

  const itemBaseClass =
    variant === "pill"
      ? "font-spec inline-flex h-8 items-center justify-center rounded-full px-2.5 text-[11px] leading-none tracking-wide transition-colors active:scale-[0.97]"
      : variant === "compact"
        ? "font-spec inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-2.5 text-[11px] leading-none tracking-wide transition-colors active:scale-[0.97]"
        : variant === "popover"
          ? "font-spec inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-2.5 text-[11px] leading-none tracking-wide transition-colors active:scale-[0.97] md:min-h-[32px]"
          : "font-spec inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3 text-[11.5px] leading-none tracking-wide transition-colors active:scale-[0.97] md:min-h-[30px]";

  return (
    <div role="group" aria-label={groupLabel} className={containerClass}>
      {LOCALE_OPTIONS.map((option) => {
        const active = locale === option.code;
        const href = switchLocalePath(pathname, option.code, search);

        return (
          <Link
            key={option.code}
            href={href}
            hrefLang={option.code}
            lang={option.code}
            scroll={false}
            aria-current={active ? "true" : undefined}
            aria-label={option.label}
            title={option.label}
            onClick={onSelect}
            className={`${itemBaseClass} ${
              active
                ? "bg-[var(--nav-active-bg)] font-semibold text-[var(--nav-active-ink)] shadow-sm"
                : "font-medium text-[var(--nav-glass-ink)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
            }`}
          >
            {option.shortLabel}
          </Link>
        );
      })}
    </div>
  );
}

function LanguageSwitcherWithSearch(props: LanguageSwitcherProps) {
  const searchParams = useSearchParams();
  return <LanguageSwitcherLinks {...props} search={searchParams.toString()} />;
}

export function LanguageSwitcher(props: LanguageSwitcherProps) {
  return (
    <Suspense fallback={<LanguageSwitcherLinks {...props} search="" />}>
      <LanguageSwitcherWithSearch {...props} />
    </Suspense>
  );
}
