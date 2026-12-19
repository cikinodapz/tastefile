#!/usr/bin/env node
/**
 * Tastefile CLI Installer
 * Zero-dependency CLI to install Tastefile design systems & tokens into any project.
 *
 * Usage:
 *   tastefile list [--url http://localhost:3000]
 *   tastefile add <slug> [options]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_DESIGNS_DIR = path.resolve(__dirname, "..", "designs");
const DEFAULT_URL = process.env.TASTEFILE_URL || "http://localhost:3000";

const VALID_AGENTS = [
  "agents-md",
  "claude-md",
  "cursor-mdc",
  "gemini-md",
  "design-md",
  "prompt",
];

const AGENT_PATHS = {
  "agents-md": "AGENTS.md",
  "claude-md": "CLAUDE.md",
  "cursor-mdc": path.join(".cursor", "rules", "tastefile-design.mdc"),
  "gemini-md": "GEMINI.md",
  "design-md": "DESIGN.md",
};

const POINTER_ELIGIBLE_FILES = new Set(["AGENTS.md", "CLAUDE.md", "GEMINI.md"]);

const STACK_CONFIG = {
  agnostic: {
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
  "nextjs-tailwind": {
    guidance:
      "Implement with Next.js App Router, semantic React Server Components where possible, next/font/google for typography, and Tailwind CSS v4 @theme custom properties.",
    globs: ["**/*.tsx", "**/*.jsx", "**/*.css"],
    defaultTokenFormat: "tailwind-v4",
  },
  "react-vite": {
    guidance:
      "Implement as modular React + TypeScript components with Tailwind CSS v4 tokens defined in src/index.css and Google Fonts loaded in index.html.",
    globs: ["**/*.tsx", "**/*.jsx", "**/*.css"],
    defaultTokenFormat: "tailwind-v4",
  },
  astro: {
    guidance:
      "Implement as zero-JS-by-default Astro components (.astro) with scoped styles or Tailwind v4 tokens, hydrating interactive islands only where needed.",
    globs: ["**/*.astro", "**/*.tsx", "**/*.css", "**/*.html"],
    defaultTokenFormat: "tailwind-v4",
  },
  "vue-nuxt": {
    guidance:
      "Implement with clean Vue 3 / Nuxt Single-File Components (<script setup>, semantic templates) and bind visual tokens via CSS custom properties or your existing Tailwind setup.",
    globs: ["**/*.vue", "**/*.ts", "**/*.css"],
    defaultTokenFormat: "css-vars",
  },
  sveltekit: {
    guidance:
      "Implement with idiomatic Svelte components (.svelte), scoped styles or Tailwind tokens, and semantic HTML landmarks.",
    globs: ["**/*.svelte", "**/*.ts", "**/*.css"],
    defaultTokenFormat: "css-vars",
  },
  "tailwind-v3": {
    guidance:
      "Map Tastefile tokens into theme.extend in tailwind.config.* and plain CSS :root custom properties. Do not use Tailwind v4 @theme syntax.",
    globs: ["**/*.tsx", "**/*.jsx", "**/*.vue", "**/*.svelte", "**/*.html", "**/*.css"],
    defaultTokenFormat: "tailwind-v3",
  },
  "server-templates": {
    guidance:
      "Implement using the project's existing server-side templates and partials with semantic HTML5 landmarks, progressive enhancement, and plain :root CSS custom properties.",
    globs: ["**/*.blade.php", "**/*.html", "**/*.erb", "**/*.jinja*", "**/*.templ", "**/*.css"],
    defaultTokenFormat: "css-vars",
  },
  "mobile-native": {
    guidance:
      "Translate Tastefile HEX colors, contrast pairs, typographic scale, spacing rhythm, and corner radius directly into native theme tokens (Flutter ThemeData, React Native StyleSheet/theme, SwiftUI Color/Font, or Jetpack Compose MaterialTheme).",
    globs: ["**/*.dart", "**/*.tsx", "**/*.jsx", "**/*.swift", "**/*.kt"],
    defaultTokenFormat: "json",
  },
  "vanilla-html": {
    guidance:
      "Implement as a clean standalone HTML document with CSS custom properties in :root, semantic HTML5 landmarks, and lightweight vanilla JavaScript.",
    globs: ["**/*.html", "**/*.css", "**/*.js"],
    defaultTokenFormat: "css-vars",
  },
};

const VALID_TOKEN_FORMATS = new Set([
  "auto",
  "tailwind-v4",
  "css-vars",
  "tailwind-v3",
  "json",
  "none",
]);

const VALID_STRATEGIES = new Set(["auto", "reference", "replace", "skip"]);
const VALID_ADOPT_MODES = new Set(["auto", "existing", "greenfield"]);

const FONT_PAIRINGS = {
  "editorial-swiss": {
    displayFont: "'Instrument Serif', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    monoFont: "'IBM Plex Mono', monospace",
    googleFontsQuery:
      "family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500",
  },
  "architect-grotesk": {
    displayFont: "'Syne', system-ui, sans-serif",
    bodyFont: "'Manrope', system-ui, sans-serif",
    monoFont: "'IBM Plex Mono', monospace",
    googleFontsQuery:
      "family=Syne:wght@600;700;800&family=Manrope:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500",
  },
  "editorial-classic": {
    displayFont: "'Newsreader', Georgia, serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    monoFont: "'IBM Plex Mono', monospace",
    googleFontsQuery:
      "family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500",
  },
  "technical-clean": {
    displayFont: "'Bricolage Grotesque', system-ui, sans-serif",
    bodyFont: "'Public Sans', system-ui, sans-serif",
    monoFont: "'IBM Plex Mono', monospace",
    googleFontsQuery:
      "family=Bricolage+Grotesque:wght@600;700&family=Public+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500",
  },
};

