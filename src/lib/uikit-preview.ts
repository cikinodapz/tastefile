import type { DesignRecord } from "./registry/schema";
import type { ResolvedRemix } from "./remix";
import {
  contrastRatio,
  hexToRgb,
  normalizeHex,
  pickReadableInk,
  relativeLuminance,
  suggestAccessibleAccent,
} from "./contrast";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeCssValue(value: string): string {
  return value.replace(/[;{}<>]/g, "").trim();
}

function mixHex(fgHex: string, bgHex: string, fgWeight: number): string {
  const [r1, g1, b1] = hexToRgb(fgHex);
  const [r2, g2, b2] = hexToRgb(bgHex);
  const w = Math.max(0, Math.min(1, fgWeight));
  const toByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, "0");
  return `#${toByte(r1 * w + r2 * (1 - w))}${toByte(g1 * w + g2 * (1 - w))}${toByte(b1 * w + b2 * (1 - w))}`;
}

interface SemanticStatusTokens {
  isDark: boolean;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  dangerInk: string;
  info: string;
  infoSoft: string;
  accentSoft: string;
  accentHover: string;
  surfaceHover: string;
  focusRing: string;
}

function computeSemanticTokens(resolved: ResolvedRemix): SemanticStatusTokens {
  const bg = normalizeHex(resolved.colors.bg);
  const surface = normalizeHex(resolved.colors.surface);
  const ink = normalizeHex(resolved.colors.ink);
  const accent = normalizeHex(resolved.colors.accent);

  const bgLum = relativeLuminance(bg);
  const surfLum = relativeLuminance(surface);
  const isDark = bgLum < 0.2;
  const limitingBg = isDark
    ? surfLum >= bgLum
      ? surface
      : bg
    : surfLum <= bgLum
      ? surface
      : bg;

  const ensureStatus = (seed: string) => {
    let fg = suggestAccessibleAccent(seed, limitingBg, 4.6);
    const soft = mixHex(fg, surface, isDark ? 0.16 : 0.1);
    if (contrastRatio(fg, soft) < 4.5) {
      fg = suggestAccessibleAccent(fg, soft, 4.6);
    }
    return { fg, soft };
  };

  const success = ensureStatus(isDark ? "#4ade80" : "#166534");
  const warning = ensureStatus(isDark ? "#fbbf24" : "#92400e");
  const danger = ensureStatus(isDark ? "#f87171" : "#991b1b");
  const info = ensureStatus(isDark ? "#60a5fa" : "#1e40af");

  const focusRing =
    contrastRatio(accent, limitingBg) >= 3
      ? accent
      : suggestAccessibleAccent(accent, limitingBg, 3.1);

  return {
    isDark,
    success: success.fg,
    successSoft: success.soft,
    warning: warning.fg,
    warningSoft: warning.soft,
    danger: danger.fg,
    dangerSoft: danger.soft,
    dangerInk: pickReadableInk(danger.fg),
    info: info.fg,
    infoSoft: info.soft,
    accentSoft: mixHex(accent, surface, isDark ? 0.18 : 0.11),
    accentHover: mixHex(accent, isDark ? "#ffffff" : "#000000", 0.14),
    surfaceHover: mixHex(ink, surface, isDark ? 0.08 : 0.04),
    focusRing,
  };
}

