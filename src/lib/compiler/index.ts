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
  | "nextjs-tailwind"
  | "react-vite"
  | "astro"
  | "vanilla-html";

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

export const TARGET_STACKS: { id: TargetStack; label: string; guidance: string }[] = [
  {
    id: "nextjs-tailwind",
    label: "Next.js + Tailwind v4",
    guidance:
      "Implement with Next.js App Router, semantic React Server Components where possible, next/font/google for typography, and Tailwind CSS v4 @theme custom properties.",
  },
  {
    id: "react-vite",
    label: "React + Vite + Tailwind",
    guidance:
      "Implement as modular React + TypeScript components with Tailwind CSS v4 tokens defined in src/index.css and Google Fonts loaded in index.html.",
  },
  {
    id: "astro",
    label: "Astro + CSS / Tailwind",
    guidance:
      "Implement as zero-JS-by-default Astro components (.astro) with scoped styles or Tailwind v4 tokens, hydrating interactive islands only where needed.",
  },
  {
    id: "vanilla-html",
    label: "Single-File HTML/CSS/JS",
    guidance:
      "Implement as a clean standalone HTML document with CSS custom properties in :root, semantic HTML5 landmarks, and lightweight vanilla JavaScript.",
  },
];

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

function buildCssTokens(
  resolved: ReturnType<typeof resolveRemixTokens>,
  design: DesignRecord
): string {
  return `/* Tastefile Design Tokens: ${design.meta.title} (${resolved.brandName}) */
/* Google Fonts: https://fonts.googleapis.com/css2?${resolved.googleFontsQuery}&display=swap */

@theme {
  --color-canvas: ${resolved.colors.bg};
  --color-surface: ${resolved.colors.surface};
  --color-ink: ${resolved.colors.ink};
  --color-muted: ${resolved.colors.muted};
  --color-accent: ${resolved.colors.accent};
  --color-accent-ink: ${resolved.colors.accentInk};
  --color-line: ${resolved.colors.border};
  --radius-control: ${resolved.radius};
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
  --tf-radius: ${resolved.radius};
  --tf-font-display: ${resolved.displayFont};
  --tf-font-body: ${resolved.bodyFont};
  --tf-font-mono: ${resolved.monoFont};
}
`;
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
  remix: RemixState
): { content: string; filename: string } {
  const resolved = resolveRemixTokens(design.tokens, remix, design.meta.title);
  const stackObj =
    TARGET_STACKS.find((s) => s.id === stack) ?? TARGET_STACKS[0];
  const formatMeta =
    AGENT_FORMATS.find((f) => f.id === format) ?? AGENT_FORMATS[0];

  if (format === "css-tokens") {
    return {
      content: buildCssTokens(resolved, design),
      filename: `${design.meta.slug}-tokens.css`,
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

  if (format === "design-md") {
    const content = [
      `<!-- Generated by Tastefile (${design.meta.slug}) | Stack: ${stackObj.label} -->`,
      interpolatedDesignMd.trim(),
      "",
      "## Live Remix Token Override",
      tokenBlock,
      "",
      "## Stack Implementation Contract",
      stackObj.guidance,
    ].join("\n");
    return { content, filename: "DESIGN.md" };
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
    ].join("\n");
    return { content, filename: `${design.meta.slug}-prompt.md` };
  }

  if (format === "cursor-mdc") {
    const content = [
      "---",
      `description: Tastefile ${design.meta.title} design system rules for ${resolved.brandName}`,
      'globs: ["**/*.tsx", "**/*.jsx", "**/*.astro", "**/*.html", "**/*.css"]',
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
    ].join("\n");
    return { content, filename: formatMeta.filename };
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
      "",
      "## Full Visual Specification",
      interpolatedDesignMd.trim(),
    ].join("\n");
    return { content, filename: "CLAUDE.md" };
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
      "",
      interpolatedDesignMd.trim(),
    ].join("\n");
    return { content, filename: "AGENTS.md" };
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
    "",
    interpolatedDesignMd.trim(),
  ].join("\n");
  return { content, filename: "GEMINI.md" };
}

export function compileSectionPrompt(
  design: DesignRecord,
  sectionContent: string,
  stack: TargetStack,
  remix: RemixState
): string {
  const resolved = resolveRemixTokens(design.tokens, remix, design.meta.title);
  const stackObj =
    TARGET_STACKS.find((s) => s.id === stack) ?? TARGET_STACKS[0];
  return [
    interpolateTemplate(sectionContent, resolved, stackObj.guidance).trim(),
    "",
    "---",
    `Tokens: bg=${resolved.colors.bg}, surface=${resolved.colors.surface}, ink=${resolved.colors.ink}, muted=${resolved.colors.muted}, accent=${resolved.colors.accent}, border=${resolved.colors.border}, radius=${resolved.radius}`,
    `Fonts: display=${resolved.displayFont} | body=${resolved.bodyFont}`,
    `Stack: ${stackObj.label} (${stackObj.guidance})`,
  ].join("\n");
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
  if (resolved.googleFontsQuery && resolved.googleFontsQuery !== design.tokens.typography.googleFontsQuery) {
    const fontLink = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${resolved.googleFontsQuery}&display=swap">`;
    output = output.replace("</head>", `${fontLink}\n${overrideStyle}\n</head>`);
  } else {
    output = output.replace("</head>", `${overrideStyle}\n</head>`);
  }

  if (remix.brandName.trim()) {
    const escapedBrand = escapeHtml(resolved.brandName);
    output = output.replace(
      /(<[a-zA-Z0-9-]+\b[^>]*\bdata-tf-brand(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?[^>]*>)([^<]*)(<\/[a-zA-Z0-9-]+>)/g,
      (_match, openTag: string, _inner: string, closeTag: string) =>
        `${openTag}${escapedBrand}${closeTag}`
    );
  }

  return output;
}
