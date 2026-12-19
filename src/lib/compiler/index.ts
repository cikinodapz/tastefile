import type { DesignRecord } from "../registry/schema";
import { hexToApproxOklch, contrastRatio } from "../contrast";
import { resolveRemixTokens, type RemixState } from "../remix";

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
  | "css-vars"
  | "tailwind-v3"
  | "json"
  | "none";

export interface CompileExportOptions {
  adoptionMode?: AdoptionMode;
  tokenFormat?: TokenFormat;
}

export const AGENT_FORMATS: {
  id: AgentFormat;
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
    shortDesc: "Claude Code repo instructions",
  },
  {
    id: "cursor-mdc",
    label: "Cursor .mdc",
    filename: "tastefile-design.mdc",
    shortDesc: "Drop in .cursor/rules/",
  },
  {
    id: "agents-md",
    label: "AGENTS.md",
    filename: "AGENTS.md",
    shortDesc: "Codex, Antigravity, OpenCode",
  },
  {
    id: "gemini-md",
    label: "GEMINI.md",
    filename: "GEMINI.md",
    shortDesc: "Gemini CLI instructions",
  },
  {
    id: "css-tokens",
    label: "Tailwind v4 CSS",
    filename: "tastefile-tokens.css",
    shortDesc: "@theme and CSS custom properties",
  },
];