export function buildUiKitPreviewHtml(
  design: DesignRecord,
  resolved: ResolvedRemix
): string {
  const sem = computeSemanticTokens(resolved);
  const brandEscaped = escapeHtml(resolved.brandName);
  const titleEscaped = escapeHtml(design.meta.title);
  const fontQuery = resolved.googleFontsQuery?.trim() ?? "";
  const fontHref = fontQuery
    ? `https://fonts.googleapis.com/css2?${escapeHtml(fontQuery)}&display=swap`
    : "";

  const displayFont = sanitizeCssValue(resolved.displayFont);
  const bodyFont = sanitizeCssValue(resolved.bodyFont);
  const monoFont = sanitizeCssValue(resolved.monoFont);
  const radius = sanitizeCssValue(resolved.radius || "8px");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${brandEscaped} | UI Kit View</title>
  <link id="tf-google-font" rel="stylesheet" href="${fontHref}" />
  <style>
    :root {
      --tf-bg: ${normalizeHex(resolved.colors.bg)};
      --tf-surface: ${normalizeHex(resolved.colors.surface)};
      --tf-ink: ${normalizeHex(resolved.colors.ink)};
      --tf-muted: ${normalizeHex(resolved.colors.muted)};
      --tf-accent: ${normalizeHex(resolved.colors.accent)};
      --tf-accent-ink: ${normalizeHex(resolved.colors.accentInk)};
      --tf-border: ${normalizeHex(resolved.colors.border)};
      --tf-radius: ${radius};
      --tf-font-display: ${displayFont};
      --tf-font-body: ${bodyFont};
      --tf-font-mono: ${monoFont};
      --tf-success: ${sem.success};
      --tf-success-soft: ${sem.successSoft};
      --tf-warning: ${sem.warning};
      --tf-warning-soft: ${sem.warningSoft};
      --tf-danger: ${sem.danger};
      --tf-danger-soft: ${sem.dangerSoft};
      --tf-danger-ink: ${sem.dangerInk};
      --tf-info: ${sem.info};
      --tf-info-soft: ${sem.infoSoft};
      --tf-accent-soft: ${sem.accentSoft};
      --tf-accent-hover: ${sem.accentHover};
      --tf-surface-hover: ${sem.surfaceHover};
      --tf-focus-ring: ${sem.focusRing};
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: var(--tf-bg);
      color: var(--tf-ink);
      font-family: var(--tf-font-body);
      font-size: 15px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    a, button, input, select, textarea, [tabindex] {
      font-family: inherit;
    }

    :focus-visible {
      outline: 2px solid var(--tf-focus-ring);
      outline-offset: 2px;
    }

    .kit-shell {
      max-width: 1120px;
      margin: 0 auto;
      padding: 20px 16px 40px;
    }

    @media (min-width: 768px) {
      .kit-shell {
        padding: 28px 28px 52px;
      }
    }

    .kit-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 18px;
      margin-bottom: 22px;
      border-bottom: 1px solid var(--tf-border);
    }

    .kit-title-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }

    .kit-kicker {
      font-family: var(--tf-font-mono);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--tf-muted);
    }

    .kit-h1 {
      margin: 0;
      font-family: var(--tf-font-display);
      font-size: clamp(1.35rem, 2.5vw, 1.85rem);
      line-height: 1.15;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--tf-ink);
    }

    .kit-token-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .kit-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 30px;
      padding: 4px 10px;
      border-radius: calc(var(--tf-radius) * 0.75);
      border: 1px solid var(--tf-border);
      background: var(--tf-surface);
      font-family: var(--tf-font-mono);
      font-size: 11px;
      color: var(--tf-muted);
      white-space: nowrap;
    }

    .kit-swatch {
      width: 10px;
      height: 10px;
      border-radius: 3px;
      background: var(--tf-accent);
      border: 1px solid var(--tf-border);
      flex-shrink: 0;
    }

    .kit-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 18px;
    }

    @media (min-width: 860px) {
      .kit-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 20px;
      }
    }

    .kit-card {
      background: var(--tf-surface);
      border: 1px solid var(--tf-border);
      border-radius: var(--tf-radius);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-width: 0;
    }

    .kit-card-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--tf-border);
    }

    .kit-card-title {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: var(--tf-ink);
    }

    .kit-card-index {
      font-family: var(--tf-font-mono);
      font-size: 11px;
      color: var(--tf-muted);
    }

    /* 1. Buttons & Actions */
    .btn-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      padding: 0 16px;
      border-radius: var(--tf-radius);
      border: 1px solid transparent;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 140ms ease, border-color 140ms ease, opacity 140ms ease;
      text-decoration: none;
    }

    .btn-primary {
      background: var(--tf-accent);
      color: var(--tf-accent-ink);
      border-color: var(--tf-accent);
    }
    .btn-primary:hover:not(:disabled) {
      background: var(--tf-accent-hover);
      border-color: var(--tf-accent-hover);
    }

    .btn-secondary {
      background: var(--tf-bg);
      color: var(--tf-ink);
      border-color: var(--tf-border);
    }
    .btn-secondary:hover:not(:disabled) {
      background: var(--tf-surface-hover);
    }

    .btn-ghost {
      background: transparent;
      color: var(--tf-ink);
      border-color: transparent;
    }
    .btn-ghost:hover:not(:disabled) {
      background: var(--tf-surface-hover);
      border-color: var(--tf-border);
    }

    .btn-destructive {
      background: var(--tf-danger-soft);
      color: var(--tf-danger);
      border-color: var(--tf-danger);
    }
    .btn-destructive:hover:not(:disabled) {
      background: var(--tf-danger);
      color: var(--tf-danger-ink);
    }

    .btn:disabled {
      opacity: 0.48;
      cursor: not-allowed;
    }

    .spinner {
      width: 14px;
      height: 14px;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: 999px;
      animation: spin 700ms linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .status-note {
      margin: 0;
      font-family: var(--tf-font-mono);
      font-size: 12px;
      color: var(--tf-muted);
      padding: 8px 10px;
      border-radius: calc(var(--tf-radius) * 0.75);
      background: var(--tf-bg);
      border: 1px solid var(--tf-border);
    }

    /* 2. Form Inputs & Validation */
    .form-grid {
      display: grid;
      gap: 12px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .field-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--tf-ink);
    }

    .field-control {
      min-height: 44px;
      width: 100%;
      padding: 8px 12px;
      border-radius: var(--tf-radius);
      border: 1px solid var(--tf-border);
      background: var(--tf-bg);
      color: var(--tf-ink);
      font-size: 14px;
    }

    .field-control[aria-invalid="true"] {
      border-color: var(--tf-danger);
    }

    .field-help {
      margin: 0;
      font-size: 12px;
      line-height: 1.4;
      color: var(--tf-muted);
    }
    .field-help.valid {
      color: var(--tf-success);
    }
    .field-help.error {
      color: var(--tf-danger);
    }

    .check-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-top: 4px;
    }

    .check-label {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      min-height: 44px;
      font-size: 13px;
      color: var(--tf-ink);
      cursor: pointer;
    }

    .check-label input[type="checkbox"] {
      width: 18px;
      height: 18px;
      accent-color: var(--tf-accent);
      cursor: pointer;
    }

    .switch-btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      min-height: 44px;
      padding: 4px 10px 4px 6px;
      border-radius: 999px;
      border: 1px solid var(--tf-border);
      background: var(--tf-bg);
      color: var(--tf-ink);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
    }

    .switch-track {
      position: relative;
      width: 34px;
      height: 20px;
      border-radius: 999px;
      background: var(--tf-border);
      transition: background-color 140ms ease;
      flex-shrink: 0;
    }

    .switch-btn[aria-checked="true"] .switch-track {
      background: var(--tf-accent);
    }

    .switch-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 16px;
      height: 16px;
      border-radius: 999px;
      background: var(--tf-surface);
      transition: transform 140ms ease;
    }

    .switch-btn[aria-checked="true"] .switch-thumb {
      transform: translateX(14px);
      background: var(--tf-accent-ink);
    }

    /* 3. Cards & Semantic Badges */
    .panel-preview {
      border: 1px solid var(--tf-border);
      border-radius: var(--tf-radius);
      background: var(--tf-bg);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .panel-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .panel-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--tf-ink);
    }

    .badge-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      font-family: var(--tf-font-mono);
      font-size: 11px;
      font-weight: 600;
      line-height: 1.3;
      border: 1px solid transparent;
    }

    .badge-dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: currentColor;
      flex-shrink: 0;
    }

    .badge-success {
      background: var(--tf-success-soft);
      color: var(--tf-success);
      border-color: var(--tf-success);
    }
    .badge-warning {
      background: var(--tf-warning-soft);
      color: var(--tf-warning);
      border-color: var(--tf-warning);
    }
    .badge-danger {
      background: var(--tf-danger-soft);
      color: var(--tf-danger);
      border-color: var(--tf-danger);
    }
    .badge-info {
      background: var(--tf-info-soft);
      color: var(--tf-info);
      border-color: var(--tf-info);
    }

    .kv-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      padding-top: 8px;
      border-top: 1px solid var(--tf-border);
    }

    @media (max-width: 520px) {
      .kv-grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    .kv-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .kv-label {
      font-family: var(--tf-font-mono);
      font-size: 10px;
      text-transform: uppercase;
      color: var(--tf-muted);
    }

    .kv-val {
      font-family: var(--tf-font-mono);
      font-size: 12px;
      color: var(--tf-ink);
    }

    /* 4. Data Table */
    .table-wrap {
      width: 100%;
      max-width: 100%;
      overflow-x: auto;
      border: 1px solid var(--tf-border);
      border-radius: calc(var(--tf-radius) * 0.9);
      background: var(--tf-bg);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 13px;
      min-width: 440px;
    }

    th, td {
      padding: 10px 12px;
      border-bottom: 1px solid var(--tf-border);
      vertical-align: middle;
    }

    th {
      font-family: var(--tf-font-mono);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--tf-muted);
      background: var(--tf-surface);
    }

    tbody tr {
      cursor: pointer;
      transition: background-color 120ms ease;
    }

    tbody tr:last-child td {
      border-bottom: 0;
    }

    tbody tr:hover {
      background: var(--tf-surface-hover);
    }

    tbody tr[aria-selected="true"] {
      background: var(--tf-accent-soft);
    }

    .row-check-cell {
      width: 44px;
      text-align: center;
    }

    .row-check-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 36px;
      min-height: 36px;
      border-radius: 6px;
      border: 1px solid var(--tf-border);
      background: var(--tf-surface);
      color: var(--tf-ink);
      font-family: var(--tf-font-mono);
      font-size: 12px;
      cursor: pointer;
    }

    @media (max-width: 767px) {
      .row-check-btn {
        min-width: 44px;
        min-height: 44px;
      }
    }

    tbody tr[aria-selected="true"] .row-check-btn {
      background: var(--tf-accent);
      border-color: var(--tf-accent);
      color: var(--tf-accent-ink);
    }

    /* 5. Tabs, Alert Banner & Modal */
    .tablist {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 4px;
      padding: 4px;
      border-radius: var(--tf-radius);
      border: 1px solid var(--tf-border);
      background: var(--tf-bg);
      align-self: flex-start;
    }

    .tab-btn {
      min-height: 44px;
      padding: 0 14px;
      border-radius: calc(var(--tf-radius) * 0.75);
      border: 0;
      background: transparent;
      color: var(--tf-muted);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }

    .tab-btn[aria-selected="true"] {
      background: var(--tf-accent);
      color: var(--tf-accent-ink);
      font-weight: 600;
    }

    .tabpanel {
      padding: 12px;
      border-radius: calc(var(--tf-radius) * 0.9);
      border: 1px solid var(--tf-border);
      background: var(--tf-bg);
      font-size: 13px;
      color: var(--tf-ink);
    }

    .alert-banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      border-radius: calc(var(--tf-radius) * 0.9);
      background: var(--tf-warning-soft);
      color: var(--tf-warning);
      border: 1px solid var(--tf-warning);
      font-size: 13px;
      font-weight: 500;
    }

    .alert-dismiss {
      min-height: 44px;
      padding: 0 12px;
      border-radius: calc(var(--tf-radius) * 0.75);
      border: 1px solid var(--tf-warning);
      background: transparent;
      color: var(--tf-warning);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    /* 6. Empty & Loading States */
    .empty-card {
      border: 1px dashed var(--tf-border);
      border-radius: var(--tf-radius);
      background: var(--tf-bg);
      padding: 18px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }

    .empty-title {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      color: var(--tf-ink);
    }

    .empty-desc {
      margin: 0;
      font-size: 13px;
      color: var(--tf-muted);
    }

    .skeleton-card {
      border: 1px solid var(--tf-border);
      border-radius: var(--tf-radius);
      background: var(--tf-bg);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .skeleton-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .skeleton-avatar {
      width: 34px;
      height: 34px;
      border-radius: var(--tf-radius);
      background: var(--tf-surface-hover);
      border: 1px solid var(--tf-border);
      flex-shrink: 0;
    }

    .skeleton-lines {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .skeleton-bar {
      height: 10px;
      border-radius: 999px;
      background: var(--tf-surface-hover);
      border: 1px solid var(--tf-border);
      animation: pulse 1.6s ease-in-out infinite;
    }

    .skeleton-bar.short {
      width: 58%;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.48; }
    }

    /* Modal Dialog */
    .modal-backdrop[hidden] {
      display: none;
    }

    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 50;
      background: rgba(15, 17, 21, 0.62);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }

    .modal-panel {
      width: 100%;
      max-width: 440px;
      background: var(--tf-surface);
      border: 1px solid var(--tf-border);
      border-radius: var(--tf-radius);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28);
    }

    .modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .modal-title {
      margin: 0;
      font-family: var(--tf-font-display);
      font-size: 18px;
      font-weight: 700;
      color: var(--tf-ink);
    }

    .modal-body {
      margin: 0;
      font-size: 13px;
      line-height: 1.55;
      color: var(--tf-muted);
    }

    .modal-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 10px;
      padding-top: 6px;
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
    }
  </style>