const RADIUS_VALUES = {
  sharp: "2px",
  balanced: "8px",
  soft: "16px",
};

const EXISTING_CODEBASE_RULES = [
  "## Existing Codebase Integration Rules",
  "- **Preserve existing architecture:** Keep this repository's existing framework, routing, state management, backend APIs, and folder conventions intact.",
  "- **Map tokens to existing styling:** Translate the HEX/OKLCH palette, typography, radius, and spacing tokens above into the styling system already used by this codebase (CSS variables, Tailwind config, UI library theme provider, or native theme objects).",
  "- **Adopt incrementally:** Apply this visual contract to new UI components and screens you create or explicitly refactor; avoid unrequested rewrites of unrelated existing pages.",
].join("\n");

function printHelp() {
  console.log(`
Tastefile CLI Installer
Install verified DESIGN.md specs, agent rules, and design tokens into any project.

COMMANDS
  list                              List available templates from Tastefile
  add <slug> [options]              Install a template into the current project

OPTIONS
  --url <baseUrl>                   Tastefile server URL (default: ${DEFAULT_URL})
  --agent <list>                    agents-md, claude-md, cursor-mdc, gemini-md, design-md, prompt, or all
                                    (comma-separated supported, e.g. --agent agents-md,design-md)
  --stack <stack>                   agnostic | nextjs-tailwind | react-vite | astro | vue-nuxt |
                                    sveltekit | tailwind-v3 | server-templates | mobile-native | vanilla-html
  --adopt <auto|existing|greenfield>
                                    Project adoption mode (default: auto-detected)
  --existing                        Shorthand for --adopt existing
  --strategy <auto|reference|replace|skip>
                                    How to handle existing AGENTS.md / CLAUDE.md / GEMINI.md (default: auto)
  --tokens <auto|tailwind-v4|css-vars|tailwind-v3|json|none>
                                    Token output format (default: auto per stack)
  --tokens-out <path>               Custom relative output path for the token file
  --no-css                          Alias for --tokens none
  --brand "<name>"                  Inject custom brand name
  --accent "#hex"                   Override accent hex color
  --mode <default|inverted|light|dark>
                                    Override surface polarity
  --radius <original|sharp|balanced|soft>
                                    Override corner radius preset
  --font <id>                       original | editorial-swiss | architect-grotesk | editorial-classic | technical-clean
  --html                            Also save <slug>-preview.html reference preview
  --inject                          Prepend @import for CSS tokens into globals.css / index.css
  --dry-run                         Show planned file actions without writing anything
  --force, -f                       Overwrite existing files without prompting
  --yes, -y                         Skip interactive prompts (use defaults / flags)
  --help, -h                        Show this help message

EXAMPLES
  tastefile list
  tastefile add fulcrum-growth
  tastefile add fulcrum-growth --existing --tokens json -y
  tastefile add fulcrum-growth --agent agents-md --strategy reference --dry-run
  tastefile add pulse-ops --agent claude-md --inject -y
`);
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const positionals = [];
  const opts = {
    url: DEFAULT_URL,
    agent: "",
    stack: "",
    adopt: "auto",
    strategy: "auto",
    tokens: "auto",
    tokensOut: "",
    brand: "",
    accent: "",
    mode: "default",
    radius: "original",
    font: "original",
    html: false,
    inject: false,
    dryRun: false,
    force: false,
    yes: false,
    help: false,
  };

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--help" || a === "-h") opts.help = true;
    else if (a === "--force" || a === "-f") opts.force = true;
    else if (a === "--yes" || a === "-y") opts.yes = true;
    else if (a === "--no-css") opts.tokens = "none";
    else if (a === "--css") opts.tokens = "auto";
    else if (a === "--existing") opts.adopt = "existing";
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--html") opts.html = true;
    else if (a === "--inject") opts.inject = true;
    else if (a.startsWith("--url=")) opts.url = a.slice(6);
    else if (a === "--url" && args[i + 1]) opts.url = args[++i];
    else if (a.startsWith("--agent=")) opts.agent = a.slice(8);
    else if (a === "--agent" && args[i + 1]) opts.agent = args[++i];
    else if (a.startsWith("--stack=")) opts.stack = a.slice(8);
    else if (a === "--stack" && args[i + 1]) opts.stack = args[++i];
    else if (a.startsWith("--adopt=")) opts.adopt = a.slice(8);
    else if (a === "--adopt" && args[i + 1]) opts.adopt = args[++i];
    else if (a.startsWith("--strategy=")) opts.strategy = a.slice(11);
    else if (a === "--strategy" && args[i + 1]) opts.strategy = args[++i];
    else if (a.startsWith("--tokens=")) opts.tokens = a.slice(9);
    else if (a === "--tokens" && args[i + 1]) opts.tokens = args[++i];
    else if (a.startsWith("--tokens-out=")) opts.tokensOut = a.slice(13);
    else if (a === "--tokens-out" && args[i + 1]) opts.tokensOut = args[++i];
    else if (a.startsWith("--brand=")) opts.brand = a.slice(8);
    else if (a === "--brand" && args[i + 1]) opts.brand = args[++i];
    else if (a.startsWith("--accent=")) opts.accent = a.slice(9);
    else if (a === "--accent" && args[i + 1]) opts.accent = args[++i];
    else if (a.startsWith("--mode=")) opts.mode = a.slice(7);
    else if (a === "--mode" && args[i + 1]) opts.mode = args[++i];
    else if (a.startsWith("--radius=")) opts.radius = a.slice(9);
    else if (a === "--radius" && args[i + 1]) opts.radius = args[++i];
    else if (a.startsWith("--font=")) opts.font = a.slice(7);
    else if (a === "--font" && args[i + 1]) opts.font = args[++i];
    else if (!a.startsWith("-")) positionals.push(a);
  }

  return { positionals, opts };
}

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

