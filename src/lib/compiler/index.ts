import type { DesignRecord } from "../registry/schema";
import {
  contrastRatio,
  hexToApproxOklch,
  hexToRgb,
  normalizeHex,
  pickReadableInk,
  relativeLuminance,
  suggestAccessibleAccent,
} from "../contrast";
import {
  ACCENT_PRESETS,
  getEffectiveThemeMode,
  resolveRemixTokens,
  type RemixState,
} from "../remix";

export type AgentFormat =
  | "design-md"
  | "prompt"
  | "claude-md"
  | "cursor-mdc"
  | "agents-md"
  | "gemini-md"
  | "css-tokens";

export type TargetStack =
  | "agnostic"
  | "nextjs-tailwind"
  | "react-vite"
  | "astro"
  | "vue-nuxt"
  | "sveltekit"
  | "tailwind-v3"
  | "server-templates"
  | "mobile-native"
  | "vanilla-html";

export type AdoptionMode = "greenfield" | "existing";

export type TokenFormat =
  | "tailwind-v4"
  | "shadcn-css"
  | "css-vars"
  | "tailwind-v3"
  | "json"
  | "none";

export interface StarterPackFile {
  path: string;
  content: string;
  description: string;
  bytes: number;
}

export interface CompileExportOptions {
  adoptionMode?: AdoptionMode;
  tokenFormat?: TokenFormat;
  specPath?: string;
}

export const AGENT_FORMATS: {
  id: Exclude<AgentFormat, "css-tokens">;
  label: string;
  filename: string;
  shortDesc: string;
}[] = [
  {
    id: "design-md",
    label: "DESIGN.md",
    filename: "DESIGN.md",
    shortDesc: "Universal design system spec",
  },
  {
    id: "prompt",
    label: "Master Prompt",
    filename: "prompt.md",
    shortDesc: "Paste directly into any agent chat",
  },
  {
    id: "claude-md",
    label: "CLAUDE.md",
    filename: "CLAUDE.md",
    shortDesc: "Lean Claude Code repo wrapper",
  },
  {
    id: "cursor-mdc",
    label: "Cursor .mdc",
    filename: "tastefile-design.mdc",
    shortDesc: "Scoped .cursor/rules/ UI rule",
  },
  {
    id: "agents-md",
    label: "AGENTS.md",
    filename: "AGENTS.md",
    shortDesc: "Lean Codex, Antigravity, OpenCode wrapper",
  },
  {
    id: "gemini-md",
    label: "GEMINI.md",
    filename: "GEMINI.md",
    shortDesc: "Lean Gemini CLI wrapper",
  },
];

export const TOKEN_FORMATS: {
  id: TokenFormat;
  label: string;
  shortDesc: string;
}[] = [
  {
    id: "tailwind-v4",
    label: "Tailwind v4 (@theme inline)",
    shortDesc: "@theme inline with dual light/dark CSS variables",
  },
  {
    id: "shadcn-css",
    label: "shadcn/ui CSS",
    shortDesc: "Drop-in :root + .dark globals.css bridge",
  },
  {
    id: "css-vars",
    label: "Plain CSS (:root)",
    shortDesc: "Dual light/dark CSS custom properties without @theme",
  },
  {
    id: "tailwind-v3",
    label: "Tailwind v3 Config (ESM)",
    shortDesc: "ESM tailwind.config theme.extend snippet",
  },
  {
    id: "json",
    label: "W3C DTCG JSON Tokens",
    shortDesc: "W3C Design Tokens JSON ($type/$value) for web & native",
  },
  {
    id: "none",
    label: "None (.md only)",
    shortDesc: "Skip writing a separate token file",
  },
];

export const TARGET_STACKS: {
  id: TargetStack;
  label: string;
  guidance: string;
  globs: string[];
  defaultTokenFormat: TokenFormat;
}[] = [
  {
    id: "agnostic",
    label: "Framework-Agnostic (Existing Stack)",
    guidance:
      "Preserve the repository's existing framework, styling engine, and component library. Map Tastefile colors, typography, radius, and anti-patterns onto the project's native conventions without rewriting existing infrastructure.",
    globs: [
      "**/*.tsx",
      "**/*.jsx",
      "**/*.vue",
      "**/*.svelte",
      "**/*.astro",
      "**/*.html",
      "**/*.css",
      "**/*.scss",
      "**/*.blade.php",
      "**/*.erb",
      "**/*.jinja*",
      "**/*.dart",
      "**/*.swift",
      "**/*.kt",
    ],
    defaultTokenFormat: "css-vars",
  },
  {
    id: "nextjs-tailwind",
    label: "Next.js + Tailwind v4",
    guidance:
      "Implement with Next.js App Router, semantic React Server Components where possible, next/font/google for typography, and Tailwind CSS v4 @theme inline custom properties.",
    globs: ["**/*.tsx", "**/*.jsx", "**/*.css"],
    defaultTokenFormat: "tailwind-v4",
  },
  {
    id: "react-vite",
    label: "React + Vite + Tailwind",
    guidance:
      "Implement as modular React + TypeScript components with Tailwind CSS v4 tokens defined in src/index.css and Google Fonts loaded in index.html.",
    globs: ["**/*.tsx", "**/*.jsx", "**/*.css"],
    defaultTokenFormat: "tailwind-v4",
  },
  {
    id: "astro",
    label: "Astro + CSS / Tailwind",
    guidance:
      "Implement as zero-JS-by-default Astro components (.astro) with scoped styles or Tailwind v4 tokens, hydrating interactive islands only where needed.",
    globs: ["**/*.astro", "**/*.tsx", "**/*.css", "**/*.html"],
    defaultTokenFormat: "tailwind-v4",
  },
  {
    id: "vue-nuxt",
    label: "Vue 3 / Nuxt",
    guidance:
      "Implement with clean Vue 3 / Nuxt Single-File Components (<script setup>, semantic templates) and bind visual tokens via CSS custom properties or your existing Tailwind setup.",
    globs: ["**/*.vue", "**/*.ts", "**/*.css"],
    defaultTokenFormat: "css-vars",
  },
  {
    id: "sveltekit",
    label: "Svelte / SvelteKit",
    guidance:
      "Implement with idiomatic Svelte components (.svelte), scoped styles or Tailwind tokens, and semantic HTML landmarks.",
    globs: ["**/*.svelte", "**/*.ts", "**/*.css"],
    defaultTokenFormat: "css-vars",
  },
  {
    id: "tailwind-v3",
    label: "Tailwind CSS v3",
    guidance:
      "Map Tastefile tokens into theme.extend in tailwind.config.* and plain CSS :root custom properties. Do not use Tailwind v4 @theme syntax.",
    globs: ["**/*.tsx", "**/*.jsx", "**/*.vue", "**/*.svelte", "**/*.html", "**/*.css"],
    defaultTokenFormat: "tailwind-v3",
  },
  {
    id: "server-templates",
    label: "Server Templates (Laravel / Django / Rails / HTMX)",
    guidance:
      "Implement using the project's existing server-side templates and partials with semantic HTML5 landmarks, progressive enhancement, and plain :root CSS custom properties.",
    globs: ["**/*.blade.php", "**/*.html", "**/*.erb", "**/*.jinja*", "**/*.templ", "**/*.css"],
    defaultTokenFormat: "css-vars",
  },
  {
    id: "mobile-native",
    label: "Mobile / Native (Flutter / RN / Swift / Kotlin)",
    guidance:
      "Translate Tastefile HEX colors, contrast pairs, typographic scale, spacing rhythm, and corner radius directly into native theme tokens (Flutter ThemeData, React Native StyleSheet/theme, SwiftUI Color/Font, or Jetpack Compose MaterialTheme).",
    globs: ["**/*.dart", "**/*.tsx", "**/*.jsx", "**/*.swift", "**/*.kt"],
    defaultTokenFormat: "json",
  },
  {
    id: "vanilla-html",
    label: "Single-File HTML/CSS/JS",
    guidance:
      "Implement as a clean standalone HTML document with CSS custom properties in :root, semantic HTML5 landmarks, and lightweight vanilla JavaScript.",
    globs: ["**/*.html", "**/*.css", "**/*.js"],
    defaultTokenFormat: "css-vars",
  },
];

const CURSOR_UI_GLOBS =
  "**/*.tsx,**/*.jsx,**/*.vue,**/*.svelte,**/*.astro,**/*.css,**/*.html";

const SPACING_SCALE: readonly [string, string][] = [
  ["1", "0.25rem"],
  ["2", "0.5rem"],
  ["3", "0.75rem"],
  ["4", "1rem"],
  ["5", "1.25rem"],
  ["6", "1.5rem"],
  ["7", "1.75rem"],
  ["8", "2rem"],
  ["9", "2.25rem"],
  ["10", "2.5rem"],
  ["11", "2.75rem"],
  ["12", "3rem"],
];

const EXISTING_CODEBASE_RULES = [
  "## Existing Codebase Integration Rules",
  "- **Preserve existing architecture:** Keep this repository's existing framework, routing, state management, backend APIs, and folder conventions intact.",
  "- **Map tokens to existing styling:** Translate the HEX/OKLCH palette, typography, radius, and spacing tokens above into the styling system already used by this codebase (CSS variables, Tailwind config, UI library theme provider, or native theme objects).",
  "- **Adopt incrementally:** Apply this visual contract to new UI components and screens you create or explicitly refactor; avoid unrequested rewrites of unrelated existing pages.",
].join("\n");