</head>
<body>
  <main class="kit-shell">
    <header class="kit-header">
      <div class="kit-title-group">
        <span class="kit-kicker">Universal UI Kit Sandbox (${titleEscaped})</span>
        <h1 class="kit-h1"><span data-tf-brand>${brandEscaped}</span> Component Primitives</h1>
      </div>
      <div class="kit-token-bar" aria-label="Active Design Tokens">
        <span class="kit-chip">
          <span class="kit-swatch" aria-hidden="true"></span>
          <span id="readout-accent">${normalizeHex(resolved.colors.accent)}</span>
        </span>
        <span class="kit-chip" id="readout-polarity">${sem.isDark ? "Dark" : "Light"}</span>
        <span class="kit-chip" id="readout-radius">radius ${escapeHtml(radius)}</span>
      </div>
    </header>

    <div class="kit-grid">
      <!-- 1. Buttons & Actions -->
      <section class="kit-card" aria-labelledby="sec-buttons">
        <div class="kit-card-head">
          <h2 class="kit-card-title" id="sec-buttons">Buttons &amp; Actions</h2>
          <span class="kit-card-index">01 / ACTIONS</span>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" data-kit-action="Primary action">Primary</button>
          <button type="button" class="btn btn-secondary" data-kit-action="Secondary action">Secondary</button>
          <button type="button" class="btn btn-ghost" data-kit-action="Ghost action">Ghost</button>
          <button type="button" class="btn btn-destructive" data-kit-action="Destructive action">Destructive</button>
          <button type="button" class="btn btn-secondary" disabled>Disabled</button>
          <button type="button" class="btn btn-primary" id="btn-loading-demo" aria-busy="false">
            <span class="spinner" id="btn-loading-spinner" hidden aria-hidden="true"></span>
            <span id="btn-loading-label">Save Changes</span>
          </button>
        </div>
        <p class="status-note" id="btn-status-note" aria-live="polite">Click any action button or toggle the loading state.</p>
      </section>

      <!-- 2. Form Inputs & Validation -->
      <section class="kit-card" aria-labelledby="sec-forms">
        <div class="kit-card-head">
          <h2 class="kit-card-title" id="sec-forms">Form Inputs &amp; Validation</h2>
          <span class="kit-card-index">02 / FORMS</span>
        </div>
        <div class="form-grid">
          <div class="field">
            <label class="field-label" for="kit-slug">Workspace Slug</label>
            <input id="kit-slug" class="field-control" type="text" value="acme-core" aria-invalid="false" aria-describedby="kit-slug-help" />
            <p id="kit-slug-help" class="field-help valid">Valid slug: available on your organization domain.</p>
          </div>
          <div class="field">
            <label class="field-label" for="kit-retention">Audit Log Retention</label>
            <select id="kit-retention" class="field-control">
              <option value="30d">30 days (Standard)</option>
              <option value="90d">90 days (Compliance)</option>
              <option value="365d">365 days (Archive)</option>
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="kit-email">Alert Recipient Email</label>
            <input id="kit-email" class="field-control" type="email" value="alerts@" aria-invalid="true" aria-describedby="kit-email-msg" />
            <p id="kit-email-msg" class="field-help error" role="status">Enter a complete email address (for example, ops@company.com).</p>
          </div>
          <div class="check-row">
            <label class="check-label" for="kit-digest">
              <input id="kit-digest" type="checkbox" checked />
              <span>Weekly security digest</span>
            </label>
            <button type="button" class="switch-btn" role="switch" aria-checked="true" id="kit-mfa-switch">
              <span class="switch-track" aria-hidden="true"><span class="switch-thumb"></span></span>
              <span>Hardware passkey</span>
            </button>
          </div>
        </div>
      </section>

      <!-- 3. Cards, Panels & Semantic Badges -->
      <section class="kit-card" aria-labelledby="sec-cards">
        <div class="kit-card-head">
          <h2 class="kit-card-title" id="sec-cards">Cards, Panels &amp; Semantic Badges</h2>
          <span class="kit-card-index">03 / SURFACES</span>
        </div>
        <div class="panel-preview">
          <div class="panel-top">
            <span class="panel-title"><span data-tf-brand>${brandEscaped}</span> Runtime Cluster</span>
            <span class="badge badge-info"><span class="badge-dot" aria-hidden="true"></span>Read-only</span>
          </div>
          <div class="badge-row" aria-label="Semantic status badges">
            <span class="badge badge-success"><span class="badge-dot" aria-hidden="true"></span>Operational</span>
            <span class="badge badge-warning"><span class="badge-dot" aria-hidden="true"></span>Expiring Soon</span>
            <span class="badge badge-danger"><span class="badge-dot" aria-hidden="true"></span>Action Required</span>
            <span class="badge badge-info"><span class="badge-dot" aria-hidden="true"></span>Scheduled Sync</span>
          </div>
          <div class="kv-grid">
            <div class="kv-item">
              <span class="kv-label">Region</span>
              <span class="kv-val">us-east-1</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">Transport</span>
              <span class="kv-val">TLS 1.3</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">Release</span>
              <span class="kv-val">v2.4.0</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. Data Table -->
      <section class="kit-card" aria-labelledby="sec-table">
        <div class="kit-card-head">
          <h2 class="kit-card-title" id="sec-table">Data Table</h2>
          <span class="kit-card-index" id="table-selection-count" aria-live="polite">1 selected</span>
        </div>
        <div class="table-wrap">
          <table aria-label="Service credentials">
            <thead>
              <tr>
                <th class="row-check-cell">Select</th>
                <th>Key Name</th>
                <th>Scope</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="kit-table-body">
              <tr aria-selected="true" data-row-id="0">
                <td class="row-check-cell"><button type="button" class="row-check-btn" aria-label="Toggle prod-gateway-01" aria-pressed="true">[x]</button></td>
                <td><code>prod-gateway-01</code></td>
                <td>read:edge</td>
                <td><span class="badge badge-success"><span class="badge-dot" aria-hidden="true"></span>Active</span></td>
              </tr>
              <tr aria-selected="false" data-row-id="1">
                <td class="row-check-cell"><button type="button" class="row-check-btn" aria-label="Toggle ci-deploy-bot" aria-pressed="false">[ ]</button></td>
                <td><code>ci-deploy-bot</code></td>
                <td>write:releases</td>
                <td><span class="badge badge-success"><span class="badge-dot" aria-hidden="true"></span>Active</span></td>
              </tr>
              <tr aria-selected="false" data-row-id="2">
                <td class="row-check-cell"><button type="button" class="row-check-btn" aria-label="Toggle staging-webhook" aria-pressed="false">[ ]</button></td>
                <td><code>staging-webhook</code></td>
                <td>read:events</td>
                <td><span class="badge badge-warning"><span class="badge-dot" aria-hidden="true"></span>Rotating</span></td>
              </tr>
              <tr aria-selected="false" data-row-id="3">
                <td class="row-check-cell"><button type="button" class="row-check-btn" aria-label="Toggle legacy-export-key" aria-pressed="false">[ ]</button></td>
                <td><code>legacy-export-key</code></td>
                <td>read:archive</td>
                <td><span class="badge badge-danger"><span class="badge-dot" aria-hidden="true"></span>Revoked</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- 5. Tabs, Alert Banner & Modal Dialog -->
      <section class="kit-card" aria-labelledby="sec-interactive">
        <div class="kit-card-head">
          <h2 class="kit-card-title" id="sec-interactive">Tabs, Alert Banner &amp; Modal</h2>
          <span class="kit-card-index">05 / OVERLAYS</span>
        </div>

        <div class="tablist" role="tablist" aria-label="Workspace inspection tabs">
          <button type="button" class="tab-btn" role="tab" id="tab-overview" aria-selected="true" aria-controls="panel-overview">Overview</button>
          <button type="button" class="tab-btn" role="tab" id="tab-webhooks" aria-selected="false" aria-controls="panel-webhooks">Webhooks</button>
          <button type="button" class="tab-btn" role="tab" id="tab-audit" aria-selected="false" aria-controls="panel-audit">Audit Log</button>
        </div>

        <div id="panel-overview" class="tabpanel" role="tabpanel" aria-labelledby="tab-overview">
          Primary surfaces, border hairlines, and focus outlines inherit active theme polarity tokens automatically.
        </div>
        <div id="panel-webhooks" class="tabpanel" role="tabpanel" aria-labelledby="tab-webhooks" hidden>
          Signed webhook payloads retry with exponential backoff and verifiable HMAC headers.
        </div>
        <div id="panel-audit" class="tabpanel" role="tabpanel" aria-labelledby="tab-audit" hidden>
          Every configuration change is recorded with actor, timestamp, and policy revision ID.
        </div>

        <div id="kit-alert-banner" class="alert-banner" role="region" aria-label="System notice">
          <span>Certificate rotation window opens in 48 hours.</span>
          <button type="button" id="kit-alert-dismiss" class="alert-dismiss">Dismiss</button>
        </div>
        <button type="button" id="kit-alert-restore" class="btn btn-ghost" hidden>Restore alert banner</button>

        <div class="btn-row">
          <button type="button" class="btn btn-secondary" id="kit-modal-open">Open Policy Modal</button>
        </div>
        <p class="status-note" id="kit-modal-status" aria-live="polite">Modal dialog ready (closes via button, backdrop, or Escape).</p>
      </section>

      <!-- 6. Empty & Loading States -->
      <section class="kit-card" aria-labelledby="sec-states">
        <div class="kit-card-head">
          <h2 class="kit-card-title" id="sec-states">Empty &amp; Loading States</h2>
          <span class="kit-card-index">06 / STATES</span>
        </div>

        <div class="empty-card">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.6" />
            <path d="M7 10H17M7 14H12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          <p class="empty-title">No custom webhook endpoints</p>
          <p class="empty-desc">Add an HTTPS endpoint to receive signed event deliveries from <span data-tf-brand>${brandEscaped}</span>.</p>
          <button type="button" class="btn btn-primary" id="kit-empty-action">Simulate Sync</button>
        </div>

        <div class="skeleton-card" aria-label="Loading state skeleton">
          <div class="skeleton-row">
            <div class="skeleton-avatar" aria-hidden="true"></div>
            <div class="skeleton-lines" aria-hidden="true">
              <div class="skeleton-bar"></div>
              <div class="skeleton-bar short"></div>
            </div>
          </div>
          <p class="status-note" id="kit-empty-status" aria-live="polite">Skeleton placeholder adapts to active surface polarity.</p>
        </div>
      </section>
    </div>
  </main>

  <!-- Real Accessible Modal Dialog -->
  <div id="kit-modal-backdrop" class="modal-backdrop" hidden>
    <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="kit-modal-title">
      <div class="modal-head">
        <h2 class="modal-title" id="kit-modal-title">Confirm Token Policy</h2>
        <button type="button" class="btn btn-ghost" id="kit-modal-close" aria-label="Close modal">Close</button>
      </div>
      <p class="modal-body">
        Applying strict key rotation invalidates unused credentials older than 90 days across <span data-tf-brand>${brandEscaped}</span> environments.
      </p>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" id="kit-modal-cancel">Cancel</button>
        <button type="button" class="btn btn-primary" id="kit-modal-confirm">Confirm Policy</button>
      </div>
    </div>
  </div>

  <script>
    (function () {
      function normalizeHex(hex) {
        var c = String(hex || '').trim().replace(/^#/, '');
        if (/^[0-9a-fA-F]{3}$/.test(c)) {
          return '#' + c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
        }
        if (/^[0-9a-fA-F]{6}$/.test(c)) {
          return '#' + c.toLowerCase();
        }
        return '#111110';
      }

      function hexToRgb(hex) {
        var n = normalizeHex(hex).slice(1);
        return [
          parseInt(n.slice(0, 2), 16),
          parseInt(n.slice(2, 4), 16),
          parseInt(n.slice(4, 6), 16),
        ];
      }

      function relLum(hex) {
        var rgb = hexToRgb(hex);
        var vals = rgb.map(function (ch) {
          var s = ch / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * vals[0] + 0.7152 * vals[1] + 0.0722 * vals[2];
      }

      function ratio(fg, bg) {
        var l1 = relLum(fg);
        var l2 = relLum(bg);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      }

      function mixHex(fg, bg, w) {
        var a = hexToRgb(fg);
        var b = hexToRgb(bg);
        function toB(v) {
          return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
        }
        return '#' + toB(a[0] * w + b[0] * (1 - w)) + toB(a[1] * w + b[1] * (1 - w)) + toB(a[2] * w + b[2] * (1 - w));
      }

      function pickInk(bg) {
        return ratio('#111110', bg) >= ratio('#f6f5f0', bg) ? '#111110' : '#f6f5f0';
      }

      function adjustContrast(fg, bg, minR) {
        if (ratio(fg, bg) >= minR) return normalizeHex(fg);
        var target = ratio('#ffffff', bg) > ratio('#000000', bg) ? '#ffffff' : '#000000';
        var lo = 0;
        var hi = 1;
        var best = target;
        for (var i = 0; i < 16; i++) {
          var mid = (lo + hi) / 2;
          var cand = mixHex(target, fg, mid);
          if (ratio(cand, bg) >= minR) {
            best = cand;
            hi = mid;
          } else {
            lo = mid;
          }
        }
        return best;
      }

      function applySemanticTokens(colors) {
        var root = document.documentElement;
        var bg = normalizeHex(colors.bg);
        var surface = normalizeHex(colors.surface);
        var ink = normalizeHex(colors.ink);
        var accent = normalizeHex(colors.accent);
        var bgLum = relLum(bg);
        var surfLum = relLum(surface);
        var isDark = bgLum < 0.2;
        var limiting = isDark ? (surfLum >= bgLum ? surface : bg) : (surfLum <= bgLum ? surface : bg);

        function statusPair(seed) {
          var fg = adjustContrast(seed, limiting, 4.6);
          var soft = mixHex(fg, surface, isDark ? 0.16 : 0.1);
          if (ratio(fg, soft) < 4.5) fg = adjustContrast(fg, soft, 4.6);
          return { fg: fg, soft: soft };
        }

        var ok = statusPair(isDark ? '#4ade80' : '#166534');
        var warn = statusPair(isDark ? '#fbbf24' : '#92400e');
        var danger = statusPair(isDark ? '#f87171' : '#991b1b');
        var info = statusPair(isDark ? '#60a5fa' : '#1e40af');

        root.style.setProperty('--tf-success', ok.fg);
        root.style.setProperty('--tf-success-soft', ok.soft);
        root.style.setProperty('--tf-warning', warn.fg);
        root.style.setProperty('--tf-warning-soft', warn.soft);
        root.style.setProperty('--tf-danger', danger.fg);
        root.style.setProperty('--tf-danger-soft', danger.soft);
        root.style.setProperty('--tf-danger-ink', pickInk(danger.fg));
        root.style.setProperty('--tf-info', info.fg);
        root.style.setProperty('--tf-info-soft', info.soft);
        root.style.setProperty('--tf-accent-soft', mixHex(accent, surface, isDark ? 0.18 : 0.11));
        root.style.setProperty('--tf-accent-hover', mixHex(accent, isDark ? '#ffffff' : '#000000', 0.14));
        root.style.setProperty('--tf-surface-hover', mixHex(ink, surface, isDark ? 0.08 : 0.04));
        root.style.setProperty('--tf-focus-ring', ratio(accent, limiting) >= 3 ? accent : adjustContrast(accent, limiting, 3.1));

        var polarityReadout = document.getElementById('readout-polarity');
        if (polarityReadout) polarityReadout.textContent = isDark ? 'Dark' : 'Light';
      }

      // 1. Buttons & Loading toggle
      var btnStatus = document.getElementById('btn-status-note');
      document.querySelectorAll('[data-kit-action]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (btnStatus) btnStatus.textContent = 'Action triggered: ' + btn.getAttribute('data-kit-action');
        });
      });

      var loadingBtn = document.getElementById('btn-loading-demo');
      var loadingSpinner = document.getElementById('btn-loading-spinner');
      var loadingLabel = document.getElementById('btn-loading-label');
      var isLoading = false;
      if (loadingBtn) {
        loadingBtn.addEventListener('click', function () {
          isLoading = !isLoading;
          loadingBtn.setAttribute('aria-busy', isLoading ? 'true' : 'false');
          if (loadingSpinner) loadingSpinner.hidden = !isLoading;
          if (loadingLabel) loadingLabel.textContent = isLoading ? 'Saving...' : 'Save Changes';
          if (btnStatus) btnStatus.textContent = isLoading ? 'Loading state active (click again to reset).' : 'Changes saved.';
        });
      }

      // 2. Form validation & switch
      var slugInput = document.getElementById('kit-slug');
      var slugHelp = document.getElementById('kit-slug-help');
      if (slugInput && slugHelp) {
        slugInput.addEventListener('input', function () {
          var ok = /^[a-z0-9][a-z0-9-]{1,30}$/.test(slugInput.value.trim());
          slugInput.setAttribute('aria-invalid', ok ? 'false' : 'true');
          slugHelp.className = 'field-help ' + (ok ? 'valid' : 'error');
          slugHelp.textContent = ok
            ? 'Valid slug: available on your organization domain.'
            : 'Use 2 to 31 lowercase letters, numbers, or hyphens.';
        });
      }

      var emailInput = document.getElementById('kit-email');
      var emailMsg = document.getElementById('kit-email-msg');
      if (emailInput && emailMsg) {
        emailInput.addEventListener('input', function () {
          var ok = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(emailInput.value.trim());
          emailInput.setAttribute('aria-invalid', ok ? 'false' : 'true');
          emailMsg.className = 'field-help ' + (ok ? 'valid' : 'error');
          emailMsg.textContent = ok
            ? 'Valid alert recipient configured.'
            : 'Enter a complete email address (for example, ops@company.com).';
        });
      }

      var mfaSwitch = document.getElementById('kit-mfa-switch');
      if (mfaSwitch) {
        mfaSwitch.addEventListener('click', function () {
          var next = mfaSwitch.getAttribute('aria-checked') !== 'true';
          mfaSwitch.setAttribute('aria-checked', next ? 'true' : 'false');
        });
      }

      // 4. Data Table row selection
      var tableBody = document.getElementById('kit-table-body');
      var selCount = document.getElementById('table-selection-count');
      function updateSelectionCount() {
        if (!tableBody || !selCount) return;
        var count = tableBody.querySelectorAll('tr[aria-selected="true"]').length;
        selCount.textContent = count + ' selected';
      }
      if (tableBody) {
        tableBody.querySelectorAll('tr').forEach(function (row) {
          function toggleRow() {
            var selected = row.getAttribute('aria-selected') === 'true';
            var next = !selected;
            row.setAttribute('aria-selected', next ? 'true' : 'false');
            var btn = row.querySelector('.row-check-btn');
            if (btn) {
              btn.setAttribute('aria-pressed', next ? 'true' : 'false');
              btn.textContent = next ? '[x]' : '[ ]';
            }
            updateSelectionCount();
          }
          row.addEventListener('click', function () {
            toggleRow();
          });
        });
      }

      // 5. ARIA Tabs, Dismissible Alert & Modal Dialog
      var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
      function activateTab(tab) {
        tabs.forEach(function (t) {
          var active = t === tab;
          t.setAttribute('aria-selected', active ? 'true' : 'false');
          var panelId = t.getAttribute('aria-controls');
          var panel = panelId ? document.getElementById(panelId) : null;
          if (panel) panel.hidden = !active;
        });
      }
      tabs.forEach(function (tab, idx) {
        tab.addEventListener('click', function () { activateTab(tab); });
        tab.addEventListener('keydown', function (e) {
          var nextIdx = idx;
          if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
          else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = tabs.length - 1;
          else return;
          e.preventDefault();
          activateTab(tabs[nextIdx]);
          tabs[nextIdx].focus();
        });
      });

      var alertBanner = document.getElementById('kit-alert-banner');
      var alertDismiss = document.getElementById('kit-alert-dismiss');
      var alertRestore = document.getElementById('kit-alert-restore');
      if (alertBanner && alertDismiss && alertRestore) {
        alertDismiss.addEventListener('click', function () {
          alertBanner.hidden = true;
          alertRestore.hidden = false;
        });
        alertRestore.addEventListener('click', function () {
          alertBanner.hidden = false;
          alertRestore.hidden = true;
        });
      }

      var modalBackdrop = document.getElementById('kit-modal-backdrop');
      var modalOpen = document.getElementById('kit-modal-open');
      var modalClose = document.getElementById('kit-modal-close');
      var modalCancel = document.getElementById('kit-modal-cancel');
      var modalConfirm = document.getElementById('kit-modal-confirm');
      var modalStatus = document.getElementById('kit-modal-status');

      function closeModal(message) {
        if (!modalBackdrop) return;
        modalBackdrop.hidden = true;
        if (message && modalStatus) modalStatus.textContent = message;
        if (modalOpen) modalOpen.focus();
      }

      if (modalOpen && modalBackdrop) {
        modalOpen.addEventListener('click', function () {
          modalBackdrop.hidden = false;
          if (modalClose) modalClose.focus();
        });
        modalBackdrop.addEventListener('click', function (e) {
          if (e.target === modalBackdrop) closeModal('Modal dismissed via backdrop click.');
        });
        if (modalClose) modalClose.addEventListener('click', function () { closeModal('Modal closed.'); });
        if (modalCancel) modalCancel.addEventListener('click', function () { closeModal('Policy change cancelled.'); });
        if (modalConfirm) modalConfirm.addEventListener('click', function () { closeModal('Token policy confirmed.'); });
        document.addEventListener('keydown', function (e) {
          if (modalBackdrop.hidden) return;
          if (e.key === 'Escape') {
            e.preventDefault();
            closeModal('Modal closed via Escape.');
            return;
          }
          if (e.key === 'Tab') {
            var focusables = [modalClose, modalCancel, modalConfirm].filter(Boolean);
            if (!focusables.length) return;
            var first = focusables[0];
            var last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        });
      }

      // 6. Empty State action
      var emptyAction = document.getElementById('kit-empty-action');
      var emptyStatus = document.getElementById('kit-empty-status');
      if (emptyAction && emptyStatus) {
        emptyAction.addEventListener('click', function () {
          emptyStatus.textContent = 'Endpoint check queued using active surface tokens.';
        });
      }

      // Live TASTEFILE_REMIX postMessage Contract
      window.addEventListener('message', function (event) {
        var msg = event.data;
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'TASTEFILE_REMIX' && msg.payload) {
          var p = msg.payload;
          var root = document.documentElement;
          if (p.colors) {
            root.style.setProperty('--tf-bg', p.colors.bg);
            root.style.setProperty('--tf-surface', p.colors.surface);
            root.style.setProperty('--tf-ink', p.colors.ink);
            root.style.setProperty('--tf-muted', p.colors.muted);
            root.style.setProperty('--tf-accent', p.colors.accent);
            root.style.setProperty('--tf-accent-ink', p.colors.accentInk);
            root.style.setProperty('--tf-border', p.colors.border);
            applySemanticTokens(p.colors);
            var accentReadout = document.getElementById('readout-accent');
            if (accentReadout) accentReadout.textContent = p.colors.accent;
          }
          if (p.radius) {
            root.style.setProperty('--tf-radius', p.radius);
            var radiusReadout = document.getElementById('readout-radius');
            if (radiusReadout) radiusReadout.textContent = 'radius ' + p.radius;
          }
          if (p.displayFont) root.style.setProperty('--tf-font-display', p.displayFont);
          if (p.bodyFont) root.style.setProperty('--tf-font-body', p.bodyFont);
          if (p.monoFont) root.style.setProperty('--tf-font-mono', p.monoFont);
          if (p.googleFontsQuery) {
            var link = document.getElementById('tf-google-font');
            if (link) {
              link.href = 'https://fonts.googleapis.com/css2?' + p.googleFontsQuery + '&display=swap';
            }
          }
          if (p.brandName) {
            document.querySelectorAll('[data-tf-brand]').forEach(function (el) {
              el.textContent = p.brandName;
            });
          }
        }
      });
    })();
  </script>
</body>
</html>`;
}