function detectTailwindState(cwd) {
  const pkg = readJsonSafe(path.join(cwd, "package.json"));
  if (!pkg) return { hasTw: false, isTw3: false, isTw4: false };
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  if (!deps.tailwindcss) return { hasTw: false, isTw3: false, isTw4: false };
  const twVersion = String(deps.tailwindcss);
  const isTw3 = /(^|[~^<>=\s])3\./.test(twVersion);
  const isTwLegacy = /(^|[~^<>=\s])[0-2]\./.test(twVersion);
  return { hasTw: true, isTw3, isTw4: !isTw3 && !isTwLegacy };
}

function detectProjectStack(cwd, twState = detectTailwindState(cwd)) {
  const exists = (rel) => fs.existsSync(path.join(cwd, rel));
  const pkg = readJsonSafe(path.join(cwd, "package.json"));
  if (pkg) {
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    const isTw3 = twState.isTw3;
    if (deps["react-native"] || deps.expo) return "mobile-native";
    if (deps.next) return isTw3 ? "tailwind-v3" : "nextjs-tailwind";
    if (deps.nuxt || deps.vue) return isTw3 ? "tailwind-v3" : "vue-nuxt";
    if (deps["@sveltejs/kit"] || deps.svelte) return isTw3 ? "tailwind-v3" : "sveltekit";
    if (deps.astro) return isTw3 ? "tailwind-v3" : "astro";
    if (deps.react || deps.vite) return isTw3 ? "tailwind-v3" : "react-vite";
    if (isTw3) return "tailwind-v3";
    return "agnostic";
  }

  if (exists("pubspec.yaml") || (exists("ios") && exists("android"))) {
    return "mobile-native";
  }
  if (
    exists("composer.json") ||
    exists("manage.py") ||
    exists("Gemfile") ||
    exists("templates")
  ) {
    return "server-templates";
  }
  return "agnostic";
}

function detectExistingProject(cwd) {
  const markers = [
    "package.json",
    ".git",
    "src",
    "app",
    "pubspec.yaml",
    "pyproject.toml",
    "composer.json",
    "Gemfile",
    "go.mod",
    "Cargo.toml",
    "AGENTS.md",
    "CLAUDE.md",
    "GEMINI.md",
  ];
  return markers.some((rel) => fs.existsSync(path.join(cwd, rel)));
}

function defaultTokenFormatForProject(stack, twState) {
  if (stack === "mobile-native") return "json";
  if (stack === "tailwind-v3" || twState.isTw3) return "tailwind-v3";
  if (twState.isTw4) return "tailwind-v4";
  return "css-vars";
}

function inspectProject(cwd, opts) {
  const twState = detectTailwindState(cwd);
  const rawStack =
    opts.stack && opts.stack !== "auto"
      ? opts.stack
      : detectProjectStack(cwd, twState);
  const stack = STACK_CONFIG[rawStack] ? rawStack : "agnostic";

  const adoptionMode =
    opts.adopt === "existing" || opts.adopt === "greenfield"
      ? opts.adopt
      : detectExistingProject(cwd)
        ? "existing"
        : "greenfield";

  const requestedTokens = opts.tokens || "auto";
  const tokenFormat =
    requestedTokens === "auto"
      ? defaultTokenFormatForProject(stack, twState)
      : requestedTokens;

  return { stack, adoptionMode, tokenFormat };
}

function detectDefaultAgent(cwd, adoptionMode) {
  if (fs.existsSync(path.join(cwd, ".cursor"))) return "cursor-mdc";
  if (fs.existsSync(path.join(cwd, "CLAUDE.md"))) return "claude-md";
  if (fs.existsSync(path.join(cwd, "GEMINI.md"))) return "gemini-md";
  if (fs.existsSync(path.join(cwd, "AGENTS.md"))) return "agents-md";
  return adoptionMode === "existing" ? "design-md" : "agents-md";
}

function resolveTokenOutputPath(cwd, slug, tokenFormat, customOut) {
  if (customOut) return customOut;
  if (tokenFormat === "tailwind-v3") return `${slug}-tailwind.theme.js`;
  if (tokenFormat === "json") {
    const dtDir = path.join(cwd, "design-tokens");
    if (fs.existsSync(dtDir) && fs.statSync(dtDir).isDirectory()) {
      return path.join("design-tokens", `${slug}-tokens.json`);
    }
    return `${slug}-tokens.json`;
  }

  const isNonWebSrc =
    fs.existsSync(path.join(cwd, "Cargo.toml")) ||
    fs.existsSync(path.join(cwd, "go.mod")) ||
    fs.existsSync(path.join(cwd, "pyproject.toml")) ||
    fs.existsSync(path.join(cwd, "pubspec.yaml"));

  const candidates = isNonWebSrc
    ? ["styles", path.join("static", "css")]
    : [
        path.join("src", "app"),
        path.join("app", "assets", "stylesheets"),
        "app",
        path.join("src", "styles"),
        path.join("resources", "css"),
        "src",
        "styles",
        path.join("static", "css"),
      ];

  for (const rel of candidates) {
    const abs = path.join(cwd, rel);
    if (fs.existsSync(abs) && fs.statSync(abs).isDirectory()) {
      return path.join(rel, `${slug}-tokens.css`);
    }
  }
  return `${slug}-tokens.css`;
}