interface PolarityColors {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  border: string;
}

interface ComputedPolarityPalette extends PolarityColors {
  mode: "light" | "dark";
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;
  accentHover: string;
  accentSoft: string;
  surfaceHover: string;
  focusRing: string;
  shadowSm: string;
  shadowMd: string;
}

interface DualPolaritySystem {
  activeMode: "light" | "dark";
  oppositeMode: "light" | "dark";
  active: ComputedPolarityPalette;
  opposite: ComputedPolarityPalette;
  light: ComputedPolarityPalette;
  dark: ComputedPolarityPalette;
  typographyScale: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    display: string;
  };
  radius: string;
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

function computePolarityPalette(
  base: PolarityColors,
  mode: "light" | "dark"
): ComputedPolarityPalette {
  const isDark = mode === "dark";
  const bgLum = relativeLuminance(base.bg);
  const surfLum = relativeLuminance(base.surface);
  const limitingBg = isDark
    ? surfLum >= bgLum
      ? base.surface
      : base.bg
    : surfLum <= bgLum
      ? base.surface
      : base.bg;

  const ensureStatus = (seed: string) => {
    let fg = suggestAccessibleAccent(seed, limitingBg, 4.6);
    const soft = mixHex(fg, base.surface, isDark ? 0.16 : 0.1);
    if (contrastRatio(fg, soft) < 4.5) {
      fg = suggestAccessibleAccent(fg, soft, 4.6);
    }
    return { fg, soft };
  };

  const success = ensureStatus(isDark ? "#4ade80" : "#166534");
  const warning = ensureStatus(isDark ? "#fbbf24" : "#92400e");
  const danger = ensureStatus(isDark ? "#f87171" : "#991b1b");
  const info = ensureStatus(isDark ? "#60a5fa" : "#1e40af");

  const accentHover = mixHex(base.accent, isDark ? "#ffffff" : "#000000", 0.86);
  const accentSoft = mixHex(base.accent, base.surface, isDark ? 0.18 : 0.11);
  const surfaceHover = mixHex(base.ink, base.surface, isDark ? 0.08 : 0.04);
  const focusRing =
    contrastRatio(base.accent, limitingBg) >= 3
      ? base.accent
      : suggestAccessibleAccent(base.accent, limitingBg, 3.1);

  return {
    ...base,
    mode,
    success: success.fg,
    successSoft: success.soft,
    warning: warning.fg,
    warningSoft: warning.soft,
    danger: danger.fg,
    dangerSoft: danger.soft,
    info: info.fg,
    infoSoft: info.soft,
    accentHover,
    accentSoft,
    surfaceHover,
    focusRing,
    shadowSm: isDark
      ? "0 1px 2px rgba(0, 0, 0, 0.35)"
      : "0 1px 2px rgba(17, 24, 39, 0.05)",
    shadowMd: isDark
      ? "0 8px 24px rgba(0, 0, 0, 0.45), 0 2px 6px rgba(0, 0, 0, 0.3)"
      : "0 4px 12px rgba(17, 24, 39, 0.08), 0 1px 3px rgba(17, 24, 39, 0.05)",
  };
}

function resolveOppositeAccent(
  design: DesignRecord,
  remix: RemixState,
  oppositeMode: "light" | "dark",
  oppositeBg: string
): string {
  const oppositeBase =
    remix.polarity === "inverted"
      ? design.tokens.colors
      : design.tokens.invertedColors;
  if (!remix.accentHex) {
    return oppositeBase.accent;
  }
  const normAccent = normalizeHex(remix.accentHex);
  const matchedPreset = ACCENT_PRESETS.find(
    (p) =>
      p.id !== "original" &&
      (p.lightHex.toLowerCase() === normAccent ||
        p.darkHex.toLowerCase() === normAccent)
  );
  if (matchedPreset) {
    return oppositeMode === "dark"
      ? matchedPreset.darkHex
      : matchedPreset.lightHex;
  }
  return suggestAccessibleAccent(normAccent, oppositeBg, 4.5);
}

function buildDualPolaritySystem(
  design: DesignRecord,
  remix: RemixState,
  resolved: ReturnType<typeof resolveRemixTokens>
): DualPolaritySystem {
  const activeMode = getEffectiveThemeMode(design.meta.themeMode, remix.polarity);
  const oppositeMode = activeMode === "light" ? "dark" : "light";

  const active = computePolarityPalette(resolved.colors, activeMode);

  const oppositeRaw =
    remix.polarity === "inverted"
      ? design.tokens.colors
      : design.tokens.invertedColors;
  const oppositeAccent = resolveOppositeAccent(
    design,
    remix,
    oppositeMode,
    oppositeRaw.bg
  );
  const opposite = computePolarityPalette(
    {
      bg: oppositeRaw.bg,
      surface: oppositeRaw.surface,
      ink: oppositeRaw.ink,
      muted: oppositeRaw.muted,
      accent: oppositeAccent,
      accentInk: pickReadableInk(oppositeAccent),
      border: oppositeRaw.border,
    },
    oppositeMode
  );

  const scale = design.tokens.typography.scale;
  return {
    activeMode,
    oppositeMode,
    active,
    opposite,
    light: activeMode === "light" ? active : opposite,
    dark: activeMode === "dark" ? active : opposite,
    typographyScale: {
      xs: scale.mono || "0.75rem",
      sm: "0.875rem",
      base: scale.body || "1rem",
      lg: scale.h2 || "1.25rem",
      xl: scale.h1 || "1.75rem",
      display: scale.display || "2.75rem",
    },
    radius: radiusOrFallback(resolved.radius),
  };
}

function radiusOrFallback(radius: string): string {
  return radius || "8px";
}

function formatBrandTitle(brandName: string, designTitle: string): string {
  const cleanBrand = brandName.trim();
  const cleanTitle = designTitle.trim();
  if (!cleanBrand || cleanBrand.toLowerCase() === cleanTitle.toLowerCase()) {
    return cleanTitle;
  }
  return `${cleanBrand} (${cleanTitle})`;
}

function formatPromptTitle(brandName: string, designTitle: string): string {
  const cleanBrand = brandName.trim();
  const cleanTitle = designTitle.trim();
  if (!cleanBrand || cleanBrand.toLowerCase() === cleanTitle.toLowerCase()) {
    return cleanTitle;
  }
  return `${cleanBrand} (Based on ${cleanTitle})`;
}

function sanitizeCssCommentText(text: string): string {
  let cleaned = text.replace(/[\r\n\u0000-\u001f\u007f]+/g, " ");
  while (cleaned.includes("*/") || cleaned.includes("/*")) {
    cleaned = cleaned.replaceAll("*/", "").replaceAll("/*", "");
  }
  return cleaned.replace(/\s+/g, " ").trim();
}

