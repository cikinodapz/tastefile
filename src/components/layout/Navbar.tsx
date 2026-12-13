"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { DesignMeta } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { useTastefileUi } from "./ThemeProvider";
import { CommandPalette } from "./CommandPalette";
import {
  BrandMark,
  CloseIcon,
  MenuIcon,
  SearchIcon,
  SunMoonIcon,
} from "@/components/ui/Icons";

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
  designs: DesignMeta[];
}

export function Navbar({ locale, dict, designs }: NavbarProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTastefileUi();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const homeHref = localeHref(locale, "/");
  const isHome = pathname === "/" || pathname === "/id";

  const navItems = [
    { label: dict.nav.home, href: homeHref, exact: true },
    { label: dict.nav.templates, href: localeHref(locale, "/templates"), exact: false },
    { label: dict.nav.designMd, href: localeHref(locale, "/design-md"), exact: false },
    { label: dict.nav.license, href: localeHref(locale, "/license"), exact: false },
  ];

  const isActive = (href: string, exact: boolean) => {
    if (exact) {
      return pathname === href || (locale === "en" && pathname === "/en");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const switchLocaleHref = () => {
    const clean = pathname.replace(/^\/id(?=\/|$)/, "") || "/";
    return locale === "en" ? (clean === "/" ? "/id" : `/id${clean}`) : clean;
  };

  return (
    <>
      {/* Desktop centered floating glass pill navigation */}
      <header className="pointer-events-none fixed inset-x-0 top-6 z-40 hidden justify-center px-4 md:flex">
        <div className="nav-glass-pill pointer-events-auto flex items-center gap-1 rounded-full p-1.5">
          <Link
            href={homeHref}
            aria-label={dict.meta.siteName}
            className="inline-flex h-9 items-center gap-2 rounded-full pl-3 pr-2.5 text-[var(--ink)] transition-colors hover:bg-[var(--rail-tile-bg)]"
          >
            <BrandMark size={18} />
            <span className="font-display text-sm font-bold tracking-tight">
              Tastefile
            </span>
          </Link>

          <nav className="flex items-center gap-0.5" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-9 items-center rounded-full px-3.5 text-[13px] transition-colors ${
                    active
                      ? "bg-[var(--nav-active-bg)] font-semibold text-[var(--nav-active-ink)]"
                      : "font-medium text-[var(--nav-glass-ink)] hover:bg-[var(--rail-tile-bg)] hover:text-[var(--ink)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <span
            aria-hidden="true"
            className="mx-1.5 h-[22px] w-px bg-[var(--hairline-strong)]"
          />

          <div className="flex items-center gap-1 pr-0.5">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label={dict.nav.search}
              className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-xs font-medium text-[var(--nav-glass-ink)] transition-colors hover:bg-[var(--rail-tile-bg)] hover:text-[var(--ink)]"
            >
              <SearchIcon size={14} />
              <span className="hidden lg:inline">{dict.nav.search}</span>
              <kbd className="font-spec hidden rounded border border-[var(--hairline-strong)] px-1.5 py-0.5 text-[10px] text-[var(--ink-muted)] lg:inline">
                {dict.nav.searchShortcut}
              </kbd>
            </button>

            <Link
              href={switchLocaleHref()}
              aria-label={locale === "en" ? "Ganti ke Bahasa Indonesia" : "Switch to English"}
              className="font-spec inline-flex h-9 min-w-[38px] items-center justify-center rounded-full px-2.5 text-xs font-medium text-[var(--nav-glass-ink)] transition-colors hover:bg-[var(--rail-tile-bg)] hover:text-[var(--ink)]"
            >
              {locale === "en" ? "ID" : "EN"}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dict.nav.switchTheme}
              title={theme === "dark" ? dict.nav.lightMode : dict.nav.darkMode}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--nav-glass-ink)] transition-colors hover:bg-[var(--rail-tile-bg)] hover:text-[var(--ink)]"
            >
              <SunMoonIcon dark={theme === "dark"} size={15} />
              <span className="hidden xl:inline">
                {theme === "dark" ? dict.nav.lightMode : dict.nav.darkMode}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop top clearance on interior pages so fixed floating pill never overlaps content */}
      {!isHome && <div aria-hidden="true" className="hidden md:block md:h-20" />}

      {/* Mobile compact top header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 md:hidden">
        <div className="flex min-h-[60px] items-center justify-between gap-2 px-4">
          <Link
            href={homeHref}
            className="inline-flex min-h-[44px] items-center gap-2 text-[var(--ink)]"
          >
            <BrandMark size={19} />
            <span className="font-display text-base font-bold tracking-tight">
              Tastefile
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <Link
              href={switchLocaleHref()}
              aria-label={locale === "en" ? "Ganti ke Bahasa Indonesia" : "Switch to English"}
              className="font-spec inline-flex h-11 min-w-[44px] items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-xs font-medium text-[var(--ink)]"
            >
              {locale === "en" ? "ID" : "EN"}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dict.nav.switchTheme}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
            >
              <SunMoonIcon dark={theme === "dark"} size={16} />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? dict.nav.menuClose : dict.nav.menuOpen}
              className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
            >
              {mobileOpen ? <CloseIcon size={16} /> : <MenuIcon size={16} />}
              <span>{dict.nav.menuLabel}</span>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-sm font-medium ${
                      active
                        ? "bg-[var(--nav-active-bg)] text-[var(--nav-active-ink)]"
                        : "text-[var(--ink)] hover:bg-[var(--surface-2)]"
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setCmdOpen(true);
                }}
                className="mt-1 flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm font-medium text-[var(--ink)]"
              >
                <SearchIcon size={15} />
                <span>{dict.nav.search}</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Mobile floating bottom dock */}
      <nav
        aria-label="Mobile quick dock"
        className="pointer-events-none fixed inset-x-3 bottom-3 z-40 md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="nav-glass-pill pointer-events-auto mx-auto grid max-w-md grid-cols-4 gap-1 rounded-full p-1.5">
          {navItems.slice(0, 3).map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[44px] items-center justify-center rounded-full px-2 text-center text-xs font-medium transition-colors ${
                  active
                    ? "bg-[var(--nav-active-bg)] font-semibold text-[var(--nav-active-ink)]"
                    : "text-[var(--nav-glass-ink)] hover:text-[var(--ink)]"
                }`}
              >
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            aria-label={dict.nav.search}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-2 text-xs font-medium text-[var(--nav-glass-ink)] transition-colors hover:bg-[var(--rail-tile-bg)] hover:text-[var(--ink)]"
          >
            <SearchIcon size={14} />
            <span className="truncate">{dict.nav.search}</span>
          </button>
        </div>
      </nav>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        designs={designs}
        locale={locale}
        dict={dict}
      />
    </>
  );
}
