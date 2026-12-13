"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import {
  ACCENT_PRESETS,
  DEFAULT_REMIX_STATE,
  FONT_PAIRINGS,
  resolveRemixTokens,
  type RadiusPreset,
  type RemixState,
} from "@/lib/remix";
import {
  AGENT_FORMATS,
  TARGET_STACKS,
  compileDesignExport,
  compileSectionPrompt,
  truncateForProPreview,
  type AgentFormat,
  type TargetStack,
} from "@/lib/compiler";
import { useTastefileUi } from "@/components/layout/ThemeProvider";
import { DesignDnaXray } from "./DesignDnaXray";
import {
  BookmarkIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  ExpandIcon,
  ReplayIcon,
} from "@/components/ui/Icons";

interface DesignWorkbenchProps {
  design: DesignRecord;
  locale: Locale;
  dict: Dictionary;
}

type ViewportMode = "desktop" | "tablet" | "mobile";
type LowerTab = "export" | "dna" | "sections";

export function DesignWorkbench({ design, locale, dict }: DesignWorkbenchProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fullscreenIframeRef = useRef<HTMLIFrameElement>(null);

  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [fullscreen, setFullscreen] = useState(false);
  const [remix, setRemix] = useState<RemixState>(DEFAULT_REMIX_STATE);
  const [format, setFormat] = useState<AgentFormat>("design-md");
  const [stack, setStack] = useState<TargetStack>("nextjs-tailwind");
  const [activeTab, setActiveTab] = useState<LowerTab>("export");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadingHtml, setDownloadingHtml] = useState(false);

  const { bookmarks, toggleBookmark } = useTastefileUi();
  const isSaved = bookmarks.includes(design.meta.slug);
  const isPro = design.meta.tier === "pro";

  const resolved = useMemo(
    () => resolveRemixTokens(design.tokens, remix, design.meta.title),
    [design.meta.title, design.tokens, remix]
  );

  const compiled = useMemo(
    () => compileDesignExport(design, format, stack, remix),
    [design, format, stack, remix]
  );

  const visibleOutput = isPro
    ? truncateForProPreview(compiled.content)
    : compiled.content;

  const pushRemixToIframe = useCallback(
    (frame: HTMLIFrameElement | null) => {
      if (!frame?.contentWindow) return;
      frame.contentWindow.postMessage(
        {
          type: "TASTEFILE_REMIX",
          payload: resolved,
        },
        "*"
      );
    },
    [resolved]
  );

  useEffect(() => {
    pushRemixToIframe(iframeRef.current);
    if (fullscreen) {
      pushRemixToIframe(fullscreenIframeRef.current);
    }
  }, [pushRemixToIframe, fullscreen]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  const handleReplay = () => {
    iframeRef.current?.contentWindow?.postMessage({ type: "TASTEFILE_REPLAY" }, "*");
    fullscreenIframeRef.current?.contentWindow?.postMessage(
      { type: "TASTEFILE_REPLAY" },
      "*"
    );
  };

  const copyText = (id: string, text: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const triggerDownload = (filename: string, content: string, mime = "text/plain;charset=utf-8") => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSourceHtml = async () => {
    if (isPro) return;
    setDownloadingHtml(true);
    try {
      const res = await fetch(`/api/designs/${design.meta.slug}/export`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "source-html", remix }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.content) {
          triggerDownload(data.filename, data.content, "text/html;charset=utf-8");
        }
      }
    } finally {
      setDownloadingHtml(false);
    }
  };

  const handleShareUrl = () => {
    if (typeof window !== "undefined") {
      copyText("share-url", window.location.href);
    }
  };

  const viewportWidthClass =
    viewport === "mobile"
      ? "max-w-[390px]"
      : viewport === "tablet"
        ? "max-w-[768px]"
        : "max-w-full";

  const cliCommand = `npx tastefile add ${design.meta.slug} --format ${format} --stack ${stack}`;
  const previewSrc = `/api/designs/${design.meta.slug}/preview`;
  const categoryLabel =
    dict.catalog.categories[design.meta.category] ?? design.meta.category;

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="space-y-4 border-b border-[var(--border)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={localeHref(locale, "/templates")}
            className="font-spec text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            &larr; {dict.detail.backToCatalog}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleBookmark(design.meta.slug)}
              aria-pressed={isSaved}
              className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 text-xs font-medium ${
                isSaved
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
              }`}
            >
              <BookmarkIcon filled={isSaved} size={14} />
              <span>{isSaved ? dict.detail.bookmarkSaved : dict.detail.bookmarkSave}</span>
            </button>

            <button
              type="button"
              onClick={handleShareUrl}
              className="inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)]"
            >
              {copiedId === "share-url" ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              <span>
                {copiedId === "share-url" ? dict.detail.urlCopied : dict.detail.shareLink}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
                {design.meta.title}
              </h1>
              <span
                className={`font-spec border px-2 py-0.5 text-xs uppercase ${
                  isPro
                    ? "border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--ink)]"
                    : "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                }`}
              >
                {design.meta.tier}
              </span>
            </div>
            <p className="max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
              {design.meta.tagline[locale]}
            </p>
          </div>

          <div className="font-spec text-xs text-[var(--ink-muted)]">
            {categoryLabel} · {design.meta.vibe} · {design.meta.niche[locale]}
          </div>
        </div>

        <p className="font-spec text-xs text-[var(--ink-muted)]">
          {isPro ? dict.detail.tierProNote : dict.detail.tierFreeNote}
        </p>
      </div>

      {/* Main Stage: Live Sandbox + Live Brand Remix Panel */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        {/* Live Interactive Sandbox */}
        <div className="border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2.5">
            <div className="flex items-center gap-1" role="group" aria-label="Viewport size">
              {(["desktop", "tablet", "mobile"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={viewport === mode}
                  onClick={() => setViewport(mode)}
                  className={`font-spec min-h-[36px] border px-2.5 text-xs ${
                    viewport === mode
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                  }`}
                >
                  {mode === "desktop"
                    ? dict.detail.viewportDesktop
                    : mode === "tablet"
                      ? dict.detail.viewportTablet
                      : dict.detail.viewportMobile}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleReplay}
                className="font-spec inline-flex min-h-[36px] items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs text-[var(--ink)] hover:border-[var(--ink)]"
              >
                <ReplayIcon size={14} />
                <span>{dict.detail.replayMotion}</span>
              </button>
              <button
                type="button"
                onClick={() => setFullscreen(true)}
                className="font-spec inline-flex min-h-[36px] items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs text-[var(--ink)] hover:border-[var(--ink)]"
              >
                <ExpandIcon size={14} />
                <span className="hidden sm:inline">{dict.detail.fullscreen}</span>
              </button>
            </div>
          </div>

          <div className="flex justify-center bg-[var(--surface-subtle)]/60 p-2 sm:p-4">
            <div
              className={`w-full overflow-hidden border border-[var(--border)] bg-white transition-[max-width] duration-200 ${viewportWidthClass}`}
            >
              <iframe
                ref={iframeRef}
                src={previewSrc}
                title={`${design.meta.title} live interactive preview`}
                sandbox="allow-scripts"
                width={1280}
                height={620}
                onLoad={() => pushRemixToIframe(iframeRef.current)}
                className="block h-[560px] w-full border-0 sm:h-[620px]"
              />
            </div>
          </div>
        </div>

        {/* Live Brand Remix Panel */}
        <aside className="space-y-5 border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] pb-3">
            <div>
              <h2 className="text-base font-semibold text-[var(--ink)]">
                {dict.detail.remixTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                {dict.detail.remixSubtitle}
              </p>
            </div>
            {resolved.isCustomized && (
              <button
                type="button"
                onClick={() => setRemix(DEFAULT_REMIX_STATE)}
                className="font-spec shrink-0 text-[11px] text-[var(--accent)] underline underline-offset-4"
              >
                {dict.detail.remixReset}
              </button>
            )}
          </div>

          {/* Brand Name Injection */}
          <div className="space-y-1.5">
            <label
              htmlFor="remix-brand-input"
              className="font-spec block text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
            >
              {dict.detail.remixBrandLabel}
            </label>
            <input
              id="remix-brand-input"
              type="text"
              value={remix.brandName}
              onChange={(e) =>
                setRemix((prev) => ({ ...prev, brandName: e.target.value }))
              }
              placeholder={dict.detail.remixBrandPlaceholder}
              className="min-h-[40px] w-full border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          {/* Accent Presets + Custom Color */}
          <div className="space-y-2">
            <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              {dict.detail.remixPresetLabel}
            </div>
            <div className="flex flex-wrap gap-2">
              {ACCENT_PRESETS.map((preset) => {
                const active = remix.accentHex === preset.hex;
                const swatchBg = preset.hex || design.tokens.colors.accent;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setRemix((prev) => ({ ...prev, accentHex: preset.hex }))
                    }
                    className={`inline-flex min-h-[34px] items-center gap-1.5 border px-2.5 text-xs ${
                      active
                        ? "border-[var(--ink)] bg-[var(--surface-subtle)] font-semibold text-[var(--ink)]"
                        : "border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--ink)]"
                    }`}
                  >
                    <span
                      className="h-3 w-3 border border-[var(--border-strong)]"
                      style={{ backgroundColor: swatchBg }}
                    />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <label htmlFor="remix-color-picker" className="font-spec text-[11px] text-[var(--ink-muted)]">
                {dict.detail.remixCustomAccent}
              </label>
              <input
                id="remix-color-picker"
                type="color"
                value={resolved.colors.accent}
                onChange={(e) =>
                  setRemix((prev) => ({ ...prev, accentHex: e.target.value }))
                }
                className="h-8 w-10 border border-[var(--border)] bg-transparent p-0.5"
              />
              <span className="font-spec text-xs text-[var(--ink)]">
                {resolved.colors.accent}
              </span>
            </div>
          </div>

          {/* Typography Pairing */}
          <div className="space-y-1.5">
            <label
              htmlFor="remix-font-select"
              className="font-spec block text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
            >
              {dict.detail.remixFontLabel}
            </label>
            <select
              id="remix-font-select"
              value={remix.fontPairingId}
              onChange={(e) =>
                setRemix((prev) => ({ ...prev, fontPairingId: e.target.value }))
              }
              className="min-h-[40px] w-full border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
            >
              {FONT_PAIRINGS.map((fp) => (
                <option key={fp.id} value={fp.id}>
                  {fp.label}
                </option>
              ))}
            </select>
          </div>

          {/* Corner Geometry */}
          <div className="space-y-1.5">
            <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              {dict.detail.remixRadiusLabel}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(["original", "sharp", "balanced", "soft"] as const).map((rad) => {
                const label =
                  rad === "original"
                    ? "Spec"
                    : rad === "sharp"
                      ? dict.detail.remixRadiusSharp
                      : rad === "balanced"
                        ? dict.detail.remixRadiusBalanced
                        : dict.detail.remixRadiusSoft;
                return (
                  <button
                    key={rad}
                    type="button"
                    aria-pressed={remix.radiusPreset === rad}
                    onClick={() =>
                      setRemix((prev) => ({
                        ...prev,
                        radiusPreset: rad as RadiusPreset | "original",
                      }))
                    }
                    className={`min-h-[36px] border text-xs ${
                      remix.radiusPreset === rad
                        ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--ink)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Surface Polarity */}
          <div className="space-y-1.5">
            <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              {dict.detail.remixModeLabel}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(["default", "inverted"] as const).map((pol) => (
                <button
                  key={pol}
                  type="button"
                  aria-pressed={remix.polarity === pol}
                  onClick={() => setRemix((prev) => ({ ...prev, polarity: pol }))}
                  className={`min-h-[38px] border text-xs ${
                    remix.polarity === pol
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--ink)]"
                  }`}
                >
                  {pol === "default"
                    ? dict.detail.remixModeDefault
                    : dict.detail.remixModeInvert}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Lower Workbench Tabs: Export | Design DNA X-Ray | Section Breakdown */}
      <section className="space-y-6">
        <div
          className="flex flex-wrap gap-2 border-b border-[var(--border)]"
          role="tablist"
          aria-label="Design details"
        >
          {(
            [
              { id: "export", label: dict.detail.tabs.export },
              { id: "dna", label: dict.detail.tabs.dna },
              {
                id: "sections",
                label: `${dict.detail.tabs.sections} (${design.sections.length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] border-b-2 px-4 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "border-[var(--accent)] text-[var(--ink)]"
                  : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Multi-Agent Export Engine */}
        {activeTab === "export" && (
          <div className="space-y-5 border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="grid gap-4 lg:grid-cols-[1fr_260px] lg:items-end">
              <div className="space-y-2">
                <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  {dict.detail.exportAgentLabel}
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={dict.detail.exportAgentLabel}>
                  {AGENT_FORMATS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={format === f.id}
                      onClick={() => setFormat(f.id)}
                      className={`font-spec min-h-[38px] border px-3 text-xs ${
                        format === f.id
                          ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="export-stack-select"
                  className="font-spec block text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
                >
                  {dict.detail.exportStackLabel}
                </label>
                <select
                  id="export-stack-select"
                  value={stack}
                  onChange={(e) => setStack(e.target.value as TargetStack)}
                  className="min-h-[38px] w-full border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
                >
                  {TARGET_STACKS.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 border-y border-[var(--border)] py-4">
              {!isPro ? (
                <>
                  <button
                    type="button"
                    onClick={() => copyText("compiled-main", compiled.content)}
                    className="inline-flex min-h-[42px] items-center gap-2 bg-[var(--accent-btn)] px-5 text-xs font-semibold text-[var(--accent-btn-ink)] hover:bg-[var(--accent-btn-hover)]"
                  >
                    {copiedId === "compiled-main" ? (
                      <CheckIcon size={15} />
                    ) : (
                      <CopyIcon size={15} />
                    )}
                    <span>
                      {copiedId === "compiled-main"
                        ? dict.catalog.copied
                        : `${dict.detail.copyOutput} (${compiled.filename})`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerDownload(compiled.filename, compiled.content)}
                    className="inline-flex min-h-[42px] items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg)] px-4 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                  >
                    <DownloadIcon size={15} />
                    <span>
                      {dict.detail.downloadFile} ({compiled.filename})
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={downloadingHtml}
                    onClick={handleDownloadSourceHtml}
                    className="inline-flex min-h-[42px] items-center gap-2 border border-[var(--border)] bg-[var(--bg)] px-4 text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                  >
                    <DownloadIcon size={15} />
                    <span>{dict.detail.downloadSource}</span>
                  </button>
                </>
              ) : (
                <Link
                  href={localeHref(locale, "/pricing")}
                  className="inline-flex min-h-[42px] items-center bg-[var(--accent-btn)] px-5 text-xs font-semibold text-[var(--accent-btn-ink)] hover:bg-[var(--accent-btn-hover)]"
                >
                  {dict.detail.proGateCta}
                </Link>
              )}
            </div>

            {/* Compiled Code Preview */}
            <div className="relative">
              <pre className="font-spec max-h-[420px] overflow-auto border border-[var(--border)] bg-[var(--bg)] p-4 text-xs leading-relaxed text-[var(--ink)]">
                {visibleOutput}
              </pre>

              {isPro && (
                <div className="mt-4 border border-[var(--accent)] bg-[var(--accent-soft)] p-5">
                  <div className="text-sm font-semibold text-[var(--accent-ink)]">
                    {dict.detail.proGateTitle}
                  </div>
                  <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--ink)]">
                    {dict.detail.proGateBody}
                  </p>
                  <div className="mt-4">
                    <Link
                      href={localeHref(locale, "/pricing")}
                      className="inline-flex min-h-[40px] items-center bg-[var(--accent-btn)] px-4 text-xs font-semibold text-[var(--accent-btn-ink)] hover:bg-[var(--accent-btn-hover)]"
                    >
                      {dict.detail.proGateCta}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* CLI Command Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3">
              <div className="min-w-0 space-y-0.5">
                <div className="font-spec text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  {dict.detail.cliLabel}
                </div>
                <code className="font-spec block truncate text-xs text-[var(--ink)]">
                  {cliCommand}
                </code>
              </div>
              <button
                type="button"
                onClick={() => copyText("cli-cmd", cliCommand)}
                className="font-spec inline-flex min-h-[34px] items-center gap-1.5 border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)] hover:border-[var(--ink)]"
              >
                {copiedId === "cli-cmd" ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                <span>{copiedId === "cli-cmd" ? dict.catalog.copied : "Copy"}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: Design DNA X-Ray */}
        {activeTab === "dna" && (
          <DesignDnaXray design={design} resolved={resolved} dict={dict} />
        )}

        {/* TAB 3: Section Breakdown */}
        {activeTab === "sections" && (
          <div className="space-y-4">
            <p className="text-sm text-[var(--ink-muted)]">
              {dict.detail.sectionsSubtitle}
            </p>
            <div className="grid gap-4 lg:grid-cols-2">
              {design.sections.map((section) => {
                const compiledSection = compileSectionPrompt(
                  design,
                  section.content,
                  stack,
                  remix
                );
                const copyKey = `sec-${section.id}`;
                return (
                  <div
                    key={section.id}
                    className="flex flex-col justify-between gap-4 border border-[var(--border)] bg-[var(--surface)] p-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-semibold text-[var(--ink)]">
                          {section.label}
                        </h3>
                        {!isPro ? (
                          <button
                            type="button"
                            onClick={() => copyText(copyKey, compiledSection)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 border border-[var(--ink)] bg-[var(--ink)] px-3 text-xs font-medium text-[var(--bg)]"
                          >
                            {copiedId === copyKey ? (
                              <CheckIcon size={13} />
                            ) : (
                              <CopyIcon size={13} />
                            )}
                            <span>
                              {copiedId === copyKey
                                ? dict.catalog.copied
                                : dict.detail.copySection}
                            </span>
                          </button>
                        ) : (
                          <Link
                            href={localeHref(locale, "/pricing")}
                            className="font-spec border border-[var(--border-strong)] px-2.5 py-1 text-[11px] text-[var(--ink)] hover:border-[var(--ink)]"
                          >
                            Pro
                          </Link>
                        )}
                      </div>
                      <pre className="font-spec max-h-52 overflow-auto border border-[var(--border)] bg-[var(--bg)] p-3 text-xs leading-relaxed text-[var(--ink-muted)]">
                        {isPro
                          ? truncateForProPreview(compiledSection)
                          : compiledSection}
                      </pre>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Fullscreen Sandbox Modal */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)]"
          role="dialog"
          aria-modal="true"
          aria-label={`${design.meta.title} fullscreen preview`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
            <span className="text-sm font-semibold text-[var(--ink)]">
              {resolved.brandName} ({design.meta.title})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReplay}
                className="font-spec inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--border)] px-3 text-xs text-[var(--ink)]"
              >
                <ReplayIcon size={14} />
                <span>{dict.detail.replayMotion}</span>
              </button>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                className="inline-flex min-h-[38px] items-center gap-1.5 bg-[var(--ink)] px-3.5 text-xs font-semibold text-[var(--bg)]"
              >
                <CloseIcon size={14} />
                <span>{dict.detail.exitFullscreen}</span>
              </button>
            </div>
          </div>
          <iframe
            ref={fullscreenIframeRef}
            src={previewSrc}
            title={`${design.meta.title} fullscreen sandbox`}
            sandbox="allow-scripts"
            width={1440}
            height={900}
            onLoad={() => pushRemixToIframe(fullscreenIframeRef.current)}
            className="h-full w-full flex-1 border-0 bg-white"
          />
        </div>
      )}
    </div>
  );
}
