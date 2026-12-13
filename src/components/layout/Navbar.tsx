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

  const navItems = [
    { label: dict.nav.templates, href: localeHref(locale, "/templates") },
    { label: dict.nav.designMd, href: localeHref(locale, "/design-md") },
    { label: dict.nav.pricing, href: localeHref(locale, "/pricing") },
    { label: dict.nav.license, href: localeHref(locale, "/license") },
  ];

  const switchLocaleHref = () => {
    const clean = pathname.replace(/^\/id(?=\/|$)/, "") || "/";
    return locale === "en" ? (clean === "/" ? "/id" : `/id${clean}`) : clean;
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
        <div className="mx-auto flex min-h-[68px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-7">
            <Link
              href={localeHref(locale, "/")}
              className="inline-flex min-h-[44px] items-center gap-2.5 text-[var(--ink)]"
            >
              <BrandMark size={20} />
              <span className="text-base font-semibold tracking-tight">Tastefile</span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
              {navItems.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/" &&
                    item.href !== "/id" &&
                    pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex min-h-[40px] items-center px-3 text-sm transition-colors ${
                      active
                        ? "font-semibold text-[var(--ink)] underline decoration-[var(--accent)] decoration-2 underline-offset-8"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label={dict.nav.search}
              className="inline-flex min-h-[40px] items-center gap-2.5 border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
            >
              <SearchIcon size={14} />
              <span className="hidden sm:inline">{dict.nav.search}</span>
              <kbd className="font-spec hidden border border-[var(--border)] px-1.5 py-0.5 text-[10px] text-[var(--ink-muted)] sm:inline">
                {dict.nav.searchShortcut}
              </kbd>
            </button>

            <Link
              href={switchLocaleHref()}
              aria-label={locale === "en" ? "Ganti ke Bahasa Indonesia" : "Switch to English"}
              className="font-spec inline-flex min-h-[40px] min-w-[44px] items-center justify-center border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)]"
            >
              {locale === "en" ? "ID" : "EN"}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dict.nav.switchTheme}
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)]"
            >
              <SunMoonIcon dark={theme === "dark"} size={15} />
              <span className="hidden lg:inline">
                {theme === "dark" ? dict.nav.lightMode : dict.nav.darkMode}
              </span>
            </button>

            <Link
              href={localeHref(locale, "/templates")}
              className="hidden min-h-[40px] items-center bg-[var(--accent-btn)] px-4 text-xs font-semibold text-[var(--accent-btn-ink)] transition-colors hover:bg-[var(--accent-btn-hover)] md:inline-flex"
            >
              {dict.nav.openCatalog}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? dict.nav.menuClose : dict.nav.menuOpen}
              className="inline-flex h-11 w-11 items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] md:hidden"
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center border-b border-[var(--border)] text-sm font-medium text-[var(--ink)] last:border-b-0"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={localeHref(locale, "/templates")}
                onClick={() => setMobileOpen(false)}
                className="mt-3 flex min-h-[44px] items-center justify-center bg-[var(--accent-btn)] px-4 text-sm font-semibold text-[var(--accent-btn-ink)]"
              >
                {dict.nav.openCatalog}
              </Link>
            </div>
          </nav>
        )}
      </header>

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