function findMainCssFile(cwd) {
  const candidates = [
    path.join("src", "app", "globals.css"),
    path.join("app", "globals.css"),
    path.join("src", "index.css"),
    path.join("src", "styles", "global.css"),
    path.join("src", "styles", "globals.css"),
    path.join("resources", "css", "app.css"),
  ];
  for (const rel of candidates) {
    if (fs.existsSync(path.join(cwd, rel))) return rel;
  }
  return null;
}

function hasLocalDesigns() {
  return fs.existsSync(LOCAL_DESIGNS_DIR);
}

function readLocalDesignList() {
  if (!hasLocalDesigns()) return [];
  return fs
    .readdirSync(LOCAL_DESIGNS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const metaPath = path.join(LOCAL_DESIGNS_DIR, d.name, "meta.json");
      if (!fs.existsSync(metaPath)) return null;
      return { meta: JSON.parse(fs.readFileSync(metaPath, "utf8")) };
    })
    .filter(Boolean);
}

function normalizePolarity(mode, themeMode) {
  if (mode === "inverted" || mode === "default") return mode;
  if (mode === "dark") return themeMode === "dark" ? "default" : "inverted";
  if (mode === "light") return themeMode === "light" ? "default" : "inverted";
  return "default";
}

function normalizeHexLocal(hex) {
  const cleaned = String(hex || "").trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      "#" +
      cleaned
        .split("")
        .map((ch) => ch + ch)
        .join("")
        .toLowerCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return "#111110";
}

function hexToRgbLocal(hex) {
  const norm = normalizeHexLocal(hex).slice(1);
  return [
    parseInt(norm.slice(0, 2), 16),
    parseInt(norm.slice(2, 4), 16),
    parseInt(norm.slice(4, 6), 16),
  ];
}

