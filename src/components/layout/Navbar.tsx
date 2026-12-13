"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { DesignMeta } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import { useTastefileUi } from "./ThemeProvider";
import { CommandPalette } from "./CommandPalette";
import {
  BookmarkIcon,
  BrandMark,
  CloseIcon,
  CopyIcon,
  MenuIcon,
  SearchIcon,
  SunMoonIcon,
} from "@/components/ui/Icons";

interface NavbarProps {
  locale: Locale;
  dict: Dictionary;
  designs: DesignMeta[];
}

function ChevronRightIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M7.5 4.5L13 10L7.5 15.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
      <ellipse cx="10" cy="10" rx="3.2" ry="7" stroke="currentColor" strokeWidth="1.35" />
      <line x1="3.4" y1="10" x2="16.6" y2="10" stroke="currentColor" strokeWidth="1.35" />
    </svg>
  );
}

function DocIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M5 3.5H12.5L15.5 6.5V16.5H5V3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <line x1="7.5" y1="10" x2="13" y2="10" stroke="currentColor" strokeWidth="1.35" />
      <line x1="7.5" y1="13" x2="11.5" y2="13" stroke="currentColor" strokeWidth="1.35" />
    </svg>
  );
}

export function Navbar({ locale, dict, designs }: NavbarProps) {
  const pathname = usePathname();
  const { theme, toggleTheme, bookmarks } = useTastefileUi();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const desktopPopoverWrapRef = useRef<HTMLDivElement>(null);
  const desktopTriggerRef = useRef<HTMLButtonElement>(null);
  const mobilePopoverWrapRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPopoverOpen(false);
        setCmdOpen((prev) => !prev);
      }
      if (e.key === "Escape" && popoverOpen) {
        setPopoverOpen(false);
        if (window.innerWidth >= 768) {
          desktopTriggerRef.current?.focus();
        } else {
          mobileTriggerRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [popoverOpen]);

  useEffect(() => {
    if (!popoverOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = desktopPopoverWrapRef.current?.contains(target);
      const inMobile = mobilePopoverWrapRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [popoverOpen]);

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

  const renderPopoverCard = (extraClass = "") => (
    <div
      role="dialog"
      aria-label={dict.nav.menuLabel}
      className={`glass-popover rounded-[20px] p-2.5 text-[var(--ink)] ${extraClass}`}
    >
      {/* Top highlight row: Live Workbench shortcut */}
      <Link
        href={localeHref(locale, "/templates/atelier-mono")}
        onClick={() => setPopoverOpen(false)}
        className="flex min-h-[56px] items-center gap-3 rounded-[14px] px-2.5 py-2 transition-colors hover:bg-[var(--glass-tile-hover)]"
      >
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--primary-pill-bg)] text-[var(--primary-pill-ink)]">
          <BrandMark size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-[var(--ink)]">
            {dict.nav.popoverTitle}
          </span>
          <span className="block truncate text-xs text-[var(--ink-muted)]">
            {dict.nav.popoverSubtitle}
          </span>
        </span>
        <span className="text-[var(--ink-muted)]">
          <ChevronRightIcon />
        </span>
      </Link>

      <div className="my-2 h-px bg-[var(--hairline)]" aria-hidden="true" />

      {/* Action rows */}
      <div className="space-y-0.5">
        <Link
          href={localeHref(locale, "/templates?saved=1")}
          onClick={() => setPopoverOpen(false)}
          className="flex min-h-[42px] items-center justify-between gap-3 rounded-[12px] px-3 text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--glass-tile-hover)]"
        >
          <span className="inline-flex items-center gap-2.5">
            <BookmarkIcon filled={bookmarks.length > 0} size={15} />
            <span>{dict.nav.savedLists}</span>
          </span>
          <span className="font-spec rounded-full border border-[var(--hairline-strong)] bg-[var(--glass-tile-bg)] px-2 py-0.5 text-[11px] text-[var(--ink-muted)]">
            {bookmarks.length}
          </span>
        </Link>

        <Link
          href={localeHref(locale, "/design-md")}
          onClick={() => setPopoverOpen(false)}
          className="flex min-h-[42px] items-center justify-between gap-3 rounded-[12px] px-3 text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--glass-tile-hover)]"
        >
          <span className="inline-flex items-center gap-2.5">
            <CopyIcon size={15} />
            <span>{dict.nav.designMd}</span>
          </span>
          <span className="font-spec text-[11px] text-[var(--ink-muted)]">
            {designs.length}
          </span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex min-h-[42px] w-full items-center justify-between gap-3 rounded-[12px] px-3 text-left text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--glass-tile-hover)]"
        >
          <span className="inline-flex items-center gap-2.5">
            <SunMoonIcon dark={theme === "dark"} size={15} />
            <span>{dict.nav.themeRow}</span>
          </span>
          <span className="font-spec text-xs text-[var(--ink-muted)]">
            {theme === "dark" ? dict.nav.darkMode : dict.nav.lightMode}
          </span>
        </button>

        <Link
          href={switchLocaleHref()}
          onClick={() => setPopoverOpen(false)}
          className="flex min-h-[42px] items-center justify-between gap-3 rounded-[12px] px-3 text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--glass-tile-hover)]"
        >
          <span className="inline-flex items-center gap-2.5">
            <GlobeIcon />
            <span>{dict.nav.languageRow}</span>
          </span>
          <span className="font-spec text-xs text-[var(--ink-muted)]">
            {locale === "en" ? "EN / ID" : "ID / EN"}
          </span>
        </Link>

        <Link
          href={localeHref(locale, "/license")}
          onClick={() => setPopoverOpen(false)}
          className="flex min-h-[42px] items-center gap-2.5 rounded-[12px] px-3 text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--glass-tile-hover)]"
        >
          <DocIcon />
          <span>{dict.nav.license}</span>
        </Link>
      </div>

      <div className="my-2.5 h-px bg-[var(--hairline)]" aria-hidden="true" />

      {/* Bottom 2 side-by-side pill CTAs */}
      <div className="grid grid-cols-2 gap-2 pt-0.5">
        <Link
          href={localeHref(locale, "/templates")}
          onClick={() => setPopoverOpen(false)}
          className="glass-tile inline-flex min-h-[42px] items-center justify-center rounded-full px-3 text-xs font-semibold text-[var(--ink)]"
        >
          {dict.nav.browseAllPill}
        </Link>
        <Link
          href={localeHref(locale, "/design-md")}
          onClick={() => setPopoverOpen(false)}
          className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[var(--primary-pill-bg)] px-3 text-xs font-semibold text-[var(--primary-pill-ink)] transition-colors hover:bg-[var(--primary-pill-bg-hover)]"
        >
          {dict.nav.mdPackPill}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop top-left brand identity (non-button, aligned with page container) */}
      <div className="pointer-events-none absolute inset-x-0 top-5 z-30 hidden md:block">
        <div className="mx-auto flex h-12 max-w-[1320px] items-center px-4 sm:px-6 lg:px-8">
          <Link
            href={homeHref}
            aria-label={dict.meta.siteName}
            className="pointer-events-auto inline-flex items-center gap-2.5 text-[var(--ink)] transition-opacity hover:opacity-80"
          >
            <BrandMark size={20} />
            <span className="font-display text-[15px] font-bold tracking-tight">
              Tastefile
            </span>
          </Link>
        </div>
      </div>

      {/* Desktop centered floating frosted-glass pill navbar + anchored popover */}
      <header className="pointer-events-none fixed inset-x-0 top-5 z-40 hidden justify-center px-4 md:flex">
        <div ref={desktopPopoverWrapRef} className="pointer-events-auto relative">
          <div className="glass-pill-nav flex items-center gap-1 rounded-full p-1.5">
            <nav className="flex items-center gap-0.5" aria-label="Main navigation">
              {navItems.map((item) => {
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex h-9 items-center rounded-full px-4 text-[13px] transition-colors ${
                      active
                        ? "bg-[var(--nav-active-bg)] font-semibold text-[var(--nav-active-ink)]"
                        : "font-medium text-[var(--nav-glass-ink)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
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

            <div className="flex items-center gap-0.5 pr-0.5">
              <button
                type="button"
                onClick={() => {
                  setPopoverOpen(false);
                  setCmdOpen(true);
                }}
                aria-label={`${dict.nav.search} (${dict.nav.searchShortcut})`}
                title={`${dict.nav.search} (${dict.nav.searchShortcut})`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--nav-glass-ink)] transition-colors hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
              >
                <SearchIcon size={16} />
              </button>

              <button
                ref={desktopTriggerRef}
                type="button"
                onClick={() => setPopoverOpen((prev) => !prev)}
                aria-expanded={popoverOpen}
                aria-haspopup="dialog"
                aria-label={popoverOpen ? dict.nav.menuClose : dict.nav.menuOpen}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                  popoverOpen
                    ? "bg-[var(--nav-active-bg)] text-[var(--nav-active-ink)]"
                    : "text-[var(--nav-glass-ink)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                }`}
              >
                {popoverOpen ? <CloseIcon size={16} /> : <MenuIcon size={17} />}
              </button>
            </div>
          </div>

          {popoverOpen && (
            <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[296px]">
              {renderPopoverCard()}
            </div>
          )}
        </div>
      </header>

      {/* Desktop top clearance on interior pages */}
      {!isHome && <div aria-hidden="true" className="hidden md:block md:h-20" />}

      {/* Mobile compact frosted top bar + popover */}
      <header
        ref={mobilePopoverWrapRef}
        className="sticky top-0 z-40 border-b border-[var(--hairline)] md:hidden"
        style={{
          backgroundColor: "var(--glass-pill-bg)",
          backdropFilter: "blur(24px) saturate(1.45)",
          WebkitBackdropFilter: "blur(24px) saturate(1.45)",
        }}
      >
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
            <button
              type="button"
              onClick={() => {
                setPopoverOpen(false);
                setCmdOpen(true);
              }}
              aria-label={dict.nav.search}
              className="glass-tile inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--ink)]"
            >
              <SearchIcon size={16} />
            </button>

            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setPopoverOpen((prev) => !prev)}
              aria-expanded={popoverOpen}
              aria-haspopup="dialog"
              aria-label={popoverOpen ? dict.nav.menuClose : dict.nav.menuOpen}
              className="glass-tile inline-flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[var(--ink)]"
            >
              {popoverOpen ? <CloseIcon size={16} /> : <MenuIcon size={16} />}
              <span>{dict.nav.menuLabel}</span>
            </button>
          </div>
        </div>

        {popoverOpen && (
          <div className="absolute right-3 top-[calc(100%+8px)] z-50 w-[min(320px,calc(100vw-24px))]">
            {renderPopoverCard()}
          </div>
        )}
      </header>

      {/* Mobile floating glass bottom dock */}
      <nav
        aria-label="Mobile quick dock"
        className="pointer-events-none fixed inset-x-3 bottom-3 z-40 md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="glass-pill-nav pointer-events-auto mx-auto grid max-w-md grid-cols-4 gap-1 rounded-full p-1.5">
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
            onClick={() => {
              setPopoverOpen(false);
              setCmdOpen(true);
            }}
            aria-label={dict.nav.search}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-2 text-xs font-medium text-[var(--nav-glass-ink)] transition-colors hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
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