export const TOKEN_FORMATS: {
  id: TokenFormat;
  label: string;
  shortDesc: string;
}[] = [
  {
    id: "tailwind-v4",
    label: "Tailwind v4 (@theme)",
    shortDesc: "@theme and :root CSS variables",
  },
  {
    id: "css-vars",
    label: "Plain CSS (:root)",
    shortDesc: "Standard CSS custom properties without @theme",
  },
  {
    id: "tailwind-v3",
    label: "Tailwind v3 Config",
    shortDesc: "tailwind.config theme.extend snippet",
  },
  {
    id: "json",
    label: "JSON Tokens",
    shortDesc: "Universal tokens for mobile, backend, or custom engines",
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
      "Implement with Next.js App Router, semantic React Server Components where possible, next/font/google for typography, and Tailwind CSS v4 @theme custom properties.",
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

const EXISTING_CODEBASE_RULES = [
  "## Existing Codebase Integration Rules",
  "- **Preserve existing architecture:** Keep this repository's existing framework, routing, state management, backend APIs, and folder conventions intact.",
  "- **Map tokens to existing styling:** Translate the HEX/OKLCH palette, typography, radius, and spacing tokens above into the styling system already used by this codebase (CSS variables, Tailwind config, UI library theme provider, or native theme objects).",
  "- **Adopt incrementally:** Apply this visual contract to new UI components and screens you create or explicitly refactor; avoid unrequested rewrites of unrelated existing pages.",
].join("\n");

function buildTokenTable(
  resolved: ReturnType<typeof resolveRemixTokens>,
  design: DesignRecord
): string {
  const rows = [
    ["--tf-bg", resolved.colors.bg, hexToApproxOklch(resolved.colors.bg), "Primary page canvas"],
    ["--tf-surface", resolved.colors.surface, hexToApproxOklch(resolved.colors.surface), "Cards, panels, drawers"],
    ["--tf-ink", resolved.colors.ink, hexToApproxOklch(resolved.colors.ink), `Primary text (${contrastRatio(resolved.colors.ink, resolved.colors.bg)}:1 vs bg)`],
    ["--tf-muted", resolved.colors.muted, hexToApproxOklch(resolved.colors.muted), `Secondary text (${contrastRatio(resolved.colors.muted, resolved.colors.bg)}:1 vs bg)`],
    ["--tf-accent", resolved.colors.accent, hexToApproxOklch(resolved.colors.accent), "Primary CTA and active focal state"],
    ["--tf-accent-ink", resolved.colors.accentInk, hexToApproxOklch(resolved.colors.accentInk), "Text on accent surface"],
    ["--tf-border", resolved.colors.border, hexToApproxOklch(resolved.colors.border), "Hairline dividers and container borders"],
  ];

  const tableLines = rows
    .map(([token, hex, oklch, role]) => `| \`${token}\` | \`${hex}\` | \`${oklch}\` | ${role} |`)
    .join("\n");

  return [
    "### Active Remixed Tokens",
    "",
    "| Token | HEX | OKLCH | Role |",
    "| :--- | :--- | :--- | :--- |",
    tableLines,
    "",
    `- **Display Font:** ${resolved.displayFont}`,
    `- **Body Font:** ${resolved.bodyFont}`,
    `- **Mono Font:** ${resolved.monoFont}`,
    `- **Corner Radius:** ${resolved.radius}`,
    `- **Container Max Width:** ${design.tokens.geometry.containerMax}`,
    `- **Motion Curve:** ${design.tokens.geometry.motionDuration} ${design.tokens.geometry.motionEase}`,
  ].join("\n");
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
  const escaped = singleLine
    .replaceAll("\\", "\\\\")
    .replaceAll('"', '\\"');
  return `"${escaped}"`;
}

function buildCssTokens(
  resolved: ReturnType<typeof resolveRemixTokens>,
  design: DesignRecord
): string {
  const safeTitle = sanitizeCssCommentText(design.meta.title);
  const safeBrand = sanitizeCssCommentText(resolved.brandName);
  const safeFontsQuery = sanitizeCssCommentText(resolved.googleFontsQuery);
  return `/* Tastefile Design Tokens: ${safeTitle} (${safeBrand}) */
/* Google Fonts: https://fonts.googleapis.com/css2?${safeFontsQuery}&display=swap */

@theme {
  --color-canvas: ${resolved.colors.bg};
  --color-surface: ${resolved.colors.surface};
  --color-ink: ${resolved.colors.ink};
  --color-muted: ${resolved.colors.muted};
  --color-accent: ${resolved.colors.accent};
  --color-accent-ink: ${resolved.colors.accentInk};
  --color-line: ${resolved.colors.border};
  --radius-control: ${radiusOrFallback(resolved.radius)};
  --font-display: ${resolved.displayFont};
  --font-body: ${resolved.bodyFont};
  --font-mono: ${resolved.monoFont};
}

:root {
  --tf-bg: ${resolved.colors.bg};
  --tf-surface: ${resolved.colors.surface};
  --tf-ink: ${resolved.colors.ink};
  --tf-muted: ${resolved.colors.muted};
  --tf-accent: ${resolved.colors.accent};
  --tf-accent-ink: ${resolved.colors.accentInk};
  --tf-border: ${resolved.colors.border};
  --tf-radius: ${radiusOrFallback(resolved.radius)};
  --tf-font-display: ${resolved.displayFont};
  --tf-font-body: ${resolved.bodyFont};
  --tf-font-mono: ${resolved.monoFont};
}
`;
}

function radiusOrFallback(radius: string): string {
  return radius || "8px";
}

function buildCssVarsTokens(
  resolved: ReturnType<typeof resolveRemixTokens>,
  design: DesignRecord
): string {
  const safeTitle = sanitizeCssCommentText(design.meta.title);
  const safeBrand = sanitizeCssCommentText(resolved.brandName);
  const safeFontsQuery = sanitizeCssCommentText(resolved.googleFontsQuery);
  return `/* Tastefile Design Tokens (Plain CSS): ${safeTitle} (${safeBrand}) */
/* Google Fonts: https://fonts.googleapis.com/css2?${safeFontsQuery}&display=swap */

:root {
  --tf-bg: ${resolved.colors.bg};
  --tf-surface: ${resolved.colors.surface};
  --tf-ink: ${resolved.colors.ink};
  --tf-muted: ${resolved.colors.muted};
  --tf-accent: ${resolved.colors.accent};
  --tf-accent-ink: ${resolved.colors.accentInk};
  --tf-border: ${resolved.colors.border};
  --tf-radius: ${radiusOrFallback(resolved.radius)};
  --tf-font-display: ${resolved.displayFont};
  --tf-font-body: ${resolved.bodyFont};
  --tf-font-mono: ${resolved.monoFont};
}
`;
}

function splitFontList(fontStack: string): string[] {
  return fontStack
    .split(",")
    .map((part) => part.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
}

function buildTailwindV3Tokens(
  resolved: ReturnType<typeof resolveRemixTokens>,
  design: DesignRecord
): string {
  const extendTheme = {
    colors: {
      canvas: resolved.colors.bg,
      surface: resolved.colors.surface,
      ink: resolved.colors.ink,
      muted: resolved.colors.muted,
      accent: resolved.colors.accent,
      "accent-ink": resolved.colors.accentInk,
      line: resolved.colors.border,
    },
    borderRadius: {
      control: radiusOrFallback(resolved.radius),
    },
    fontFamily: {
      display: splitFontList(resolved.displayFont),
      body: splitFontList(resolved.bodyFont),
      mono: splitFontList(resolved.monoFont),
    },
  };

  const safeTitle = sanitizeCssCommentText(design.meta.title);
  const safeBrand = sanitizeCssCommentText(resolved.brandName);
  return `// Tastefile Tailwind CSS v3 Theme Extension: ${safeTitle} (${safeBrand})
// Usage in tailwind.config.js: theme: { extend: require('./${design.meta.slug}-tailwind.theme.js') }

module.exports = ${JSON.stringify(extendTheme, null, 2)};
`;
}

function buildJsonTokens(
  resolved: ReturnType<typeof resolveRemixTokens>,
  design: DesignRecord
): string {
  const payload = {
    source: "tastefile",
    slug: design.meta.slug,
    title: design.meta.title,
    brand: resolved.brandName,
    colors: {
      bg: { hex: resolved.colors.bg, oklch: hexToApproxOklch(resolved.colors.bg) },
      surface: { hex: resolved.colors.surface, oklch: hexToApproxOklch(resolved.colors.surface) },
      ink: {
        hex: resolved.colors.ink,
        oklch: hexToApproxOklch(resolved.colors.ink),
        contrastVsBg: contrastRatio(resolved.colors.ink, resolved.colors.bg),
      },
      muted: {
        hex: resolved.colors.muted,
        oklch: hexToApproxOklch(resolved.colors.muted),
        contrastVsBg: contrastRatio(resolved.colors.muted, resolved.colors.bg),
      },
      accent: { hex: resolved.colors.accent, oklch: hexToApproxOklch(resolved.colors.accent) },
      accentInk: { hex: resolved.colors.accentInk, oklch: hexToApproxOklch(resolved.colors.accentInk) },
      border: { hex: resolved.colors.border, oklch: hexToApproxOklch(resolved.colors.border) },
    },
    typography: {
      displayFont: resolved.displayFont,
      bodyFont: resolved.bodyFont,
      monoFont: resolved.monoFont,
      googleFontsQuery: resolved.googleFontsQuery,
      scale: design.tokens.typography.scale,
    },
    geometry: {
      radius: radiusOrFallback(resolved.radius),
      containerMax: design.tokens.geometry.containerMax,
      borderWidth: design.tokens.geometry.borderWidth,
      motionEase: design.tokens.geometry.motionEase,
      motionDuration: design.tokens.geometry.motionDuration,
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

export function compileTokenFile(
  design: DesignRecord,
  stack: TargetStack,
  remix: RemixState,
  requestedFormat?: TokenFormat
): { content: string; filename: string; mimeType: string; format: TokenFormat } {
  const resolved = resolveRemixTokens(design.tokens, remix, design.meta.title);
  const format = resolveTokenFormatForStack(stack, requestedFormat);

  if (format === "none") {
    return {
      content: "",
      filename: "",
      mimeType: "text/plain; charset=utf-8",
      format,
    };
  }
  if (format === "css-vars") {
    return {
      content: buildCssVarsTokens(resolved, design),
      filename: `${design.meta.slug}-tokens.css`,
      mimeType: "text/css; charset=utf-8",
      format,
    };
  }
  if (format === "tailwind-v3") {
    return {
      content: buildTailwindV3Tokens(resolved, design),
      filename: `${design.meta.slug}-tailwind.theme.js`,
      mimeType: "application/javascript; charset=utf-8",
      format,
    };
  }
  if (format === "json") {
    return {
      content: buildJsonTokens(resolved, design),
      filename: `${design.meta.slug}-tokens.json`,
      mimeType: "application/json; charset=utf-8",
      format,
    };
  }
  return {
    content: buildCssTokens(resolved, design),
    filename: `${design.meta.slug}-tokens.css`,
    mimeType: "text/css; charset=utf-8",
    format: "tailwind-v4",
  };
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

export function compileDesignExport(
  design: DesignRecord,
  format: AgentFormat,
  stack: TargetStack,
  remix: RemixState,
  options: CompileExportOptions = {}
): { content: string; filename: string; mimeType: string } {
  const resolved = resolveRemixTokens(design.tokens, remix, design.meta.title);
  const stackObj =
    TARGET_STACKS.find((s) => s.id === stack) ??
    TARGET_STACKS.find((s) => s.id === "nextjs-tailwind") ??
    TARGET_STACKS[0];
  const formatMeta =
    AGENT_FORMATS.find((f) => f.id === format) ?? AGENT_FORMATS[0];
  const adoptionMode: AdoptionMode = options.adoptionMode ?? "greenfield";

  if (format === "css-tokens") {
    const tokenOut = compileTokenFile(design, stackObj.id, remix, options.tokenFormat);
    return {
      content: tokenOut.content,
      filename: tokenOut.filename,
      mimeType: tokenOut.mimeType,
    };
  }

  const tokenBlock = buildTokenTable(resolved, design);
  const interpolatedDesignMd = interpolateTemplate(
    design.designMd,
    resolved,
    stackObj.guidance
  );
  const interpolatedPrompt = interpolateTemplate(
    design.promptMd,
    resolved,
    stackObj.guidance
  );
  const existingSection =
    adoptionMode === "existing" ? `\n\n${EXISTING_CODEBASE_RULES}` : "";

  if (format === "design-md") {
    const content = [
      `<!-- Generated by Tastefile (${design.meta.slug}) | Stack: ${stackObj.label} | Mode: ${adoptionMode} -->`,
      interpolatedDesignMd.trim(),
      "",
      "## Live Remix Token Override",
      tokenBlock,
      "",
      "## Stack Implementation Contract",
      stackObj.guidance,
    ].join("\n") + existingSection;
    return { content, filename: "DESIGN.md", mimeType: "text/markdown; charset=utf-8" };
  }

  if (format === "prompt") {
    const content = [
      `# Build Prompt: ${resolved.brandName} (Based on ${design.meta.title})`,
      "",
      interpolatedPrompt.trim(),
      "",
      tokenBlock,
      "",
      "## Stack Requirements",
      stackObj.guidance,
    ].join("\n") + existingSection;
    return {
      content,
      filename: `${design.meta.slug}-prompt.md`,
      mimeType: "text/markdown; charset=utf-8",
    };
  }

  if (format === "cursor-mdc") {
    const descriptionScalar = toYamlDoubleQuotedScalar(
      `Tastefile ${design.meta.title} design system rules for ${resolved.brandName}`
    );
    const content = [
      "---",
      `description: ${descriptionScalar}`,
      `globs: ${JSON.stringify(stackObj.globs)}`,
      "alwaysApply: true",
      "---",
      "",
      `# ${resolved.brandName} Design Rules (${design.meta.title})`,
      "",
      "Apply this visual system on every UI page, section, and component you edit.",
      "",
      tokenBlock,
      "",
      interpolatedDesignMd.trim(),
      "",
      "## Stack Requirements",
      stackObj.guidance,
    ].join("\n") + existingSection;
    return {
      content,
      filename: formatMeta.filename,
      mimeType: "text/markdown; charset=utf-8",
    };
  }

  if (format === "claude-md") {
    const content = [
      `# CLAUDE.md: ${resolved.brandName} UI System (${design.meta.title})`,
      "",
      "Before editing any UI component, read the token table and visual rules below. Do not introduce unapproved colors, generic purple gradients, or unrequested decorative badges.",
      "",
      tokenBlock,
      "",
      "## Architecture & Stack",
      stackObj.guidance,
      existingSection.trimStart(),
      "",
      "## Full Visual Specification",
      interpolatedDesignMd.trim(),
    ]
      .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
      .join("\n");
    return {
      content,
      filename: "CLAUDE.md",
      mimeType: "text/markdown; charset=utf-8",
    };
  }

  if (format === "agents-md") {
    const content = [
      `# AGENTS.md: Visual Contract for ${resolved.brandName}`,
      "",
      `Source System: Tastefile / ${design.meta.title} (${design.meta.vibe})`,
      `Dials: ENERGY ${design.meta.dials.energy}/3 | RHYTHM ${design.meta.dials.rhythm}/3 | MOTION ${design.meta.dials.motion}/3`,
      "",
      tokenBlock,
      "",
      "## Engineering Stack",
      stackObj.guidance,
      existingSection.trimStart(),
      "",
      interpolatedDesignMd.trim(),
    ]
      .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
      .join("\n");
    return {
      content,
      filename: "AGENTS.md",
      mimeType: "text/markdown; charset=utf-8",
    };
  }

  const content = [
    `# GEMINI.md: ${resolved.brandName} Design Specification`,
    "",
    `Use these tokens and layout rules whenever generating or updating frontend files for ${resolved.brandName}.`,
    "",
    tokenBlock,
    "",
    "## Target Stack",
    stackObj.guidance,
    existingSection.trimStart(),
    "",
    interpolatedDesignMd.trim(),
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n");
  return {
    content,
    filename: "GEMINI.md",
    mimeType: "text/markdown; charset=utf-8",
  };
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