function relativeLuminanceLocal(hex) {
  const [r, g, b] = hexToRgbLocal(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.03928
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatioLocal(foregroundHex, backgroundHex) {
  const l1 = relativeLuminanceLocal(foregroundHex);
  const l2 = relativeLuminanceLocal(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

function hexToApproxOklchLocal(hex) {
  const [r8, g8, b8] = hexToRgbLocal(hex);
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const r = toLinear(r8);
  const g = toLinear(g8);
  const b = toLinear(b8);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bVal = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.sqrt(a * a + bVal * bVal);
  let H = (Math.atan2(bVal, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return `oklch(${(L * 100).toFixed(1)}% ${C.toFixed(3)} ${C < 0.002 ? 0 : Math.round(H)})`;
}

function pickInkLocal(hex) {
  const darkInk = "#111110";
  const lightInk = "#f6f5f0";
  return contrastRatioLocal(darkInk, hex) >= contrastRatioLocal(lightInk, hex)
    ? darkInk
    : lightInk;
}

function splitFontList(fontStack) {
  return fontStack
    .split(",")
    .map((part) => part.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
}

function localExportFallback(slug, format, stack, opts, context) {
  const dir = path.join(LOCAL_DESIGNS_DIR, slug);
  if (!fs.existsSync(dir)) {
    throw new Error(`Design "${slug}" not found locally or on server.`);
  }
  const meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
  const tokens = JSON.parse(fs.readFileSync(path.join(dir, "tokens.json"), "utf8"));
  const designMdRaw = fs.readFileSync(path.join(dir, "DESIGN.md"), "utf8");
  const promptRaw = fs.readFileSync(path.join(dir, "prompt.md"), "utf8");
  const polarity = normalizePolarity(opts.mode, meta.themeMode);
  const base = polarity === "inverted" ? tokens.invertedColors : tokens.colors;
  const accentHex =
    opts.accent && /^#?(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(opts.accent.trim())
      ? normalizeHexLocal(opts.accent)
      : base.accent;
  const colors = {
    bg: base.bg,
    surface: base.surface,
    ink: base.ink,
    muted: base.muted,
    accent: accentHex,
    accentInk: pickInkLocal(accentHex),
    border: base.border,
  };
  const pairing = FONT_PAIRINGS[opts.font] || null;
  const displayFont = pairing?.displayFont || tokens.typography.displayFont;
  const bodyFont = pairing?.bodyFont || tokens.typography.bodyFont;
  const monoFont = pairing?.monoFont || tokens.typography.monoFont;
  const googleFontsQuery =
    pairing?.googleFontsQuery || tokens.typography.googleFontsQuery;

  const radius =
    opts.radius !== "original" && RADIUS_VALUES[opts.radius]
      ? RADIUS_VALUES[opts.radius]
      : tokens.geometry.radius;
  const brand = (opts.brand || "").trim() || meta.title;
  const stackEntry = STACK_CONFIG[stack] || STACK_CONFIG.agnostic;
  const stackGuidance = stackEntry.guidance;
  const adoptionMode = context.adoptionMode;
  const tokenFormat = context.tokenFormat;

  const interpolate = (raw) =>
    raw
      .replaceAll("{{brand}}", brand)
      .replaceAll("{{bg}}", colors.bg)
      .replaceAll("{{surface}}", colors.surface)
      .replaceAll("{{ink}}", colors.ink)
      .replaceAll("{{muted}}", colors.muted)
      .replaceAll("{{accent}}", colors.accent)
      .replaceAll("{{accentInk}}", colors.accentInk)
      .replaceAll("{{border}}", colors.border)
      .replaceAll("{{radius}}", radius)
      .replaceAll("{{displayFont}}", displayFont)
      .replaceAll("{{bodyFont}}", bodyFont)
      .replaceAll("{{monoFont}}", monoFont)
      .replaceAll("{{stackGuidance}}", stackGuidance);

  if (format === "css-tokens") {
    if (tokenFormat === "none") {
      return { filename: "", content: "" };
    }
    if (tokenFormat === "css-vars") {
      return {
        filename: `${slug}-tokens.css`,
        content: `/* Tastefile Design Tokens (Plain CSS): ${meta.title} (${brand}) */\n/* Google Fonts: https://fonts.googleapis.com/css2?${googleFontsQuery}&display=swap */\n\n:root {\n  --tf-bg: ${colors.bg};\n  --tf-surface: ${colors.surface};\n  --tf-ink: ${colors.ink};\n  --tf-muted: ${colors.muted};\n  --tf-accent: ${colors.accent};\n  --tf-accent-ink: ${colors.accentInk};\n  --tf-border: ${colors.border};\n  --tf-radius: ${radius};\n  --tf-font-display: ${displayFont};\n  --tf-font-body: ${bodyFont};\n  --tf-font-mono: ${monoFont};\n}\n`,
      };
    }
    if (tokenFormat === "tailwind-v3") {
      const extendTheme = {
        colors: {
          canvas: colors.bg,
          surface: colors.surface,
          ink: colors.ink,
          muted: colors.muted,
          accent: colors.accent,
          "accent-ink": colors.accentInk,
          line: colors.border,
        },
        borderRadius: { control: radius },
        fontFamily: {
          display: splitFontList(displayFont),
          body: splitFontList(bodyFont),
          mono: splitFontList(monoFont),
        },
      };
      return {
        filename: `${slug}-tailwind.theme.js`,
        content: `// Tastefile Tailwind CSS v3 Theme Extension: ${meta.title} (${brand})\nmodule.exports = ${JSON.stringify(extendTheme, null, 2)};\n`,
      };
    }
    if (tokenFormat === "json") {
      return {
        filename: `${slug}-tokens.json`,
        content: `${JSON.stringify(
          {
            source: "tastefile",
            slug,
            title: meta.title,
            brand,
            colors: {
              bg: { hex: colors.bg, oklch: hexToApproxOklchLocal(colors.bg) },
              surface: {
                hex: colors.surface,
                oklch: hexToApproxOklchLocal(colors.surface),
              },
              ink: {
                hex: colors.ink,
                oklch: hexToApproxOklchLocal(colors.ink),
                contrastVsBg: contrastRatioLocal(colors.ink, colors.bg),
              },
              muted: {
                hex: colors.muted,
                oklch: hexToApproxOklchLocal(colors.muted),
                contrastVsBg: contrastRatioLocal(colors.muted, colors.bg),
              },
              accent: {
                hex: colors.accent,
                oklch: hexToApproxOklchLocal(colors.accent),
              },
              accentInk: {
                hex: colors.accentInk,
                oklch: hexToApproxOklchLocal(colors.accentInk),
              },
              border: {
                hex: colors.border,
                oklch: hexToApproxOklchLocal(colors.border),
              },
            },
            typography: {
              displayFont,
              bodyFont,
              monoFont,
              googleFontsQuery,
              scale: tokens.typography.scale,
            },
            geometry: {
              radius: radius || "8px",
              containerMax: tokens.geometry.containerMax,
              borderWidth: tokens.geometry.borderWidth,
              motionEase: tokens.geometry.motionEase,
              motionDuration: tokens.geometry.motionDuration,
            },
          },
          null,
          2
        )}\n`,
      };
    }
    return {
      filename: `${slug}-tokens.css`,
      content: `/* Tastefile Design Tokens: ${meta.title} (${brand}) */\n/* Google Fonts: https://fonts.googleapis.com/css2?${googleFontsQuery}&display=swap */\n\n@theme {\n  --color-canvas: ${colors.bg};\n  --color-surface: ${colors.surface};\n  --color-ink: ${colors.ink};\n  --color-muted: ${colors.muted};\n  --color-accent: ${colors.accent};\n  --color-accent-ink: ${colors.accentInk};\n  --color-line: ${colors.border};\n  --radius-control: ${radius};\n  --font-display: ${displayFont};\n  --font-body: ${bodyFont};\n  --font-mono: ${monoFont};\n}\n\n:root {\n  --tf-bg: ${colors.bg};\n  --tf-surface: ${colors.surface};\n  --tf-ink: ${colors.ink};\n  --tf-muted: ${colors.muted};\n  --tf-accent: ${colors.accent};\n  --tf-accent-ink: ${colors.accentInk};\n  --tf-border: ${colors.border};\n  --tf-radius: ${radius};\n  --tf-font-display: ${displayFont};\n  --tf-font-body: ${bodyFont};\n  --tf-font-mono: ${monoFont};\n}\n`,
    };
  }

  if (format === "source-html") {
    return {
      filename: `${slug}-source.html`,
      content: fs.readFileSync(path.join(dir, "preview.html"), "utf8"),
    };
  }

  const tokenBlock = [
    "### Active Remixed Tokens",
    "",
    "| Token | HEX | Role |",
    "| :--- | :--- | :--- |",
    `| \`--tf-bg\` | \`${colors.bg}\` | Primary page canvas |`,
    `| \`--tf-surface\` | \`${colors.surface}\` | Cards, panels, drawers |`,
    `| \`--tf-ink\` | \`${colors.ink}\` | Primary text |`,
    `| \`--tf-muted\` | \`${colors.muted}\` | Secondary text |`,
    `| \`--tf-accent\` | \`${colors.accent}\` | Primary CTA and active focal state |`,
    `| \`--tf-accent-ink\` | \`${colors.accentInk}\` | Text on accent surface |`,
    `| \`--tf-border\` | \`${colors.border}\` | Hairline dividers and container borders |`,
    "",
    `- **Display Font:** ${displayFont}`,
    `- **Body Font:** ${bodyFont}`,
    `- **Mono Font:** ${monoFont}`,
    `- **Corner Radius:** ${radius}`,
  ].join("\n");

  const existingSection =
    adoptionMode === "existing" ? `\n\n${EXISTING_CODEBASE_RULES}` : "";
  const body = interpolate(designMdRaw).trim();

  if (format === "prompt") {
    return {
      filename: `${slug}-prompt.md`,
      content:
        `# Build Prompt: ${brand} (Based on ${meta.title})\n\n${interpolate(promptRaw).trim()}\n\n${tokenBlock}\n\n## Stack Requirements\n${stackGuidance}` +
        existingSection,
    };
  }
  if (format === "cursor-mdc") {
    return {
      filename: "tastefile-design.mdc",
      content:
        `---\ndescription: Tastefile ${meta.title} design system rules for ${brand}\nglobs: ${JSON.stringify(stackEntry.globs)}\nalwaysApply: true\n---\n\n${tokenBlock}\n\n${body}\n\n## Stack Requirements\n${stackGuidance}` +
        existingSection,
    };
  }
  if (format === "design-md") {
    return {
      filename: "DESIGN.md",
      content:
        `<!-- Generated by Tastefile (${slug}) | Stack: ${stack} | Mode: ${adoptionMode} -->\n` +
        `${body}\n\n## Live Remix Token Override\n${tokenBlock}\n\n## Stack Implementation Contract\n${stackGuidance}` +
        existingSection,
    };
  }
  const filenameMap = {
    "claude-md": "CLAUDE.md",
    "agents-md": "AGENTS.md",
    "gemini-md": "GEMINI.md",
  };
  return {
    filename: filenameMap[format] || "DESIGN.md",
    content:
      `# ${filenameMap[format] || "DESIGN.md"}: ${brand} (${meta.title})\n\n${tokenBlock}\n\n## Stack\n${stackGuidance}` +
      existingSection +
      `\n\n${body}`,
  };
}

async function fetchJson(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} from ${url}: ${errText}`);
  }
  return res.json();
}

async function getDesignsCatalog(baseUrl) {
  try {
    const data = await fetchJson(`${baseUrl.replace(/\/$/, "")}/api/designs`);
    return { designs: data.designs || [], source: baseUrl };
  } catch (err) {
    if (hasLocalDesigns()) {
      return { designs: readLocalDesignList(), source: "local-repo" };
    }
    throw new Error(
      `Could not reach ${baseUrl}/api/designs (${err.message}). Start Tastefile with "pnpm dev" or pass --url <hosted-url>.`
    );
  }
}

async function exportArtifact(baseUrl, slug, payload, stack, opts, context) {
  const cleanUrl = baseUrl.replace(/\/$/, "");
  try {
    return await fetchJson(`${cleanUrl}/api/designs/${slug}/export`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (hasLocalDesigns()) {
      const kindOrFmt = payload.kind === "source-html" ? "source-html" : payload.format;
      return localExportFallback(slug, kindOrFmt, stack, opts, context);
    }
    throw err;
  }
}

async function confirmOverwrite(rl, relPath) {
  const ans = await rl.question(`File "${relPath}" already exists. Overwrite? (y/N): `);
  return ans.trim().toLowerCase() === "y" || ans.trim().toLowerCase() === "yes";
}

function resolveSafeSpecDestination(cwd, slug, force) {
  const defaultAbs = path.join(cwd, "DESIGN.md");
  if (!fs.existsSync(defaultAbs) || force) return "DESIGN.md";
  try {
    const head = fs.readFileSync(defaultAbs, "utf8").slice(0, 200);
    if (head.includes("Generated by Tastefile")) return "DESIGN.md";
  } catch {
    // fall through to isolated path
  }
  return path.join(".tastefile", `${slug}-DESIGN.md`);
}

function upsertPointerBlock(absFile, targetSpecRel, title, dryRun) {
  const posixTarget = targetSpecRel.replace(/\\/g, "/");
  const startMarker = "<!-- tastefile:start -->";
  const endMarker = "<!-- tastefile:end -->";
  const block = [
    startMarker,
    `## Visual Design System (Tastefile: ${title})`,
    `Follow the visual tokens, typography, and anti-patterns in \`./${posixTarget}\` when creating or updating UI components. Preserve this repository's existing stack and architecture.`,
    endMarker,
  ].join("\n");

  const current = fs.readFileSync(absFile, "utf8");
  const markerRe = new RegExp(`${startMarker}[\\s\\S]*?${endMarker}`, "m");
  const isUpdate = markerRe.test(current);
  const updated = isUpdate
    ? current.replace(markerRe, block)
    : `${current.trimEnd()}\n\n${block}\n`;

  if (!dryRun) {
    fs.writeFileSync(absFile, updated, "utf8");
  }
  return isUpdate ? "updated" : "appended";
}

async function runList(opts) {
  const { designs, source } = await getDesignsCatalog(opts.url);
  console.log(`\nTastefile Templates (source: ${source})\n`);
  const slugPad = 20;
  const catPad = 15;
  const modePad = 8;
  console.log(
    `${"SLUG".padEnd(slugPad)} ${"CATEGORY".padEnd(catPad)} ${"MODE".padEnd(modePad)} TITLE / VIBE`
  );
  console.log("-".repeat(72));
  for (const entry of designs) {
    const m = entry.meta;
    console.log(
      `${m.slug.padEnd(slugPad)} ${m.category.padEnd(catPad)} ${m.themeMode.padEnd(modePad)} ${m.title} (${m.vibe})`
    );
  }
  console.log(`\nInstall one into your project:\n  tastefile add <slug>\n`);
}

async function runAdd(slug, opts) {
  if (!VALID_ADOPT_MODES.has(opts.adopt)) {
    console.error(`Invalid --adopt value "${opts.adopt}". Use: auto, existing, greenfield.`);
    process.exit(1);
  }
  if (!VALID_STRATEGIES.has(opts.strategy)) {
    console.error(`Invalid --strategy value "${opts.strategy}". Use: auto, reference, replace, skip.`);
    process.exit(1);
  }
  if (!VALID_TOKEN_FORMATS.has(opts.tokens)) {
    console.error(`Invalid --tokens value "${opts.tokens}". Use: auto, tailwind-v4, css-vars, tailwind-v3, json, none.`);
    process.exit(1);
  }

  const cwd = process.cwd();
  const { designs, source } = await getDesignsCatalog(opts.url);
  const found = designs.find((d) => d.meta.slug === slug);

  if (!found) {
    console.error(`Template "${slug}" not found on ${source}.`);
    console.error(`Available slugs: ${designs.map((d) => d.meta.slug).join(", ")}`);
    process.exit(1);
  }

  const { stack, adoptionMode, tokenFormat } = inspectProject(cwd, opts);
  const interactive = !opts.yes && !opts.dryRun && input.isTTY;
  const rl = interactive ? readline.createInterface({ input, output }) : null;

  try {
    let agentRaw = opts.agent;
    if (!agentRaw) {
      const suggested = detectDefaultAgent(cwd, adoptionMode);
      if (interactive) {
        const answer = await rl.question(
          `Which agent format? [agents-md, claude-md, cursor-mdc, gemini-md, design-md, prompt, all] (default: ${suggested}): `
        );
        agentRaw = answer.trim() || suggested;
      } else {
        agentRaw = suggested;
      }
    }

    const selectedAgents =
      agentRaw === "all"
        ? VALID_AGENTS
        : agentRaw
            .split(",")
            .map((s) => s.trim())
            .filter((s) => VALID_AGENTS.includes(s));

    if (selectedAgents.length === 0) {
      console.error(`Invalid --agent value "${agentRaw}". Choose from: ${VALID_AGENTS.join(", ")}, or all.`);
      process.exit(1);
    }

    const polarity = normalizePolarity(opts.mode, found.meta.themeMode);
    const remix = {
      accentHex: opts.accent || "",
      fontPairingId: opts.font || "original",
      radiusPreset: opts.radius || "original",
      polarity,
      brandName: opts.brand || "",
    };

    const effectiveStrategy = opts.force
      ? "replace"
      : opts.strategy;
    const context = { adoptionMode, tokenFormat };
    const dryPrefix = opts.dryRun ? "[dry-run] " : "";

    console.log(`\n${opts.dryRun ? "Dry Run" : "Installing"} "${found.meta.title}" (${slug}) from ${source}`);
    console.log(`  Target dir : ${cwd}`);
    console.log(`  Stack      : ${stack}`);
    console.log(`  Adopt mode : ${adoptionMode}`);
    console.log(`  Strategy   : ${effectiveStrategy}`);
    console.log(
      `  Formats    : ${selectedAgents.join(", ")}${tokenFormat !== "none" ? `, tokens:${tokenFormat}` : ""}${opts.html ? ", source-html" : ""}\n`
    );

    const written = [];

    for (const fmt of selectedAgents) {
      const relOut = fmt === "prompt" ? `${slug}-prompt.md` : AGENT_PATHS[fmt];
      const absOut = path.join(cwd, relOut);
      const existsOut = fs.existsSync(absOut);

      const useReferencePointer =
        existsOut &&
        POINTER_ELIGIBLE_FILES.has(relOut) &&
        (effectiveStrategy === "reference" || effectiveStrategy === "auto");

      if (useReferencePointer) {
        const specRel = resolveSafeSpecDestination(cwd, slug, opts.force);
        const specAbs = path.join(cwd, specRel);
        const specRes = await exportArtifact(
          opts.url,
          slug,
          { format: "design-md", stack, adoptionMode, tokenFormat, remix },
          stack,
          opts,
          context
        );
        if (!opts.dryRun) {
          fs.mkdirSync(path.dirname(specAbs), { recursive: true });
          fs.writeFileSync(specAbs, specRes.content, "utf8");
        }
        written.push(specRel);
        console.log(`  ${dryPrefix}[write] ${specRel}`);

        const pointerAction = upsertPointerBlock(
          absOut,
          specRel,
          found.meta.title,
          opts.dryRun
        );
        console.log(`  ${dryPrefix}[pointer] ${pointerAction} Tastefile reference in ${relOut}`);
        continue;
      }

      if (existsOut && effectiveStrategy === "skip") {
        console.log(`  ${dryPrefix}[skip] ${relOut} (--strategy skip)`);
        continue;
      }

      if (existsOut && effectiveStrategy !== "replace") {
        if (rl && !(await confirmOverwrite(rl, relOut))) {
          console.log(`  [skip] ${relOut}`);
          continue;
        } else if (!rl) {
          console.log(
            `  ${dryPrefix}[skip] ${relOut} (already exists, pass --force or --strategy replace to overwrite)`
          );
          continue;
        }
      }

      const res = await exportArtifact(
        opts.url,
        slug,
        { format: fmt, stack, adoptionMode, tokenFormat, remix },
        stack,
        opts,
        context
      );

      if (!opts.dryRun) {
        fs.mkdirSync(path.dirname(absOut), { recursive: true });
        fs.writeFileSync(absOut, res.content, "utf8");
      }
      written.push(relOut);
      console.log(`  ${dryPrefix}[write] ${relOut}`);
    }

    let tokenRelPath = null;
    if (tokenFormat !== "none") {
      const tokenRes = await exportArtifact(
        opts.url,
        slug,
        { format: "css-tokens", stack, adoptionMode, tokenFormat, remix },
        stack,
        opts,
        context
      );
      if (tokenRes.content) {
        tokenRelPath = resolveTokenOutputPath(cwd, slug, tokenFormat, opts.tokensOut);
        const absToken = path.join(cwd, tokenRelPath);
        const existsToken = fs.existsSync(absToken);

        let canWrite = !existsToken || effectiveStrategy === "replace";
        if (!canWrite && effectiveStrategy !== "skip") {
          canWrite = rl ? await confirmOverwrite(rl, tokenRelPath) : false;
        }

        if (canWrite) {
          if (!opts.dryRun) {
            fs.mkdirSync(path.dirname(absToken), { recursive: true });
            fs.writeFileSync(absToken, tokenRes.content, "utf8");
          }
          written.push(tokenRelPath);
          console.log(`  ${dryPrefix}[write] ${tokenRelPath}`);
        } else {
          console.log(`  ${dryPrefix}[skip] ${tokenRelPath}`);
        }
      }
    }

    if (opts.html) {
      const htmlRes = await exportArtifact(
        opts.url,
        slug,
        { kind: "source-html", remix },
        stack,
        opts,
        context
      );
      const htmlRel = `${slug}-preview.html`;
      const absHtml = path.join(cwd, htmlRel);
      const canWrite =
        !fs.existsSync(absHtml) ||
        effectiveStrategy === "replace" ||
        (rl && (await confirmOverwrite(rl, htmlRel)));
      if (canWrite) {
        if (!opts.dryRun) {
          fs.writeFileSync(absHtml, htmlRes.content, "utf8");
        }
        written.push(htmlRel);
        console.log(`  ${dryPrefix}[write] ${htmlRel}`);
      }
    }

    const isCssTokenFormat = tokenFormat === "tailwind-v4" || tokenFormat === "css-vars";
    const mainCss = tokenRelPath && isCssTokenFormat ? findMainCssFile(cwd) : null;
    if (opts.inject && tokenRelPath && mainCss) {
      const absMain = path.join(cwd, mainCss);
      const current = fs.readFileSync(absMain, "utf8");
      const relImport = path
        .relative(path.dirname(absMain), path.join(cwd, tokenRelPath))
        .replace(/\\/g, "/");
      const importStmt = `@import "${relImport.startsWith(".") ? relImport : `./${relImport}`}";`;
      if (!current.includes(tokenRelPath.split(/[/\\]/).pop())) {
        if (!opts.dryRun) {
          const twRe = /^[ \t]*@import\s+["']tailwindcss(?:\/[^"']*)?["'][^;]*;[ \t]*(\r?\n|$)/gm;
          let lastMatch = null;
          let match;
          while ((match = twRe.exec(current)) !== null) {
            lastMatch = match;
          }
          let nextCss;
          if (lastMatch) {
            const insertPos = lastMatch.index + lastMatch[0].length;
            const eol = lastMatch[1] || "\n";
            const prefix = lastMatch[1]
              ? current.slice(0, insertPos)
              : `${current.slice(0, insertPos)}${eol}`;
            nextCss = `${prefix}${importStmt}${eol}${current.slice(insertPos)}`;
          } else {
            nextCss = `${importStmt}\n${current}`;
          }
          fs.writeFileSync(absMain, nextCss, "utf8");
        }
        console.log(`  ${dryPrefix}[inject] Added ${importStmt} to ${mainCss}`);
      }
    }

    if (opts.dryRun) {
      console.log(`\nDry run complete. No files were modified.`);
    } else {
      console.log(`\nDone! Installed ${written.length} file(s).`);
    }

    if (tokenRelPath && mainCss && !opts.inject) {
      const relImport = path
        .relative(path.dirname(path.join(cwd, mainCss)), path.join(cwd, tokenRelPath))
        .replace(/\\/g, "/");
      console.log(
        `\nNext: import the CSS tokens in ${mainCss}:\n  @import "${relImport.startsWith(".") ? relImport : `./${relImport}`}";`
      );
    }
    console.log(
      `\nTell your coding agent:\n  "Follow the design tokens and rules in ${written[0] || "DESIGN.md"} to build the UI."\n`
    );
  } finally {
    rl?.close();
  }
}

async function main() {
  const { positionals, opts } = parseArgs(process.argv);
  if (opts.help || positionals.length === 0) {
    printHelp();
    process.exit(0);
  }

  const [cmd, arg] = positionals;
  if (cmd === "list" || cmd === "ls") {
    await runList(opts);
  } else if (cmd === "add" || cmd === "install") {
    if (!arg) {
      console.error("Missing <slug>. Example: tastefile add fulcrum-growth");
      process.exit(1);
    }
    await runAdd(arg, opts);
  } else {
    // Allow shorthand: `tastefile fulcrum-growth`
    await runAdd(cmd, opts);
  }
}

main().catch((err) => {
  console.error(`\nError: ${err.message}`);
  process.exit(1);
});