function toYamlDoubleQuotedScalar(text: string): string {
  const singleLine = text
    .replace(/[\r\n\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const escaped = singleLine.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
  return `"${escaped}"`;
}

function splitFontList(fontStack: string): string[] {
  return fontStack
    .split(",")
    .map((part) => part.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
}

function buildCanonicalTokenSection(
  resolved: ReturnType<typeof resolveRemixTokens>,
  system: DualPolaritySystem,
  design: DesignRecord,
  heading = "## 3. Active Design Tokens"
): string {
  const a = system.active;
  const rows: [string, string, string, string][] = [
    ["--tf-bg", a.bg, hexToApproxOklch(a.bg), `Primary page canvas (${system.activeMode} mode)`],
    ["--tf-surface", a.surface, hexToApproxOklch(a.surface), "Cards, panels, drawers"],
    ["--tf-ink", a.ink, hexToApproxOklch(a.ink), `Primary text (${contrastRatio(a.ink, a.bg)}:1 vs bg)`],
    ["--tf-muted", a.muted, hexToApproxOklch(a.muted), `Secondary text (${contrastRatio(a.muted, a.bg)}:1 vs bg)`],
    ["--tf-accent", a.accent, hexToApproxOklch(a.accent), `Primary CTA and active focal state (${contrastRatio(a.accent, a.bg)}:1 vs bg)`],
    ["--tf-accent-ink", a.accentInk, hexToApproxOklch(a.accentInk), `Text on accent (${contrastRatio(a.accentInk, a.accent)}:1 vs accent)`],
    ["--tf-border", a.border, hexToApproxOklch(a.border), "Hairline dividers and container borders"],
    ["--tf-success", a.success, hexToApproxOklch(a.success), `Positive status (${contrastRatio(a.success, a.surface)}:1 vs surface)`],
    ["--tf-warning", a.warning, hexToApproxOklch(a.warning), `Warning status (${contrastRatio(a.warning, a.surface)}:1 vs surface)`],
    ["--tf-danger", a.danger, hexToApproxOklch(a.danger), `Destructive or error status (${contrastRatio(a.danger, a.surface)}:1 vs surface)`],
    ["--tf-info", a.info, hexToApproxOklch(a.info), `Informational status (${contrastRatio(a.info, a.surface)}:1 vs surface)`],
    ["--tf-focus-ring", a.focusRing, hexToApproxOklch(a.focusRing), "Visible keyboard focus outline (2px solid)"],
  ];

  const tableLines = rows
    .map(
      ([token, hex, oklch, role]) =>
        `| \`${token}\` | \`${hex}\` | \`${oklch}\` | ${role} |`
    )
    .join("\n");

  return [
    heading,
    "",
    "| Token | HEX | OKLCH | Role |",
    "| :--- | :--- | :--- | :--- |",
    tableLines,
    "",
    `- **Active Polarity:** ${system.activeMode} (paired opposite mode: ${system.oppositeMode} canvas \`${system.opposite.bg}\`, surface \`${system.opposite.surface}\`, ink \`${system.opposite.ink}\`, accent \`${system.opposite.accent}\`)`,
    `- **Display Font:** ${resolved.displayFont}`,
    `- **Body Font:** ${resolved.bodyFont}`,
    `- **Mono Font:** ${resolved.monoFont}`,
    `- **Type Scale:** xs \`${system.typographyScale.xs}\` | sm \`${system.typographyScale.sm}\` | base \`${system.typographyScale.base}\` | lg \`${system.typographyScale.lg}\` | xl \`${system.typographyScale.xl}\` | display \`${system.typographyScale.display}\``,
    `- **Corner Radius:** ${system.radius}`,
    `- **Container Max Width:** ${design.tokens.geometry.containerMax}`,
    `- **Motion Curve:** ${design.tokens.geometry.motionDuration} ${design.tokens.geometry.motionEase}`,
  ].join("\n");
}

function buildCssPolarityBlock(
  palette: ComputedPolarityPalette,
  includeShared: boolean,
  resolved: ReturnType<typeof resolveRemixTokens>,
  system: DualPolaritySystem,
  design: DesignRecord
): string {
  const lines = [
    `  color-scheme: ${palette.mode};`,
    `  --tf-bg: ${palette.bg};`,
    `  --tf-surface: ${palette.surface};`,
    `  --tf-ink: ${palette.ink};`,
    `  --tf-muted: ${palette.muted};`,
    `  --tf-accent: ${palette.accent};`,
    `  --tf-accent-ink: ${palette.accentInk};`,
    `  --tf-border: ${palette.border};`,
    `  --tf-success: ${palette.success};`,
    `  --tf-success-soft: ${palette.successSoft};`,
    `  --tf-warning: ${palette.warning};`,
    `  --tf-warning-soft: ${palette.warningSoft};`,
    `  --tf-danger: ${palette.danger};`,
    `  --tf-danger-soft: ${palette.dangerSoft};`,
    `  --tf-info: ${palette.info};`,
    `  --tf-info-soft: ${palette.infoSoft};`,
    `  --tf-accent-hover: ${palette.accentHover};`,
    `  --tf-accent-soft: ${palette.accentSoft};`,
    `  --tf-surface-hover: ${palette.surfaceHover};`,
    `  --tf-focus-ring: ${palette.focusRing};`,
    `  --tf-shadow-sm: ${palette.shadowSm};`,
    `  --tf-shadow-md: ${palette.shadowMd};`,
  ];

  if (includeShared) {
    lines.push(
      `  --tf-radius: ${system.radius};`,
      `  --tf-container-max: ${design.tokens.geometry.containerMax};`,
      `  --tf-border-width: ${design.tokens.geometry.borderWidth};`,
      `  --tf-motion-duration: ${design.tokens.geometry.motionDuration};`,
      `  --tf-motion-ease: ${design.tokens.geometry.motionEase};`,
      `  --tf-font-display: ${resolved.displayFont};`,
      `  --tf-font-body: ${resolved.bodyFont};`,
      `  --tf-font-mono: ${resolved.monoFont};`,
      `  --tf-text-xs: ${system.typographyScale.xs};`,
      `  --tf-text-sm: ${system.typographyScale.sm};`,
      `  --tf-text-base: ${system.typographyScale.base};`,
      `  --tf-text-lg: ${system.typographyScale.lg};`,
      `  --tf-text-xl: ${system.typographyScale.xl};`,
      `  --tf-text-display: ${system.typographyScale.display};`,
      ...SPACING_SCALE.map(([step, val]) => `  --tf-space-${step}: ${val};`)
    );
  }

  return lines.join("\n");
}

function buildCssVarsTokens(
  resolved: ReturnType<typeof resolveRemixTokens>,
  system: DualPolaritySystem,
  design: DesignRecord
): string {
  const safeLabel = sanitizeCssCommentText(
    formatBrandTitle(resolved.brandName, design.meta.title)
  );
  const safeFontsQuery = sanitizeCssCommentText(resolved.googleFontsQuery);
  const oppositeSelector =
    system.oppositeMode === "dark"
      ? '.dark, [data-theme="dark"]'
      : '.light, [data-theme="light"]';

  return `/* Tastefile Design Tokens (Plain CSS): ${safeLabel} */
/* Google Fonts: https://fonts.googleapis.com/css2?${safeFontsQuery}&display=swap */

:root {
${buildCssPolarityBlock(system.active, true, resolved, system, design)}
}

${oppositeSelector} {
${buildCssPolarityBlock(system.opposite, false, resolved, system, design)}
}
`;
}

function buildTailwindV4Tokens(
  resolved: ReturnType<typeof resolveRemixTokens>,
  system: DualPolaritySystem,
  design: DesignRecord
): string {
  const safeLabel = sanitizeCssCommentText(
    formatBrandTitle(resolved.brandName, design.meta.title)
  );
  const safeFontsQuery = sanitizeCssCommentText(resolved.googleFontsQuery);
  const oppositeSelector =
    system.oppositeMode === "dark"
      ? '.dark, [data-theme="dark"]'
      : '.light, [data-theme="light"]';

  return `/* Tastefile Design Tokens (Tailwind v4): ${safeLabel} */
/* Google Fonts: https://fonts.googleapis.com/css2?${safeFontsQuery}&display=swap */

:root {
${buildCssPolarityBlock(system.active, true, resolved, system, design)}
}

${oppositeSelector} {
${buildCssPolarityBlock(system.opposite, false, resolved, system, design)}
}

@theme inline {
  --color-canvas: var(--tf-bg);
  --color-surface: var(--tf-surface);
  --color-ink: var(--tf-ink);
  --color-muted: var(--tf-muted);
  --color-accent: var(--tf-accent);
  --color-accent-ink: var(--tf-accent-ink);
  --color-accent-hover: var(--tf-accent-hover);
  --color-accent-soft: var(--tf-accent-soft);
  --color-surface-hover: var(--tf-surface-hover);
  --color-focus-ring: var(--tf-focus-ring);
  --color-line: var(--tf-border);
  --color-success: var(--tf-success);
  --color-success-soft: var(--tf-success-soft);
  --color-warning: var(--tf-warning);
  --color-warning-soft: var(--tf-warning-soft);
  --color-danger: var(--tf-danger);
  --color-danger-soft: var(--tf-danger-soft);
  --color-info: var(--tf-info);
  --color-info-soft: var(--tf-info-soft);
  --radius-control: var(--tf-radius);
  --font-display: var(--tf-font-display);
  --font-body: var(--tf-font-body);
  --font-mono: var(--tf-font-mono);
  --shadow-sm: var(--tf-shadow-sm);
  --shadow-md: var(--tf-shadow-md);
}
`;
}

function buildShadcnPolarityBlock(
  palette: ComputedPolarityPalette,
  includeShared: boolean,
  resolved: ReturnType<typeof resolveRemixTokens>,
  system: DualPolaritySystem
): string {
  const secondaryBg = palette.surfaceHover;
  const secondaryFg =
    contrastRatio(palette.ink, secondaryBg) >= 4.5
      ? palette.ink
      : pickReadableInk(secondaryBg);
  const mutedBg = palette.surfaceHover;
  const mutedFg =
    contrastRatio(palette.muted, mutedBg) >= 4.5
      ? palette.muted
      : suggestAccessibleAccent(palette.muted, mutedBg, 4.55);
  const accentBg = palette.accentSoft;
  const accentFg =
    contrastRatio(palette.ink, accentBg) >= 4.5
      ? palette.ink
      : pickReadableInk(accentBg);
  const destructiveFg = pickReadableInk(palette.danger);

  const lines = [
    `  color-scheme: ${palette.mode};`,
    `  --background: ${palette.bg};`,
    `  --foreground: ${palette.ink};`,
    `  --card: ${palette.surface};`,
    `  --card-foreground: ${palette.ink};`,
    `  --popover: ${palette.surface};`,
    `  --popover-foreground: ${palette.ink};`,
    `  --primary: ${palette.accent};`,
    `  --primary-foreground: ${palette.accentInk};`,
    `  --secondary: ${secondaryBg};`,
    `  --secondary-foreground: ${secondaryFg};`,
    `  --muted: ${mutedBg};`,
    `  --muted-foreground: ${mutedFg};`,
    `  --accent: ${accentBg};`,
    `  --accent-foreground: ${accentFg};`,
    `  --destructive: ${palette.danger};`,
    `  --destructive-foreground: ${destructiveFg};`,
    `  --border: ${palette.border};`,
    `  --input: ${palette.border};`,
    `  --ring: ${palette.focusRing};`,
    `  --tf-success: ${palette.success};`,
    `  --tf-success-soft: ${palette.successSoft};`,
    `  --tf-warning: ${palette.warning};`,
    `  --tf-warning-soft: ${palette.warningSoft};`,
    `  --tf-danger: ${palette.danger};`,
    `  --tf-danger-soft: ${palette.dangerSoft};`,
    `  --tf-info: ${palette.info};`,
    `  --tf-info-soft: ${palette.infoSoft};`,
  ];

  if (includeShared) {
    lines.push(
      `  --radius: ${system.radius};`,
      `  --tf-font-display: ${resolved.displayFont};`,
      `  --tf-font-body: ${resolved.bodyFont};`,
      `  --tf-font-mono: ${resolved.monoFont};`
    );
  }

  return lines.join("\n");
}

function buildShadcnCssTokens(
  resolved: ReturnType<typeof resolveRemixTokens>,
  system: DualPolaritySystem,
  design: DesignRecord
): string {
  const safeLabel = sanitizeCssCommentText(
    formatBrandTitle(resolved.brandName, design.meta.title)
  );
  const safeFontsQuery = sanitizeCssCommentText(resolved.googleFontsQuery);

  const polarityBlocks =
    system.activeMode === "dark"
      ? `:root {
${buildShadcnPolarityBlock(system.active, true, resolved, system)}
}

.light,
[data-theme="light"] {
${buildShadcnPolarityBlock(system.light, false, resolved, system)}
}

.dark,
[data-theme="dark"] {
${buildShadcnPolarityBlock(system.dark, false, resolved, system)}
}`
      : `:root {
${buildShadcnPolarityBlock(system.active, true, resolved, system)}
}

.dark,
[data-theme="dark"] {
${buildShadcnPolarityBlock(system.dark, false, resolved, system)}
}`;

  return `/* Tastefile Design Tokens (shadcn/ui CSS Bridge): ${safeLabel} */
/* Google Fonts: https://fonts.googleapis.com/css2?${safeFontsQuery}&display=swap */

${polarityBlocks}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-success: var(--tf-success);
  --color-warning: var(--tf-warning);
  --color-danger: var(--tf-danger);
  --color-info: var(--tf-info);
  --radius-sm: max(0px, calc(var(--radius) - 2px));
  --radius-md: var(--radius);
  --radius-lg: calc(var(--radius) + 4px);
  --font-display: var(--tf-font-display);
  --font-sans: var(--tf-font-body);
  --font-mono: var(--tf-font-mono);
}
`;
}

function buildTailwindV3Tokens(
  resolved: ReturnType<typeof resolveRemixTokens>,
  system: DualPolaritySystem,
  design: DesignRecord
): string {
  const a = system.active;
  const config = {
    theme: {
      extend: {
        colors: {
          canvas: `var(--tf-bg, ${a.bg})`,
          surface: `var(--tf-surface, ${a.surface})`,
          ink: `var(--tf-ink, ${a.ink})`,
          muted: `var(--tf-muted, ${a.muted})`,
          accent: `var(--tf-accent, ${a.accent})`,
          "accent-ink": `var(--tf-accent-ink, ${a.accentInk})`,
          "accent-hover": `var(--tf-accent-hover, ${a.accentHover})`,
          "accent-soft": `var(--tf-accent-soft, ${a.accentSoft})`,
          "surface-hover": `var(--tf-surface-hover, ${a.surfaceHover})`,
          "focus-ring": `var(--tf-focus-ring, ${a.focusRing})`,
          line: `var(--tf-border, ${a.border})`,
          success: `var(--tf-success, ${a.success})`,
          "success-soft": `var(--tf-success-soft, ${a.successSoft})`,
          warning: `var(--tf-warning, ${a.warning})`,
          "warning-soft": `var(--tf-warning-soft, ${a.warningSoft})`,
          danger: `var(--tf-danger, ${a.danger})`,
          "danger-soft": `var(--tf-danger-soft, ${a.dangerSoft})`,
          info: `var(--tf-info, ${a.info})`,
          "info-soft": `var(--tf-info-soft, ${a.infoSoft})`,
        },
        borderRadius: {
          control: `var(--tf-radius, ${system.radius})`,
        },
        fontFamily: {
          display: splitFontList(resolved.displayFont),
          body: splitFontList(resolved.bodyFont),
          mono: splitFontList(resolved.monoFont),
        },
        boxShadow: {
          sm: `var(--tf-shadow-sm, ${a.shadowSm})`,
          md: `var(--tf-shadow-md, ${a.shadowMd})`,
        },
      },
    },
  };

  const safeLabel = sanitizeCssCommentText(
    formatBrandTitle(resolved.brandName, design.meta.title)
  );
  const filename = getTokenFilename(design.meta.slug, "tailwind-v3");
  return `// Tastefile Tailwind CSS v3 Theme Extension (ESM): ${safeLabel}
// Usage in tailwind.config.mjs:
//   import tastefile from './${filename}';
//   export default { theme: { extend: tastefile.theme.extend } };

export default ${JSON.stringify(config, null, 2)};
`;
}

function dtcgColorToken(
  hex: string,
  lightHex: string,
  darkHex: string,
  description: string,
  extraMeta?: Record<string, number>
) {
  return {
    $type: "color",
    $value: hex,
    $description: description,
    $extensions: {
      "dev.tastefile": {
        oklch: hexToApproxOklch(hex),
        modes: {
          light: lightHex,
          dark: darkHex,
        },
        ...(extraMeta ?? {}),
      },
    },
  };
}

function buildDtcgModeGroup(palette: ComputedPolarityPalette) {
  const token = (hex: string) => ({
    $type: "color",
    $value: hex,
    $extensions: {
      "dev.tastefile": {
        oklch: hexToApproxOklch(hex),
      },
    },
  });
  return {
    bg: token(palette.bg),
    surface: token(palette.surface),
    ink: token(palette.ink),
    muted: token(palette.muted),
    accent: token(palette.accent),
    accentInk: token(palette.accentInk),
    border: token(palette.border),
    success: token(palette.success),
    successSoft: token(palette.successSoft),
    warning: token(palette.warning),
    warningSoft: token(palette.warningSoft),
    danger: token(palette.danger),
    dangerSoft: token(palette.dangerSoft),
    info: token(palette.info),
    infoSoft: token(palette.infoSoft),
    accentHover: token(palette.accentHover),
    accentSoft: token(palette.accentSoft),
    surfaceHover: token(palette.surfaceHover),
    focusRing: token(palette.focusRing),
  };
}

function buildJsonTokens(
  resolved: ReturnType<typeof resolveRemixTokens>,
  system: DualPolaritySystem,
  design: DesignRecord
): string {
  const a = system.active;
  const l = system.light;
  const d = system.dark;

  const spacingTokens: Record<string, { $type: string; $value: string }> = {};
  for (const [step, val] of SPACING_SCALE) {
    spacingTokens[step] = { $type: "dimension", $value: val };
  }

  const payload = {
    $schema: "https://tr.designtokens.org/format/",
    $extensions: {
      "dev.tastefile": {
        source: "tastefile",
        slug: design.meta.slug,
        title: design.meta.title,
        brand: resolved.brandName,
        activeMode: system.activeMode,
        googleFontsQuery: resolved.googleFontsQuery,
      },
    },
    color: {
      bg: dtcgColorToken(a.bg, l.bg, d.bg, "Primary page canvas"),
      surface: dtcgColorToken(a.surface, l.surface, d.surface, "Cards, panels, drawers"),
      ink: dtcgColorToken(a.ink, l.ink, d.ink, "Primary text", {
        contrastVsBg: contrastRatio(a.ink, a.bg),
      }),
      muted: dtcgColorToken(a.muted, l.muted, d.muted, "Secondary text", {
        contrastVsBg: contrastRatio(a.muted, a.bg),
      }),
      accent: dtcgColorToken(a.accent, l.accent, d.accent, "Primary CTA and active focal state", {
        contrastVsBg: contrastRatio(a.accent, a.bg),
      }),
      accentInk: dtcgColorToken(a.accentInk, l.accentInk, d.accentInk, "Text on accent surface", {
        contrastVsAccent: contrastRatio(a.accentInk, a.accent),
      }),
      border: dtcgColorToken(a.border, l.border, d.border, "Hairline dividers and container borders"),
      status: {
        success: dtcgColorToken(a.success, l.success, d.success, "Positive or healthy status", {
          contrastVsSurface: contrastRatio(a.success, a.surface),
        }),
        successSoft: dtcgColorToken(a.successSoft, l.successSoft, d.successSoft, "Soft positive status surface"),
        warning: dtcgColorToken(a.warning, l.warning, d.warning, "Warning or caution status", {
          contrastVsSurface: contrastRatio(a.warning, a.surface),
        }),
        warningSoft: dtcgColorToken(a.warningSoft, l.warningSoft, d.warningSoft, "Soft warning status surface"),
        danger: dtcgColorToken(a.danger, l.danger, d.danger, "Error or destructive status", {
          contrastVsSurface: contrastRatio(a.danger, a.surface),
        }),
        dangerSoft: dtcgColorToken(a.dangerSoft, l.dangerSoft, d.dangerSoft, "Soft danger status surface"),
        info: dtcgColorToken(a.info, l.info, d.info, "Informational status", {
          contrastVsSurface: contrastRatio(a.info, a.surface),
        }),
        infoSoft: dtcgColorToken(a.infoSoft, l.infoSoft, d.infoSoft, "Soft info status surface"),
      },
      interactive: {
        accentHover: dtcgColorToken(a.accentHover, l.accentHover, d.accentHover, "Accent hover fill"),
        accentSoft: dtcgColorToken(a.accentSoft, l.accentSoft, d.accentSoft, "Subtle accent surface"),
        surfaceHover: dtcgColorToken(a.surfaceHover, l.surfaceHover, d.surfaceHover, "Interactive surface hover fill"),
        focusRing: dtcgColorToken(a.focusRing, l.focusRing, d.focusRing, "Keyboard focus ring outline"),
      },
      modes: {
        light: buildDtcgModeGroup(l),
        dark: buildDtcgModeGroup(d),
      },
    },
    typography: {
      fontFamily: {
        display: { $type: "fontFamily", $value: splitFontList(resolved.displayFont) },
        body: { $type: "fontFamily", $value: splitFontList(resolved.bodyFont) },
        mono: { $type: "fontFamily", $value: splitFontList(resolved.monoFont) },
      },
      fontSize: {
        xs: { $type: "dimension", $value: system.typographyScale.xs },
        sm: { $type: "dimension", $value: system.typographyScale.sm },
        base: { $type: "dimension", $value: system.typographyScale.base },
        lg: { $type: "dimension", $value: system.typographyScale.lg },
        xl: { $type: "dimension", $value: system.typographyScale.xl },
        display: { $type: "dimension", $value: system.typographyScale.display },
      },
    },
    radius: {
      control: { $type: "dimension", $value: system.radius },
    },
    spacing: spacingTokens,
    elevation: {
      sm: { $type: "shadow", $value: a.shadowSm },
      md: { $type: "shadow", $value: a.shadowMd },
    },
    geometry: {
      containerMax: { $type: "dimension", $value: design.tokens.geometry.containerMax },
      borderWidth: { $type: "dimension", $value: design.tokens.geometry.borderWidth },
      motionDuration: { $type: "duration", $value: design.tokens.geometry.motionDuration },
      motionEase: { $type: "cubicBezier", $value: design.tokens.geometry.motionEase },
    },
  };

  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function resolveTokenFormatForStack(
  stack: TargetStack,
  requested?: TokenFormat
): TokenFormat {
  if (requested) return requested;
  const stackObj = TARGET_STACKS.find((s) => s.id === stack);
  return stackObj?.defaultTokenFormat ?? "css-vars";
}

export function getTokenFilename(slug: string, tokenFormat: TokenFormat): string {
  if (tokenFormat === "none") return "";
  if (tokenFormat === "shadcn-css") return `${slug}-shadcn.css`;
  if (tokenFormat === "json") return `${slug}-tokens.json`;
  if (tokenFormat === "tailwind-v3") return `${slug}-tailwind.theme.mjs`;
  return `${slug}-tokens.css`;
}

export function getTokenMimeType(tokenFormat: TokenFormat): string {
  if (tokenFormat === "none") return "text/plain; charset=utf-8";
  if (tokenFormat === "json") return "application/json; charset=utf-8";
  if (tokenFormat === "tailwind-v3") return "application/javascript; charset=utf-8";
  return "text/css; charset=utf-8";
}

export function compileTokenFile(
  design: DesignRecord,
  remix: RemixState,
  tokenFormat: TokenFormat
): string {
  if (tokenFormat === "none") return "";
  const resolved = resolveRemixTokens(design.tokens, remix, design.meta.title);
  const system = buildDualPolaritySystem(design, remix, resolved);

  if (tokenFormat === "shadcn-css") {
    return buildShadcnCssTokens(resolved, system, design);
  }
  if (tokenFormat === "css-vars") {
    return buildCssVarsTokens(resolved, system, design);
  }
  if (tokenFormat === "tailwind-v3") {
    return buildTailwindV3Tokens(resolved, system, design);
  }
  if (tokenFormat === "json") {
    return buildJsonTokens(resolved, system, design);
  }
  return buildTailwindV4Tokens(resolved, system, design);
}

function interpolateTemplate(
  raw: string,
  resolved: ReturnType<typeof resolveRemixTokens>,
  stackGuidance: string
): string {
  return raw
    .replaceAll("{{brand}}", resolved.brandName)
    .replaceAll("{{bg}}", resolved.colors.bg)
    .replaceAll("{{surface}}", resolved.colors.surface)
    .replaceAll("{{ink}}", resolved.colors.ink)
    .replaceAll("{{muted}}", resolved.colors.muted)
    .replaceAll("{{accent}}", resolved.colors.accent)
    .replaceAll("{{accentInk}}", resolved.colors.accentInk)
    .replaceAll("{{border}}", resolved.colors.border)
    .replaceAll("{{radius}}", resolved.radius)
    .replaceAll("{{displayFont}}", resolved.displayFont)
    .replaceAll("{{bodyFont}}", resolved.bodyFont)
    .replaceAll("{{monoFont}}", resolved.monoFont)
    .replaceAll("{{stackGuidance}}", stackGuidance);
}

function extractMarkdownSection(markdown: string, headingKeyword: string): string {
  const lines = markdown.split(/\r?\n/);
  const headingRe = new RegExp(`^##\\s+(?:\\d+\\.\\s*)?${headingKeyword}\\b`, "i");
  const startIdx = lines.findIndex((line) => headingRe.test(line));
  if (startIdx === -1) return "";
  let endIdx = lines.length;
  for (let i = startIdx + 1; i < lines.length; i++) {
    if (/^##\s/.test(lines[i])) {
      endIdx = i;
      break;
    }
  }
  return lines.slice(startIdx + 1, endIdx).join("\n");
}

function extractTopAntiPatterns(
  interpolatedDesignMd: string,
  limit = 5
): string[] {
  const sectionBody = extractMarkdownSection(interpolatedDesignMd, "Anti-Patterns");
  if (sectionBody) {
    const bullets = sectionBody
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /^[-*]\s+/.test(line))
      .map((line) => line.replace(/^[-*]\s+/, "").trim())
      .filter(Boolean);
    if (bullets.length > 0) {
      return bullets.slice(0, limit);
    }
  }
  return [
    "Never violate WCAG AA contrast (>= 4.5:1 for text, >= 3:1 for focus rings).",
    "Never introduce unapproved colors, neon glows, or generic purple gradients.",
    "Never hardcode single-polarity colors when dual light/dark tokens are active.",
    "Never ship controls smaller than 44px on mobile or omit visible focus outlines.",
  ];
}

function compileCanonicalDesignMd(
  design: DesignRecord,
  resolved: ReturnType<typeof resolveRemixTokens>,
  system: DualPolaritySystem,
  stackObj: (typeof TARGET_STACKS)[number],
  adoptionMode: AdoptionMode,
  interpolatedDesignMd: string
): string {
  const titleLabel = formatBrandTitle(resolved.brandName, design.meta.title);
  const canonicalTokens = buildCanonicalTokenSection(
    resolved,
    system,
    design,
    "## 3. Active Design Tokens"
  );

  // Strip leading # H1 from raw DESIGN.md and demote any stray H1 headings inside body
  let body = interpolatedDesignMd.trim().replace(/^#\s+[^\n]+\r?\n*/, "");
  body = body.replace(/^#\s+/gm, "## ");

  // Replace existing "## 3. Design Tokens" (or "## Design Tokens") in place to prevent 2x token tables
  const tokenSectionRe =
    /^##\s+(?:\d+\.\s*)?Design Tokens\b[^\n]*\r?\n[\s\S]*?(?=^##\s|$)/im;
  if (tokenSectionRe.test(body)) {
    body = body.replace(tokenSectionRe, () => `${canonicalTokens}\n\n`);
  } else {
    body = `${canonicalTokens}\n\n${body}`;
  }

  const headerLines = [
    `<!-- Generated by Tastefile (${design.meta.slug}) | Stack: ${stackObj.label} | Mode: ${adoptionMode} -->`,
    `# DESIGN.md: ${titleLabel}`,
    "",
    `- **Source System:** ${design.meta.title} (\`${design.meta.slug}\`) | **Vibe:** ${design.meta.vibe} | **Dials:** ENERGY ${design.meta.dials.energy}/3, RHYTHM ${design.meta.dials.rhythm}/3, MOTION ${design.meta.dials.motion}/3`,
    `- **Active Polarity:** ${system.activeMode} (${remixPolarityNote(design.meta.themeMode, system.activeMode)}) | **Stack:** ${stackObj.label} | **Mode:** ${adoptionMode === "existing" ? "Existing App" : "Start Fresh"}`,
    `- **Active Typography & Geometry:** Display ${resolved.displayFont} | Body ${resolved.bodyFont} | Mono ${resolved.monoFont} | Radius \`${system.radius}\``,
  ];

  if (resolved.isCustomized) {
    headerLines.push(
      "",
      `> **Active Remix Source of Truth:** The active polarity (\`${system.activeMode}\`), palette (accent \`${system.active.accent}\`, canvas \`${system.active.bg}\`), typography, and corner radius (\`${system.radius}\`) in **Active Design Tokens** below are authoritative and supersede any default prose references.`
    );
  }

  const sections = [
    headerLines.join("\n"),
    "",
    body.trim(),
    "",
    "## Stack Implementation Contract",
    stackObj.guidance,
  ];

  if (adoptionMode === "existing") {
    sections.push("", EXISTING_CODEBASE_RULES);
  }

  return `${sections.join("\n")}\n`;
}

function remixPolarityNote(
  defaultMode: "light" | "dark",
  activeMode: "light" | "dark"
): string {
  return defaultMode === activeMode
    ? "default"
    : `inverted from default ${defaultMode}`;
}

function resolveDefaultSpecPath(
  slug: string,
  adoptionMode: AdoptionMode,
  explicitSpecPath?: string
): string {
  if (
    explicitSpecPath === "DESIGN.md" ||
    explicitSpecPath === `.tastefile/${slug}-DESIGN.md`
  ) {
    return explicitSpecPath;
  }
  return adoptionMode === "existing"
    ? `.tastefile/${slug}-DESIGN.md`
    : "DESIGN.md";
}

function buildLeanAgentWrapper(
  kind: "claude-md" | "agents-md" | "gemini-md" | "cursor-mdc",
  design: DesignRecord,
  resolved: ReturnType<typeof resolveRemixTokens>,
  system: DualPolaritySystem,
  stackObj: (typeof TARGET_STACKS)[number],
  adoptionMode: AdoptionMode,
  specRelPath: string,
  antiPatterns: string[]
): string {
  const brandLabel = formatBrandTitle(resolved.brandName, design.meta.title);
  const a = system.active;
  const modeGuidance =
    adoptionMode === "existing"
      ? `Existing App: Preserve existing framework, routing, and architecture. Apply tokens incrementally to new or refactored UI only.`
      : `Start Fresh: Scaffold new UI using \`./${specRelPath}\` and the exported token file as the visual baseline.`;

  let heading: string;
  let leadLine: string;
  if (kind === "claude-md") {
    heading = `# CLAUDE.md: ${brandLabel} UI Rules`;
    leadLine = `Before creating or editing UI files in Claude Code, read \`./${specRelPath}\` for full component contracts and verification checklists.`;
  } else if (kind === "agents-md") {
    heading = `# AGENTS.md: ${brandLabel} Visual Contract`;
    leadLine = `Repository UI contract for Codex, Antigravity, OpenCode, and compatible agents. Read \`./${specRelPath}\` for full component contracts.`;
  } else if (kind === "gemini-md") {
    heading = `# GEMINI.md: ${brandLabel} UI Instructions`;
    leadLine = `Workspace UI rules for Gemini CLI. Reference \`./${specRelPath}\` whenever creating or updating frontend views, styles, or tokens.`;
  } else {
    heading = `# ${brandLabel} Design Rules`;
    leadLine = `Apply this visual system to matching UI files. Read \`./${specRelPath}\` for complete component contracts and verification criteria.`;
  }

  const lines = [
    heading,
    "",
    leadLine,
    "",
    "## Core Identity",
    `- **System:** ${design.meta.title} (${design.meta.vibe}, ${system.activeMode} polarity; ENERGY ${design.meta.dials.energy}/3, RHYTHM ${design.meta.dials.rhythm}/3, MOTION ${design.meta.dials.motion}/3)`,
    `- **Direction:** ${design.meta.tagline.en}`,
    "",
    "## Active Tokens",
    `- **Core:** bg \`${a.bg}\` | surface \`${a.surface}\` | ink \`${a.ink}\` | muted \`${a.muted}\` | accent \`${a.accent}\` (ink \`${a.accentInk}\`) | border \`${a.border}\``,
    `- **Status:** success \`${a.success}\` | warning \`${a.warning}\` | danger \`${a.danger}\` | info \`${a.info}\` | focus \`${a.focusRing}\``,
    `- **Type & Radius:** display ${resolved.displayFont} | body ${resolved.bodyFont} | mono ${resolved.monoFont} | radius \`${system.radius}\``,
    "",
    "## Anti-Patterns",
    ...antiPatterns.slice(0, 5).map((item) => `- ${item}`),
    "",
    "## Stack & Adoption",
    `- **Stack:** ${stackObj.guidance}`,
    `- **Mode:** ${modeGuidance}`,
    `- **Full Spec:** \`./${specRelPath}\``,
  ];

  if (kind === "cursor-mdc") {
    const descriptionScalar = toYamlDoubleQuotedScalar(
      `Tastefile ${design.meta.title} design system rules for ${resolved.brandName}`
    );
    return [
      "---",
      `description: ${descriptionScalar}`,
      `globs: ${JSON.stringify(CURSOR_UI_GLOBS)}`,
      "alwaysApply: false",
      "---",
      "",
      ...lines,
    ].join("\n") + "\n";
  }

  return `${lines.join("\n")}\n`;
}

export function compileDesignExport(
  design: DesignRecord,
  format: AgentFormat,
  stack: TargetStack,
  remix: RemixState,
  options: CompileExportOptions = {}
): { content: string; filename: string; mimeType: string } {
  const resolved = resolveRemixTokens(design.tokens, remix, design.meta.title);
  const system = buildDualPolaritySystem(design, remix, resolved);
  const stackObj =
    TARGET_STACKS.find((s) => s.id === stack) ??
    TARGET_STACKS.find((s) => s.id === "nextjs-tailwind") ??
    TARGET_STACKS[0];
  const adoptionMode: AdoptionMode = options.adoptionMode ?? "greenfield";

  if (format === "css-tokens") {
    const tokenFormat = resolveTokenFormatForStack(
      stackObj.id,
      options.tokenFormat
    );
    return {
      content: compileTokenFile(design, remix, tokenFormat),
      filename: getTokenFilename(design.meta.slug, tokenFormat),
      mimeType: getTokenMimeType(tokenFormat),
    };
  }

  const interpolatedDesignMd = interpolateTemplate(
    design.designMd.replace(/\r\n/g, "\n"),
    resolved,
    stackObj.guidance
  );
  const interpolatedPrompt = interpolateTemplate(
    design.promptMd,
    resolved,
    stackObj.guidance
  );

  if (format === "design-md") {
    return {
      content: compileCanonicalDesignMd(
        design,
        resolved,
        system,
        stackObj,
        adoptionMode,
        interpolatedDesignMd
      ),
      filename: "DESIGN.md",
      mimeType: "text/markdown; charset=utf-8",
    };
  }

  const specRelPath = resolveDefaultSpecPath(
    design.meta.slug,
    adoptionMode,
    options.specPath
  );
  const antiPatterns = extractTopAntiPatterns(interpolatedDesignMd, 5);

  if (format === "prompt") {
    const promptTitle = formatPromptTitle(resolved.brandName, design.meta.title);
    const tokenSection = buildCanonicalTokenSection(
      resolved,
      system,
      design,
      "## Active Design Tokens"
    );

    if (adoptionMode === "existing") {
      const content = [
        `# Build Prompt: ${promptTitle} (Existing App Integration)`,
        "",
        `Apply the ${design.meta.title} visual system to new or refactored UI screens in ${resolved.brandName} without altering existing application architecture, routing, or data models. Reference \`./${specRelPath}\` for full component contracts.`,
        "",
        tokenSection,
        "",
        "## Anti-Patterns",
        ...antiPatterns.map((item) => `- ${item}`),
        "",
        "## Stack Requirements",
        stackObj.guidance,
        "",
        EXISTING_CODEBASE_RULES,
      ].join("\n");
      return {
        content: `${content}\n`,
        filename: `${design.meta.slug}-prompt.md`,
        mimeType: "text/markdown; charset=utf-8",
      };
    }

    const content = [
      `# Build Prompt: ${promptTitle}`,
      "",
      interpolatedPrompt.trim(),
      "",
      tokenSection,
      "",
      "## Stack Requirements",
      stackObj.guidance,
    ].join("\n");
    return {
      content: `${content}\n`,
      filename: `${design.meta.slug}-prompt.md`,
      mimeType: "text/markdown; charset=utf-8",
    };
  }

  if (format === "cursor-mdc") {
    return {
      content: buildLeanAgentWrapper(
        "cursor-mdc",
        design,
        resolved,
        system,
        stackObj,
        adoptionMode,
        specRelPath,
        antiPatterns
      ),
      filename: "tastefile-design.mdc",
      mimeType: "text/markdown; charset=utf-8",
    };
  }

  if (format === "claude-md") {
    return {
      content: buildLeanAgentWrapper(
        "claude-md",
        design,
        resolved,
        system,
        stackObj,
        adoptionMode,
        specRelPath,
        antiPatterns
      ),
      filename: "CLAUDE.md",
      mimeType: "text/markdown; charset=utf-8",
    };
  }

  if (format === "agents-md") {
    return {
      content: buildLeanAgentWrapper(
        "agents-md",
        design,
        resolved,
        system,
        stackObj,
        adoptionMode,
        specRelPath,
        antiPatterns
      ),
      filename: "AGENTS.md",
      mimeType: "text/markdown; charset=utf-8",
    };
  }

  return {
    content: buildLeanAgentWrapper(
      "gemini-md",
      design,
      resolved,
      system,
      stackObj,
      adoptionMode,
      specRelPath,
      antiPatterns
    ),
    filename: "GEMINI.md",
    mimeType: "text/markdown; charset=utf-8",
  };
}

function stripEmDashes(text: string): string {
  return text.replace(/\s*\u2014\s*/g, ", ");
}

function extractComponentContracts(
  interpolatedDesignMd: string,
  limit = 6
): string[] {
  const sectionBody = extractMarkdownSection(
    interpolatedDesignMd,
    "Component Contracts"
  );
  if (sectionBody) {
    const rawLines = sectionBody.split(/\r?\n/);
    const contracts: string[] = [];
    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i];
      if (!/^[-*]\s+/.test(line)) continue;
      let text = line.replace(/^[-*]\s+/, "").trim();
      // If a parent bullet ends with ":" (e.g. Buttons), fold its first two indented sub-bullets cleanly
      if (text.endsWith(":**") || text.endsWith(":")) {
        const subItems: string[] = [];
        let j = i + 1;
        while (j < rawLines.length && /^\s+[-*]\s+/.test(rawLines[j])) {
          subItems.push(rawLines[j].trim().replace(/^[-*]\s+/, "").trim());
          j++;
        }
        i = j - 1;
        if (subItems.length > 0) {
          text = `${text} ${subItems.slice(0, 2).join(" ")}`;
        }
      }
      if (text) {
        contracts.push(stripEmDashes(text));
      }
      if (contracts.length >= limit) break;
    }
    if (contracts.length > 0) {
      return contracts;
    }
  }
  return [
    "Buttons: Primary uses solid accent fill with >= 4.5:1 ink; secondary uses surface fill with 1px hairline border; destructive confirms irreversible actions.",
    "Forms: Visible linked labels, 1px hairline borders, >= 44px mobile touch height, and inline aria-invalid error feedback.",
    "Cards & Tables: Surface containers with 1px borders, tabular-nums on numeric figures, and horizontal scroll wrappers for narrow tables.",
    "Dialogs & Drawers: role='dialog', aria-modal='true', Escape and backdrop dismissal, focus trap, and focus restoration on close.",
    "States & Focus: Explicit empty, loading skeleton, and retryable error states, plus 2px :focus-visible outlines and prefers-reduced-motion support.",
  ];
}

function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).byteLength;
}

function getBundleAgentEntryPath(
  format: Exclude<AgentFormat, "design-md" | "css-tokens">,
  slug: string
): { path: string; description: string } {
  switch (format) {
    case "claude-md":
      return {
        path: "CLAUDE.md",
        description: "Lean Claude Code UI rules wrapper pointing to canonical spec",
      };
    case "cursor-mdc":
      return {
        path: ".cursor/rules/tastefile-design.mdc",
        description: "Scoped Cursor UI rule pointing to canonical spec",
      };
    case "agents-md":
      return {
        path: "AGENTS.md",
        description: "Lean multi-agent UI contract (Codex, Antigravity, OpenCode)",
      };
    case "gemini-md":
      return {
        path: "GEMINI.md",
        description: "Lean Gemini CLI UI rules wrapper pointing to canonical spec",
      };
    case "prompt":
      return {
        path: `${slug}-prompt.md`,
        description: "Master build prompt with active tokens and stack rules",
      };
  }
}

function getTokenBundleDescription(tokenFormat: Exclude<TokenFormat, "none">): string {
  switch (tokenFormat) {
    case "tailwind-v4":
      return "Tailwind CSS v4 @theme inline and dual light/dark CSS variables";
    case "shadcn-css":
      return "Drop-in shadcn/ui :root + .dark globals.css bridge and @theme inline";
    case "css-vars":
      return "Plain CSS :root and opposite-mode custom properties";
    case "tailwind-v3":
      return "Tailwind CSS v3 ESM theme.extend configuration module";
    case "json":
      return "W3C DTCG JSON design tokens with light and dark modes";
  }
}

function getTokenNextStep(
  tokenFormat: TokenFormat,
  tokenFilename: string,
  stack: TargetStack
): string {
  if (tokenFormat === "none" || !tokenFilename) {
    return "Reference the token table in the canonical DESIGN.md spec directly in your styling layer.";
  }
  if (tokenFormat === "shadcn-css") {
    return `Paste or \`@import "./${tokenFilename}";\` into your app \`globals.css\` after \`@import "tailwindcss";\`.`;
  }
  if (tokenFormat === "tailwind-v4") {
    return `Import \`@import "./${tokenFilename}";\` in your main CSS entry (\`globals.css\` or \`index.css\`) after \`@import "tailwindcss";\`.`;
  }
  if (tokenFormat === "css-vars") {
    return `Import \`${tokenFilename}\` in your root stylesheet or HTML \`<head>\` to expose all \`--tf-*\` custom properties.`;
  }
  if (tokenFormat === "tailwind-v3") {
    return `Import \`./${tokenFilename}\` inside \`tailwind.config.mjs\` and spread \`theme.extend\`.`;
  }
  return stack === "mobile-native"
    ? `Map the W3C DTCG tokens in \`${tokenFilename}\` into your native theme file (ThemeData, StyleSheet, SwiftUI, or Compose).`
    : `Load \`${tokenFilename}\` into your design token pipeline or Style Dictionary config.`;
}

export function buildStarterPackManifest(
  design: DesignRecord,
  format: AgentFormat,
  stack: TargetStack,
  remix: RemixState,
  options: CompileExportOptions = {}
): StarterPackFile[] {
  const adoptionMode: AdoptionMode = options.adoptionMode ?? "greenfield";
  const effectiveTokenFormat = resolveTokenFormatForStack(
    stack,
    options.tokenFormat
  );
  const specPath = resolveDefaultSpecPath(
    design.meta.slug,
    adoptionMode,
    options.specPath
  );
  const resolved = resolveRemixTokens(design.tokens, remix, design.meta.title);
  const system = buildDualPolaritySystem(design, remix, resolved);
  const stackObj =
    TARGET_STACKS.find((s) => s.id === stack) ??
    TARGET_STACKS.find((s) => s.id === "nextjs-tailwind") ??
    TARGET_STACKS[0];

  const files: StarterPackFile[] = [];

  // 1. Always include canonical compiled DESIGN.md spec so pointers always resolve
  const specCompiled = compileDesignExport(design, "design-md", stackObj.id, remix, {
    adoptionMode,
    tokenFormat: effectiveTokenFormat,
    specPath,
  });
  files.push({
    path: specPath,
    content: specCompiled.content,
    description:
      adoptionMode === "existing"
        ? "Canonical visual spec isolated under .tastefile/ for existing repos"
        : "Canonical DESIGN.md visual specification and verification contract",
    bytes: utf8ByteLength(specCompiled.content),
  });

  // 2. Include selected agent wrapper or prompt if format is not design-md / css-tokens
  let primaryAgentPath = specPath;
  if (
    format === "claude-md" ||
    format === "cursor-mdc" ||
    format === "agents-md" ||
    format === "gemini-md" ||
    format === "prompt"
  ) {
    const entryMeta = getBundleAgentEntryPath(format, design.meta.slug);
    const agentCompiled = compileDesignExport(design, format, stackObj.id, remix, {
      adoptionMode,
      tokenFormat: effectiveTokenFormat,
      specPath,
    });
    files.push({
      path: entryMeta.path,
      content: agentCompiled.content,
      description: entryMeta.description,
      bytes: utf8ByteLength(agentCompiled.content),
    });
    primaryAgentPath = entryMeta.path;
  }

  // 3. Include compiled token file when effective tokenFormat !== "none"
  let tokenFilename = "";
  if (effectiveTokenFormat !== "none") {
    const tokenContent = compileTokenFile(design, remix, effectiveTokenFormat);
    tokenFilename = getTokenFilename(design.meta.slug, effectiveTokenFormat);
    if (tokenContent && tokenFilename) {
      files.push({
        path: tokenFilename,
        content: tokenContent,
        description: getTokenBundleDescription(effectiveTokenFormat),
        bytes: utf8ByteLength(tokenContent),
      });
    }
  }

  // 4. Concise actionable TASTEFILE-INSTALL.md (~12-14 lines, zero em dashes)
  const brandLabel = stripEmDashes(
    formatBrandTitle(resolved.brandName, design.meta.title)
  );
  const modeLabel = adoptionMode === "existing" ? "Existing App" : "Start Fresh";
  const unzipStep =
    adoptionMode === "existing"
      ? `Extract this archive into your repository root (your existing DESIGN.md stays safe; spec is in \`${specPath}\`).`
      : "Extract this archive into your project root so the spec and agent rules resolve automatically.";
  const tokenStep = getTokenNextStep(effectiveTokenFormat, tokenFilename, stackObj.id);
  const agentStep = `Ask your coding agent to follow \`${primaryAgentPath}\` (and \`${specPath}\`) for all UI work.`;

  const installLines = [
    `# Tastefile Starter Pack: ${brandLabel}`,
    "",
    `Stack: ${stackObj.label} | Mode: ${modeLabel} | Polarity: ${system.activeMode} | Tokens: ${effectiveTokenFormat}`,
    "",
    "## Bundled Files",
    ...files.map((f) => `- \`${f.path}\`: ${f.description}`),
    "",
    "## Next Steps",
    `1. ${unzipStep}`,
    `2. ${tokenStep}`,
    `3. ${agentStep}`,
  ];
  const installContent = `${installLines.join("\n")}\n`;

  files.push({
    path: "TASTEFILE-INSTALL.md",
    content: installContent,
    description: "Quick-start install checklist for this starter pack",
    bytes: utf8ByteLength(installContent),
  });

  return files;
}

export function compileScreenPrompt(
  design: DesignRecord,
  remix: RemixState,
  screenGoal: string,
  stack: TargetStack,
  adoptionMode: AdoptionMode = "greenfield"
): string {
  const resolved = resolveRemixTokens(design.tokens, remix, design.meta.title);
  const system = buildDualPolaritySystem(design, remix, resolved);
  const stackObj =
    TARGET_STACKS.find((s) => s.id === stack) ??
    TARGET_STACKS.find((s) => s.id === "nextjs-tailwind") ??
    TARGET_STACKS[0];

  const sanitizedGoal = stripEmDashes(
    screenGoal
      .replace(/[\u0000-\u001f\u007f]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  ).slice(0, 400);

  const effectiveGoal =
    sanitizedGoal ||
    `Build a production UI screen for ${stripEmDashes(resolved.brandName)} using the ${stripEmDashes(design.meta.title)} visual system.`;

  const interpolatedDesignMd = interpolateTemplate(
    design.designMd.replace(/\r\n/g, "\n"),
    resolved,
    stackObj.guidance
  );
  const contracts = extractComponentContracts(interpolatedDesignMd, 6);
  const antiPatterns = extractTopAntiPatterns(interpolatedDesignMd, 5).map(
    stripEmDashes
  );

  const a = system.active;
  const o = system.opposite;
  const promptTitle = stripEmDashes(
    formatPromptTitle(resolved.brandName, design.meta.title)
  );
  const modeGuidance =
    adoptionMode === "existing"
      ? "Existing App: Preserve this repository's existing framework, routing, state management, and folder architecture. Integrate this screen cleanly without rewriting unrelated pages."
      : "Start Fresh: Scaffold this screen cleanly using the active tokens and component contracts below as the visual baseline.";

  const lines = [
    `# Screen Build Prompt: ${promptTitle}`,
    "",
    "## Target Screen Goal",
    effectiveGoal,
    "",
    "## System Direction & Stack",
    `- **Design System:** ${design.meta.title} (${design.meta.vibe}, ${system.activeMode} polarity; ENERGY ${design.meta.dials.energy}/3, RHYTHM ${design.meta.dials.rhythm}/3, MOTION ${design.meta.dials.motion}/3)`,
    `- **Brand:** ${stripEmDashes(resolved.brandName)}`,
    `- **Target Stack:** ${stackObj.label} (${stripEmDashes(stackObj.guidance)})`,
    `- **Adoption Mode:** ${modeGuidance}`,
    "",
    `## Active Design Tokens (${system.activeMode} mode)`,
    `- **Canvas & Surfaces:** bg \`${a.bg}\` (${hexToApproxOklch(a.bg)}) | surface \`${a.surface}\` | surface-hover \`${a.surfaceHover}\` | border \`${a.border}\``,
    `- **Typography Ink:** ink \`${a.ink}\` (${contrastRatio(a.ink, a.bg)}:1 vs bg) | muted \`${a.muted}\` (${contrastRatio(a.muted, a.bg)}:1 vs bg)`,
    `- **Primary Accent:** accent \`${a.accent}\` | accent-ink \`${a.accentInk}\` (${contrastRatio(a.accentInk, a.accent)}:1) | accent-hover \`${a.accentHover}\` | accent-soft \`${a.accentSoft}\` | focus-ring \`${a.focusRing}\``,
    `- **Semantic Status:** success \`${a.success}\` (soft \`${a.successSoft}\`) | warning \`${a.warning}\` (soft \`${a.warningSoft}\`) | danger \`${a.danger}\` (soft \`${a.dangerSoft}\`) | info \`${a.info}\` (soft \`${a.infoSoft}\`)`,
    `- **Opposite Mode (${system.oppositeMode}):** bg \`${o.bg}\` | surface \`${o.surface}\` | ink \`${o.ink}\` | muted \`${o.muted}\` | accent \`${o.accent}\` | border \`${o.border}\``,
    `- **Fonts:** display ${resolved.displayFont} | body ${resolved.bodyFont} | mono ${resolved.monoFont}`,
    `- **Type Scale:** xs \`${system.typographyScale.xs}\` | sm \`${system.typographyScale.sm}\` | base \`${system.typographyScale.base}\` | lg \`${system.typographyScale.lg}\` | xl \`${system.typographyScale.xl}\` | display \`${system.typographyScale.display}\``,
    `- **Geometry & Motion:** radius \`${system.radius}\` | container-max \`${design.tokens.geometry.containerMax}\` | border-width \`${design.tokens.geometry.borderWidth}\` | motion \`${design.tokens.geometry.motionDuration} ${design.tokens.geometry.motionEase}\``,
    "",
    "## Component Contracts",
    ...contracts.map((item) => `- ${item}`),
    "",
    "## Anti-Patterns",
    ...antiPatterns.map((item) => `- ${item}`),
    "",
    "## Verification Checklist",
    `- Confirm text, muted labels, primary CTA, and status pills meet WCAG AA contrast (>= 4.5:1) in both ${system.activeMode} and ${system.oppositeMode} polarities.`,
    "- Confirm all interactive controls on mobile meet the 44px x 44px minimum tap target size.",
    "- Confirm zero horizontal page scroll or clipped layouts at 390px mobile viewport width.",
    "- Confirm explicit empty, loading (skeleton), and error (with retry action) states are implemented.",
    `- Confirm full keyboard navigation (Tab, Enter/Space, Escape) with visible 2px :focus-visible outlines (\`${a.focusRing}\`) and prefers-reduced-motion support.`,
    "- Confirm semantic HTML landmarks, a single H1, tabular-nums on numeric readouts, and zero em dashes in UI copy.",
  ];

  return `${lines.join("\n")}\n`;
}

export function compileSectionPrompt(
  design: DesignRecord,
  sectionContent: string,
  stack: TargetStack,
  remix: RemixState,
  adoptionMode: AdoptionMode = "greenfield"
): string {
  const resolved = resolveRemixTokens(design.tokens, remix, design.meta.title);
  const stackObj =
    TARGET_STACKS.find((s) => s.id === stack) ??
    TARGET_STACKS.find((s) => s.id === "nextjs-tailwind") ??
    TARGET_STACKS[0];
  const lines = [
    interpolateTemplate(sectionContent, resolved, stackObj.guidance).trim(),
    "",
    "---",
    `Tokens: bg=${resolved.colors.bg}, surface=${resolved.colors.surface}, ink=${resolved.colors.ink}, muted=${resolved.colors.muted}, accent=${resolved.colors.accent}, border=${resolved.colors.border}, radius=${resolved.radius}`,
    `Fonts: display=${resolved.displayFont} | body=${resolved.bodyFont}`,
    `Stack: ${stackObj.label} (${stackObj.guidance})`,
  ];
  if (adoptionMode === "existing") {
    lines.push(
      "Existing Codebase Mode: Integrate into existing components/styles without rewriting unrelated routes or architecture."
    );
  }
  return lines.join("\n");
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function applyRemixToPreviewHtml(
  html: string,
  design: DesignRecord,
  remix: RemixState
): string {
  const resolved = resolveRemixTokens(design.tokens, remix, design.meta.title);
  const overrideStyle = `<style id="tastefile-baked-remix">
:root {
  --tf-bg: ${resolved.colors.bg};
  --tf-surface: ${resolved.colors.surface};
  --tf-ink: ${resolved.colors.ink};
  --tf-muted: ${resolved.colors.muted};
  --tf-accent: ${resolved.colors.accent};
  --tf-accent-ink: ${resolved.colors.accentInk};
  --tf-border: ${resolved.colors.border};
  --tf-radius: ${resolved.radius};
  --tf-font-display: ${resolved.displayFont};
  --tf-font-body: ${resolved.bodyFont};
  --tf-font-mono: ${resolved.monoFont};
}
</style>`;

  let output = html;
  if (
    resolved.googleFontsQuery &&
    resolved.googleFontsQuery !== design.tokens.typography.googleFontsQuery
  ) {
    const fontLink = `<link id="tf-google-font" rel="stylesheet" href="https://fonts.googleapis.com/css2?${resolved.googleFontsQuery}&display=swap" />`;
    const tfGoogleFontRe = /<link\b[^>]*\bid=["']tf-google-font["'][^>]*>/i;
    const anyGoogleFontCssRe =
      /<link\b[^>]*\bhref=["']https?:\/\/fonts\.googleapis\.com\/css2?\?[^"']*["'][^>]*>/i;

    if (tfGoogleFontRe.test(output)) {
      output = output.replace(tfGoogleFontRe, () => fontLink);
    } else if (anyGoogleFontCssRe.test(output)) {
      output = output.replace(anyGoogleFontCssRe, () => fontLink);
    } else {
      output = output.replace("</head>", () => `${fontLink}\n</head>`);
    }
  }

  const existingOverrideRe =
    /<style\b[^>]*\bid=["']tastefile-baked-remix["'][^>]*>[\s\S]*?<\/style>/i;
  if (existingOverrideRe.test(output)) {
    output = output.replace(existingOverrideRe, () => overrideStyle);
  } else {
    output = output.replace("</head>", () => `${overrideStyle}\n</head>`);
  }

  if (remix.brandName.trim()) {
    const normalizedBrand = resolved.brandName
      .replace(/[\r\n\u0000-\u001f\u007f]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const escapedBrand = escapeHtml(normalizedBrand);
    output = output.replace(
      /<title>([\s\S]*?)<\/title>/i,
      (_match, existingTitle: string) => {
        const pipeIdx = existingTitle.indexOf("|");
        if (pipeIdx !== -1) {
          const suffix = existingTitle.slice(pipeIdx + 1).trim();
          return suffix
            ? `<title>${escapedBrand} | ${suffix}</title>`
            : `<title>${escapedBrand}</title>`;
        }
        return `<title>${escapedBrand}</title>`;
      }
    );
    output = output.replace(
      /(<[a-zA-Z0-9-]+\b[^>]*\bdata-tf-brand(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?[^>]*>)([^<]*)(<\/[a-zA-Z0-9-]+>)/g,
      (_match, openTag: string, _inner: string, closeTag: string) =>
        `${openTag}${escapedBrand}${closeTag}`
    );
  }

  return output;
}
