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
  "shadcn-css",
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
  --tokens <auto|tailwind-v4|shadcn-css|css-vars|tailwind-v3|json|none>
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
  if (tokenFormat === "tailwind-v3") return `${slug}-tailwind.theme.mjs`;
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

  const cssFilename =
    tokenFormat === "shadcn-css" ? `${slug}-shadcn.css` : `${slug}-tokens.css`;

  for (const rel of candidates) {
    const abs = path.join(cwd, rel);
    if (fs.existsSync(abs) && fs.statSync(abs).isDirectory()) {
      return path.join(rel, cssFilename);
    }
  }
  return cssFilename;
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

const CURSOR_UI_GLOBS =
  "**/*.tsx,**/*.jsx,**/*.vue,**/*.svelte,**/*.astro,**/*.css,**/*.html";

const SPACING_SCALE = [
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

const ACCENT_PRESETS_LOCAL = [
  { id: "vermilion", lightHex: "#b82418", darkHex: "#f87166" },
  { id: "cobalt", lightHex: "#1d4ed8", darkHex: "#73a6ff" },
  { id: "forest", lightHex: "#156343", darkHex: "#4ade9b" },
  { id: "ochre", lightHex: "#964406", darkHex: "#f0a642" },
  { id: "plum", lightHex: "#7c1d3d", darkHex: "#f47ca0" },
  { id: "teal", lightHex: "#0d6565", darkHex: "#4dd4ce" },
];

const LEAN_WRAPPER_FORMATS = new Set([
  "claude-md",
  "agents-md",
  "gemini-md",
  "cursor-mdc",
]);

function rgbToHexLocal(r, g, b) {
  const toByte = (v) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, "0");
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

function rgbToHslLocal(r8, g8, b8) {
  const r = r8 / 255;
  const g = g8 / 255;
  const b = b8 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  if (max === min) return [0, 0, l];

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [(h / 6) * 360, s, l];
}

function hslToHexLocal(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHexLocal((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function suggestAccessibleAccentLocal(hex, bgHex, minRatio = 4.5) {
  const normAccent = normalizeHexLocal(hex);
  const normBg = normalizeHexLocal(bgHex);
  if (contrastRatioLocal(normAccent, normBg) >= minRatio) {
    return normAccent;
  }

  const [r, g, b] = hexToRgbLocal(normAccent);
  const [h, s, l] = rgbToHslLocal(r, g, b);
  const bgLum = relativeLuminanceLocal(normBg);
  const accentLum = relativeLuminanceLocal(normAccent);
  const shouldLighten =
    contrastRatioLocal("#ffffff", normBg) > contrastRatioLocal("#000000", normBg);

  if (shouldLighten) {
    let lo = l;
    if (accentLum < bgLum) {
      let a = 0;
      let z = 1;
      for (let i = 0; i < 18; i++) {
        const mid = (a + z) / 2;
        if (relativeLuminanceLocal(hslToHexLocal(h, s, mid)) < bgLum) a = mid;
        else z = mid;
      }
      lo = z;
    }
    let hi = 1;
    let best = "#ffffff";
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      const candidate = hslToHexLocal(h, s, mid);
      if (contrastRatioLocal(candidate, normBg) >= minRatio) {
        best = candidate;
        hi = mid;
      } else {
        lo = mid;
      }
    }
    return best;
  }

  let hi = l;
  if (accentLum > bgLum) {
    let a = 0;
    let z = 1;
    for (let i = 0; i < 18; i++) {
      const mid = (a + z) / 2;
      if (relativeLuminanceLocal(hslToHexLocal(h, s, mid)) > bgLum) z = mid;
      else a = mid;
    }
    hi = a;
  }
  let lo = 0;
  let best = "#000000";
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    const candidate = hslToHexLocal(h, s, mid);
    if (contrastRatioLocal(candidate, normBg) >= minRatio) {
      best = candidate;
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return best;
}

function mixHexLocal(fgHex, bgHex, fgWeight) {
  const [r1, g1, b1] = hexToRgbLocal(fgHex);
  const [r2, g2, b2] = hexToRgbLocal(bgHex);
  const w = Math.max(0, Math.min(1, fgWeight));
  return rgbToHexLocal(
    r1 * w + r2 * (1 - w),
    g1 * w + g2 * (1 - w),
    b1 * w + b2 * (1 - w)
  );
}

function computePolarityPaletteLocal(base, mode) {
  const isDark = mode === "dark";
  const bgLum = relativeLuminanceLocal(base.bg);
  const surfLum = relativeLuminanceLocal(base.surface);
  const limitingBg = isDark
    ? surfLum >= bgLum
      ? base.surface
      : base.bg
    : surfLum <= bgLum
      ? base.surface
      : base.bg;

  const ensureStatus = (seed) => {
    let fg = suggestAccessibleAccentLocal(seed, limitingBg, 4.6);
    const soft = mixHexLocal(fg, base.surface, isDark ? 0.16 : 0.1);
    if (contrastRatioLocal(fg, soft) < 4.5) {
      fg = suggestAccessibleAccentLocal(fg, soft, 4.6);
    }
    return { fg, soft };
  };

  const success = ensureStatus(isDark ? "#4ade80" : "#166534");
  const warning = ensureStatus(isDark ? "#fbbf24" : "#92400e");
  const danger = ensureStatus(isDark ? "#f87171" : "#991b1b");
  const info = ensureStatus(isDark ? "#60a5fa" : "#1e40af");

  const accentHover = mixHexLocal(base.accent, isDark ? "#ffffff" : "#000000", 0.14);
  const accentSoft = mixHexLocal(base.accent, base.surface, isDark ? 0.18 : 0.11);
  const surfaceHover = mixHexLocal(base.ink, base.surface, isDark ? 0.08 : 0.04);
  const focusRing =
    contrastRatioLocal(base.accent, limitingBg) >= 3
      ? base.accent
      : suggestAccessibleAccentLocal(base.accent, limitingBg, 3.1);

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

function formatBrandTitleLocal(brandName, designTitle) {
  const cleanBrand = String(brandName || "").trim();
  const cleanTitle = String(designTitle || "").trim();
  if (!cleanBrand || cleanBrand.toLowerCase() === cleanTitle.toLowerCase()) {
    return cleanTitle;
  }
  return `${cleanBrand} (${cleanTitle})`;
}

function formatPromptTitleLocal(brandName, designTitle) {
  const cleanBrand = String(brandName || "").trim();
  const cleanTitle = String(designTitle || "").trim();
  if (!cleanBrand || cleanBrand.toLowerCase() === cleanTitle.toLowerCase()) {
    return cleanTitle;
  }
  return `${cleanBrand} (Based on ${cleanTitle})`;
}

function sanitizeCssCommentLocal(text) {
  let cleaned = String(text || "").replace(/[\r\n\u0000-\u001f\u007f]+/g, " ");
  while (cleaned.includes("*/") || cleaned.includes("/*")) {
    cleaned = cleaned.replaceAll("*/", "").replaceAll("/*", "");
  }
  return cleaned.replace(/\s+/g, " ").trim();
}

function toYamlDoubleQuotedLocal(text) {
  const singleLine = String(text || "")
    .replace(/[\r\n\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const escaped = singleLine.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
  return `"${escaped}"`;
}

function extractTopAntiPatternsLocal(interpolatedDesignMd, limit = 5) {
  const lines = interpolatedDesignMd.split(/\r?\n/);
  const startIdx = lines.findIndex((line) =>
    /^##\s+(?:\d+\.\s*)?Anti-Patterns\b/i.test(line)
  );
  if (startIdx !== -1) {
    let endIdx = lines.length;
    for (let i = startIdx + 1; i < lines.length; i++) {
      if (/^##\s/.test(lines[i])) {
        endIdx = i;
        break;
      }
    }
    const bullets = lines
      .slice(startIdx + 1, endIdx)
      .map((line) => line.trim())
      .filter((line) => /^[-*]\s+/.test(line))
      .map((line) => line.replace(/^[-*]\s+/, "").trim())
      .filter(Boolean);
    if (bullets.length > 0) return bullets.slice(0, limit);
  }
  return [
    "Never violate WCAG AA contrast (>= 4.5:1 for text, >= 3:1 for focus rings).",
    "Never introduce unapproved colors, neon glows, or generic purple gradients.",
    "Never hardcode single-polarity colors when dual light/dark tokens are active.",
    "Never ship controls smaller than 44px on mobile or omit visible focus outlines.",
  ];
}

function buildCssPolarityBlockLocal(palette, includeShared, cfg) {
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
      `  --tf-radius: ${cfg.radius};`,
      `  --tf-container-max: ${cfg.tokens.geometry.containerMax};`,
      `  --tf-border-width: ${cfg.tokens.geometry.borderWidth};`,
      `  --tf-motion-duration: ${cfg.tokens.geometry.motionDuration};`,
      `  --tf-motion-ease: ${cfg.tokens.geometry.motionEase};`,
      `  --tf-font-display: ${cfg.displayFont};`,
      `  --tf-font-body: ${cfg.bodyFont};`,
      `  --tf-font-mono: ${cfg.monoFont};`,
      `  --tf-text-xs: ${cfg.typographyScale.xs};`,
      `  --tf-text-sm: ${cfg.typographyScale.sm};`,
      `  --tf-text-base: ${cfg.typographyScale.base};`,
      `  --tf-text-lg: ${cfg.typographyScale.lg};`,
      `  --tf-text-xl: ${cfg.typographyScale.xl};`,
      `  --tf-text-display: ${cfg.typographyScale.display};`,
      ...SPACING_SCALE.map(([step, val]) => `  --tf-space-${step}: ${val};`)
    );
  }
  return lines.join("\n");
}

function buildShadcnPolarityBlockLocal(palette, includeShared, cfg) {
  const secondaryBg = palette.surfaceHover;
  const secondaryFg =
    contrastRatioLocal(palette.ink, secondaryBg) >= 4.5
      ? palette.ink
      : pickInkLocal(secondaryBg);
  const mutedBg = palette.surfaceHover;
  const mutedFg =
    contrastRatioLocal(palette.muted, mutedBg) >= 4.5
      ? palette.muted
      : suggestAccessibleAccentLocal(palette.muted, mutedBg, 4.55);
  const accentBg = palette.accentSoft;
  const accentFg =
    contrastRatioLocal(palette.ink, accentBg) >= 4.5
      ? palette.ink
      : pickInkLocal(accentBg);
  const destructiveFg = pickInkLocal(palette.danger);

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
      `  --radius: ${cfg.radius};`,
      `  --tf-font-display: ${cfg.displayFont};`,
      `  --tf-font-body: ${cfg.bodyFont};`,
      `  --tf-font-mono: ${cfg.monoFont};`
    );
  }
  return lines.join("\n");
}

function dtcgColorTokenLocal(hex, lightHex, darkHex, description, extraMeta) {
  return {
    $type: "color",
    $value: hex,
    $description: description,
    $extensions: {
      "dev.tastefile": {
        oklch: hexToApproxOklchLocal(hex),
        modes: {
          light: lightHex,
          dark: darkHex,
        },
        ...(extraMeta || {}),
      },
    },
  };
}

function buildDtcgModeGroupLocal(palette) {
  const token = (hex) => ({
    $type: "color",
    $value: hex,
    $extensions: {
      "dev.tastefile": {
        oklch: hexToApproxOklchLocal(hex),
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
  const activeMode =
    polarity === "default"
      ? meta.themeMode
      : meta.themeMode === "dark"
        ? "light"
        : "dark";
  const oppositeMode = activeMode === "light" ? "dark" : "light";

  const base = polarity === "inverted" ? tokens.invertedColors : tokens.colors;
  const hasCustomAccent =
    Boolean(opts.accent) &&
    /^#?(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(String(opts.accent).trim());
  const accentHex = hasCustomAccent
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

  const oppositeRaw =
    polarity === "inverted" ? tokens.colors : tokens.invertedColors;
  let oppositeAccent = oppositeRaw.accent;
  if (hasCustomAccent) {
    const matchedPreset = ACCENT_PRESETS_LOCAL.find(
      (p) =>
        p.lightHex.toLowerCase() === accentHex ||
        p.darkHex.toLowerCase() === accentHex
    );
    oppositeAccent = matchedPreset
      ? oppositeMode === "dark"
        ? matchedPreset.darkHex
        : matchedPreset.lightHex
      : suggestAccessibleAccentLocal(accentHex, oppositeRaw.bg, 4.5);
  }

  const active = computePolarityPaletteLocal(colors, activeMode);
  const opposite = computePolarityPaletteLocal(
    {
      bg: oppositeRaw.bg,
      surface: oppositeRaw.surface,
      ink: oppositeRaw.ink,
      muted: oppositeRaw.muted,
      accent: oppositeAccent,
      accentInk: pickInkLocal(oppositeAccent),
      border: oppositeRaw.border,
    },
    oppositeMode
  );
  const light = activeMode === "light" ? active : opposite;
  const dark = activeMode === "dark" ? active : opposite;

  const pairing = FONT_PAIRINGS[opts.font] || null;
  const displayFont = pairing?.displayFont || tokens.typography.displayFont;
  const bodyFont = pairing?.bodyFont || tokens.typography.bodyFont;
  const monoFont = pairing?.monoFont || tokens.typography.monoFont;
  const googleFontsQuery =
    pairing?.googleFontsQuery || tokens.typography.googleFontsQuery;

  const radius =
    (opts.radius !== "original" && RADIUS_VALUES[opts.radius]
      ? RADIUS_VALUES[opts.radius]
      : tokens.geometry.radius) || "8px";
  const brand = (opts.brand || "").trim() || meta.title;
  const isCustomized =
    hasCustomAccent ||
    (opts.font && opts.font !== "original") ||
    (opts.radius && opts.radius !== "original") ||
    polarity !== "default" ||
    Boolean((opts.brand || "").trim());

  const stackEntry = STACK_CONFIG[stack] || STACK_CONFIG.agnostic;
  const stackGuidance = stackEntry.guidance;
  const adoptionMode = context.adoptionMode;
  const tokenFormat = context.tokenFormat;
  const typographyScale = {
    xs: tokens.typography.scale.mono || "0.75rem",
    sm: "0.875rem",
    base: tokens.typography.scale.body || "1rem",
    lg: tokens.typography.scale.h2 || "1.25rem",
    xl: tokens.typography.scale.h1 || "1.75rem",
    display: tokens.typography.scale.display || "2.75rem",
  };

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

  const sharedCssCfg = {
    radius,
    tokens,
    displayFont,
    bodyFont,
    monoFont,
    typographyScale,
  };
  const safeLabel = sanitizeCssCommentLocal(formatBrandTitleLocal(brand, meta.title));
  const safeFontsQuery = sanitizeCssCommentLocal(googleFontsQuery);
  const oppositeSelector =
    oppositeMode === "dark"
      ? '.dark, [data-theme="dark"]'
      : '.light, [data-theme="light"]';

  if (format === "css-tokens") {
    if (tokenFormat === "none") {
      return { filename: "", content: "" };
    }
    if (tokenFormat === "shadcn-css") {
      const polarityBlocks =
        activeMode === "dark"
          ? `:root {\n${buildShadcnPolarityBlockLocal(active, true, sharedCssCfg)}\n}\n\n.light,\n[data-theme="light"] {\n${buildShadcnPolarityBlockLocal(light, false, sharedCssCfg)}\n}\n\n.dark,\n[data-theme="dark"] {\n${buildShadcnPolarityBlockLocal(dark, false, sharedCssCfg)}\n}`
          : `:root {\n${buildShadcnPolarityBlockLocal(active, true, sharedCssCfg)}\n}\n\n.dark,\n[data-theme="dark"] {\n${buildShadcnPolarityBlockLocal(dark, false, sharedCssCfg)}\n}`;
      return {
        filename: `${slug}-shadcn.css`,
        content: `/* Tastefile Design Tokens (shadcn/ui CSS Bridge): ${safeLabel} */\n/* Google Fonts: https://fonts.googleapis.com/css2?${safeFontsQuery}&display=swap */\n\n${polarityBlocks}\n\n@theme inline {\n  --color-background: var(--background);\n  --color-foreground: var(--foreground);\n  --color-card: var(--card);\n  --color-card-foreground: var(--card-foreground);\n  --color-popover: var(--popover);\n  --color-popover-foreground: var(--popover-foreground);\n  --color-primary: var(--primary);\n  --color-primary-foreground: var(--primary-foreground);\n  --color-secondary: var(--secondary);\n  --color-secondary-foreground: var(--secondary-foreground);\n  --color-muted: var(--muted);\n  --color-muted-foreground: var(--muted-foreground);\n  --color-accent: var(--accent);\n  --color-accent-foreground: var(--accent-foreground);\n  --color-destructive: var(--destructive);\n  --color-destructive-foreground: var(--destructive-foreground);\n  --color-border: var(--border);\n  --color-input: var(--input);\n  --color-ring: var(--ring);\n  --color-success: var(--tf-success);\n  --color-warning: var(--tf-warning);\n  --color-danger: var(--tf-danger);\n  --color-info: var(--tf-info);\n  --radius-sm: max(0px, calc(var(--radius) - 2px));\n  --radius-md: var(--radius);\n  --radius-lg: calc(var(--radius) + 4px);\n  --font-display: var(--tf-font-display);\n  --font-sans: var(--tf-font-body);\n  --font-mono: var(--tf-font-mono);\n}\n`,
      };
    }
    if (tokenFormat === "css-vars") {
      return {
        filename: `${slug}-tokens.css`,
        content: `/* Tastefile Design Tokens (Plain CSS): ${safeLabel} */\n/* Google Fonts: https://fonts.googleapis.com/css2?${safeFontsQuery}&display=swap */\n\n:root {\n${buildCssPolarityBlockLocal(active, true, sharedCssCfg)}\n}\n\n${oppositeSelector} {\n${buildCssPolarityBlockLocal(opposite, false, sharedCssCfg)}\n}\n`,
      };
    }
    if (tokenFormat === "tailwind-v3") {
      const config = {
        theme: {
          extend: {
            colors: {
              canvas: `var(--tf-bg, ${active.bg})`,
              surface: `var(--tf-surface, ${active.surface})`,
              ink: `var(--tf-ink, ${active.ink})`,
              muted: `var(--tf-muted, ${active.muted})`,
              accent: `var(--tf-accent, ${active.accent})`,
              "accent-ink": `var(--tf-accent-ink, ${active.accentInk})`,
              "accent-hover": `var(--tf-accent-hover, ${active.accentHover})`,
              "accent-soft": `var(--tf-accent-soft, ${active.accentSoft})`,
              "surface-hover": `var(--tf-surface-hover, ${active.surfaceHover})`,
              "focus-ring": `var(--tf-focus-ring, ${active.focusRing})`,
              line: `var(--tf-border, ${active.border})`,
              success: `var(--tf-success, ${active.success})`,
              "success-soft": `var(--tf-success-soft, ${active.successSoft})`,
              warning: `var(--tf-warning, ${active.warning})`,
              "warning-soft": `var(--tf-warning-soft, ${active.warningSoft})`,
              danger: `var(--tf-danger, ${active.danger})`,
              "danger-soft": `var(--tf-danger-soft, ${active.dangerSoft})`,
              info: `var(--tf-info, ${active.info})`,
              "info-soft": `var(--tf-info-soft, ${active.infoSoft})`,
            },
            borderRadius: { control: `var(--tf-radius, ${radius})` },
            fontFamily: {
              display: splitFontList(displayFont),
              body: splitFontList(bodyFont),
              mono: splitFontList(monoFont),
            },
            boxShadow: {
              sm: `var(--tf-shadow-sm, ${active.shadowSm})`,
              md: `var(--tf-shadow-md, ${active.shadowMd})`,
            },
          },
        },
      };
      const filename = `${slug}-tailwind.theme.mjs`;
      return {
        filename,
        content: `// Tastefile Tailwind CSS v3 Theme Extension (ESM): ${safeLabel}\n// Usage in tailwind.config.mjs:\n//   import tastefile from './${filename}';\n//   export default { theme: { extend: tastefile.theme.extend } };\n\nexport default ${JSON.stringify(config, null, 2)};\n`,
      };
    }
    if (tokenFormat === "json") {
      const spacingTokens = {};
      for (const [step, val] of SPACING_SCALE) {
        spacingTokens[step] = { $type: "dimension", $value: val };
      }
      const payload = {
        $schema: "https://tr.designtokens.org/format/",
        $extensions: {
          "dev.tastefile": {
            source: "tastefile",
            slug,
            title: meta.title,
            brand,
            activeMode,
            googleFontsQuery,
          },
        },
        color: {
          bg: dtcgColorTokenLocal(active.bg, light.bg, dark.bg, "Primary page canvas"),
          surface: dtcgColorTokenLocal(active.surface, light.surface, dark.surface, "Cards, panels, drawers"),
          ink: dtcgColorTokenLocal(active.ink, light.ink, dark.ink, "Primary text", {
            contrastVsBg: contrastRatioLocal(active.ink, active.bg),
          }),
          muted: dtcgColorTokenLocal(active.muted, light.muted, dark.muted, "Secondary text", {
            contrastVsBg: contrastRatioLocal(active.muted, active.bg),
          }),
          accent: dtcgColorTokenLocal(active.accent, light.accent, dark.accent, "Primary CTA and active focal state", {
            contrastVsBg: contrastRatioLocal(active.accent, active.bg),
          }),
          accentInk: dtcgColorTokenLocal(active.accentInk, light.accentInk, dark.accentInk, "Text on accent surface", {
            contrastVsAccent: contrastRatioLocal(active.accentInk, active.accent),
          }),
          border: dtcgColorTokenLocal(active.border, light.border, dark.border, "Hairline dividers and container borders"),
          status: {
            success: dtcgColorTokenLocal(active.success, light.success, dark.success, "Positive or healthy status", {
              contrastVsSurface: contrastRatioLocal(active.success, active.surface),
            }),
            successSoft: dtcgColorTokenLocal(active.successSoft, light.successSoft, dark.successSoft, "Soft positive status surface"),
            warning: dtcgColorTokenLocal(active.warning, light.warning, dark.warning, "Warning or caution status", {
              contrastVsSurface: contrastRatioLocal(active.warning, active.surface),
            }),
            warningSoft: dtcgColorTokenLocal(active.warningSoft, light.warningSoft, dark.warningSoft, "Soft warning status surface"),
            danger: dtcgColorTokenLocal(active.danger, light.danger, dark.danger, "Error or destructive status", {
              contrastVsSurface: contrastRatioLocal(active.danger, active.surface),
            }),
            dangerSoft: dtcgColorTokenLocal(active.dangerSoft, light.dangerSoft, dark.dangerSoft, "Soft danger status surface"),
            info: dtcgColorTokenLocal(active.info, light.info, dark.info, "Informational status", {
              contrastVsSurface: contrastRatioLocal(active.info, active.surface),
            }),
            infoSoft: dtcgColorTokenLocal(active.infoSoft, light.infoSoft, dark.infoSoft, "Soft info status surface"),
          },
          interactive: {
            accentHover: dtcgColorTokenLocal(active.accentHover, light.accentHover, dark.accentHover, "Accent hover fill"),
            accentSoft: dtcgColorTokenLocal(active.accentSoft, light.accentSoft, dark.accentSoft, "Subtle accent surface"),
            surfaceHover: dtcgColorTokenLocal(active.surfaceHover, light.surfaceHover, dark.surfaceHover, "Interactive surface hover fill"),
            focusRing: dtcgColorTokenLocal(active.focusRing, light.focusRing, dark.focusRing, "Keyboard focus ring outline"),
          },
          modes: {
            light: buildDtcgModeGroupLocal(light),
            dark: buildDtcgModeGroupLocal(dark),
          },
        },
        typography: {
          fontFamily: {
            display: { $type: "fontFamily", $value: splitFontList(displayFont) },
            body: { $type: "fontFamily", $value: splitFontList(bodyFont) },
            mono: { $type: "fontFamily", $value: splitFontList(monoFont) },
          },
          fontSize: {
            xs: { $type: "dimension", $value: typographyScale.xs },
            sm: { $type: "dimension", $value: typographyScale.sm },
            base: { $type: "dimension", $value: typographyScale.base },
            lg: { $type: "dimension", $value: typographyScale.lg },
            xl: { $type: "dimension", $value: typographyScale.xl },
            display: { $type: "dimension", $value: typographyScale.display },
          },
        },
        radius: {
          control: { $type: "dimension", $value: radius },
        },
        spacing: spacingTokens,
        elevation: {
          sm: { $type: "shadow", $value: active.shadowSm },
          md: { $type: "shadow", $value: active.shadowMd },
        },
        geometry: {
          containerMax: { $type: "dimension", $value: tokens.geometry.containerMax },
          borderWidth: { $type: "dimension", $value: tokens.geometry.borderWidth },
          motionDuration: { $type: "duration", $value: tokens.geometry.motionDuration },
          motionEase: { $type: "cubicBezier", $value: tokens.geometry.motionEase },
        },
      };
      return {
        filename: `${slug}-tokens.json`,
        content: `${JSON.stringify(payload, null, 2)}\n`,
      };
    }
    return {
      filename: `${slug}-tokens.css`,
      content: `/* Tastefile Design Tokens (Tailwind v4): ${safeLabel} */\n/* Google Fonts: https://fonts.googleapis.com/css2?${safeFontsQuery}&display=swap */\n\n:root {\n${buildCssPolarityBlockLocal(active, true, sharedCssCfg)}\n}\n\n${oppositeSelector} {\n${buildCssPolarityBlockLocal(opposite, false, sharedCssCfg)}\n}\n\n@theme inline {\n  --color-canvas: var(--tf-bg);\n  --color-surface: var(--tf-surface);\n  --color-ink: var(--tf-ink);\n  --color-muted: var(--tf-muted);\n  --color-accent: var(--tf-accent);\n  --color-accent-ink: var(--tf-accent-ink);\n  --color-accent-hover: var(--tf-accent-hover);\n  --color-accent-soft: var(--tf-accent-soft);\n  --color-surface-hover: var(--tf-surface-hover);\n  --color-focus-ring: var(--tf-focus-ring);\n  --color-line: var(--tf-border);\n  --color-success: var(--tf-success);\n  --color-success-soft: var(--tf-success-soft);\n  --color-warning: var(--tf-warning);\n  --color-warning-soft: var(--tf-warning-soft);\n  --color-danger: var(--tf-danger);\n  --color-danger-soft: var(--tf-danger-soft);\n  --color-info: var(--tf-info);\n  --color-info-soft: var(--tf-info-soft);\n  --radius-control: var(--tf-radius);\n  --font-display: var(--tf-font-display);\n  --font-body: var(--tf-font-body);\n  --font-mono: var(--tf-font-mono);\n  --shadow-sm: var(--tf-shadow-sm);\n  --shadow-md: var(--tf-shadow-md);\n}\n`,
    };
  }

  if (format === "source-html") {
    return {
      filename: `${slug}-source.html`,
      content: fs.readFileSync(path.join(dir, "preview.html"), "utf8"),
    };
  }

  const buildCanonicalTokenSectionLocal = (heading) => {
    const rows = [
      ["--tf-bg", active.bg, hexToApproxOklchLocal(active.bg), `Primary page canvas (${activeMode} mode)`],
      ["--tf-surface", active.surface, hexToApproxOklchLocal(active.surface), "Cards, panels, drawers"],
      ["--tf-ink", active.ink, hexToApproxOklchLocal(active.ink), `Primary text (${contrastRatioLocal(active.ink, active.bg)}:1 vs bg)`],
      ["--tf-muted", active.muted, hexToApproxOklchLocal(active.muted), `Secondary text (${contrastRatioLocal(active.muted, active.bg)}:1 vs bg)`],
      ["--tf-accent", active.accent, hexToApproxOklchLocal(active.accent), `Primary CTA and active focal state (${contrastRatioLocal(active.accent, active.bg)}:1 vs bg)`],
      ["--tf-accent-ink", active.accentInk, hexToApproxOklchLocal(active.accentInk), `Text on accent (${contrastRatioLocal(active.accentInk, active.accent)}:1 vs accent)`],
      ["--tf-border", active.border, hexToApproxOklchLocal(active.border), "Hairline dividers and container borders"],
      ["--tf-success", active.success, hexToApproxOklchLocal(active.success), `Positive status (${contrastRatioLocal(active.success, active.surface)}:1 vs surface)`],
      ["--tf-warning", active.warning, hexToApproxOklchLocal(active.warning), `Warning status (${contrastRatioLocal(active.warning, active.surface)}:1 vs surface)`],
      ["--tf-danger", active.danger, hexToApproxOklchLocal(active.danger), `Destructive or error status (${contrastRatioLocal(active.danger, active.surface)}:1 vs surface)`],
      ["--tf-info", active.info, hexToApproxOklchLocal(active.info), `Informational status (${contrastRatioLocal(active.info, active.surface)}:1 vs surface)`],
      ["--tf-focus-ring", active.focusRing, hexToApproxOklchLocal(active.focusRing), "Visible keyboard focus outline (2px solid)"],
    ];
    return [
      heading,
      "",
      "| Token | HEX | OKLCH | Role |",
      "| :--- | :--- | :--- | :--- |",
      ...rows.map(([t, hex, oklch, role]) => `| \`${t}\` | \`${hex}\` | \`${oklch}\` | ${role} |`),
      "",
      `- **Active Polarity:** ${activeMode} (paired opposite mode: ${oppositeMode} canvas \`${opposite.bg}\`, surface \`${opposite.surface}\`, ink \`${opposite.ink}\`, accent \`${opposite.accent}\`)`,
      `- **Display Font:** ${displayFont}`,
      `- **Body Font:** ${bodyFont}`,
      `- **Mono Font:** ${monoFont}`,
      `- **Type Scale:** xs \`${typographyScale.xs}\` | sm \`${typographyScale.sm}\` | base \`${typographyScale.base}\` | lg \`${typographyScale.lg}\` | xl \`${typographyScale.xl}\` | display \`${typographyScale.display}\``,
      `- **Corner Radius:** ${radius}`,
      `- **Container Max Width:** ${tokens.geometry.containerMax}`,
      `- **Motion Curve:** ${tokens.geometry.motionDuration} ${tokens.geometry.motionEase}`,
    ].join("\n");
  };

  const interpolatedBody = interpolate(designMdRaw).trim();
  const antiPatterns = extractTopAntiPatternsLocal(interpolatedBody, 5);
  const specRelPath =
    context.specPath === "DESIGN.md" ||
    context.specPath === `.tastefile/${slug}-DESIGN.md`
      ? context.specPath
      : adoptionMode === "existing"
        ? `.tastefile/${slug}-DESIGN.md`
        : "DESIGN.md";

  if (format === "design-md") {
    const titleLabel = formatBrandTitleLocal(brand, meta.title);
    const canonicalTokens = buildCanonicalTokenSectionLocal("## 3. Active Design Tokens");
    let body = interpolatedBody.replace(/^#\s+[^\n]+\r?\n*/, "");
    body = body.replace(/^#\s+/gm, "## ");
    const tokenSectionRe =
      /^##\s+(?:\d+\.\s*)?Design Tokens\b[^\n]*\r?\n[\s\S]*?(?=^##\s|$)/im;
    if (tokenSectionRe.test(body)) {
      body = body.replace(tokenSectionRe, () => `${canonicalTokens}\n\n`);
    } else {
      body = `${canonicalTokens}\n\n${body}`;
    }
    const polarityNote =
      meta.themeMode === activeMode
        ? "default"
        : `inverted from default ${meta.themeMode}`;
    const headerLines = [
      `<!-- Generated by Tastefile (${slug}) | Stack: ${stack} | Mode: ${adoptionMode} -->`,
      `# DESIGN.md: ${titleLabel}`,
      "",
      `- **Source System:** ${meta.title} (\`${slug}\`) | **Vibe:** ${meta.vibe} | **Dials:** ENERGY ${meta.dials.energy}/3, RHYTHM ${meta.dials.rhythm}/3, MOTION ${meta.dials.motion}/3`,
      `- **Active Polarity:** ${activeMode} (${polarityNote}) | **Stack:** ${stack} | **Mode:** ${adoptionMode === "existing" ? "Existing App" : "Start Fresh"}`,
      `- **Active Typography & Geometry:** Display ${displayFont} | Body ${bodyFont} | Mono ${monoFont} | Radius \`${radius}\``,
    ];
    if (isCustomized) {
      headerLines.push(
        "",
        `> **Active Remix Source of Truth:** The active polarity (\`${activeMode}\`), palette (accent \`${active.accent}\`, canvas \`${active.bg}\`), typography, and corner radius (\`${radius}\`) in **Active Design Tokens** below are authoritative and supersede any default prose references.`
      );
    }
    const sections = [
      headerLines.join("\n"),
      "",
      body.trim(),
      "",
      "## Stack Implementation Contract",
      stackGuidance,
    ];
    if (adoptionMode === "existing") sections.push("", EXISTING_CODEBASE_RULES);
    return { filename: "DESIGN.md", content: `${sections.join("\n")}\n` };
  }

  if (format === "prompt") {
    const promptTitle = formatPromptTitleLocal(brand, meta.title);
    const tokenSection = buildCanonicalTokenSectionLocal("## Active Design Tokens");
    if (adoptionMode === "existing") {
      return {
        filename: `${slug}-prompt.md`,
        content:
          [
            `# Build Prompt: ${promptTitle} (Existing App Integration)`,
            "",
            `Apply the ${meta.title} visual system to new or refactored UI screens in ${brand} without altering existing application architecture, routing, or data models. Reference \`./${specRelPath}\` for full component contracts.`,
            "",
            tokenSection,
            "",
            "## Anti-Patterns",
            ...antiPatterns.map((item) => `- ${item}`),
            "",
            "## Stack Requirements",
            stackGuidance,
            "",
            EXISTING_CODEBASE_RULES,
          ].join("\n") + "\n",
      };
    }
    return {
      filename: `${slug}-prompt.md`,
      content:
        [
          `# Build Prompt: ${promptTitle}`,
          "",
          interpolate(promptRaw).trim(),
          "",
          tokenSection,
          "",
          "## Stack Requirements",
          stackGuidance,
        ].join("\n") + "\n",
    };
  }

  const brandLabel = formatBrandTitleLocal(brand, meta.title);
  const modeGuidance =
    adoptionMode === "existing"
      ? "Existing App: Preserve existing framework, routing, and architecture. Apply tokens incrementally to new or refactored UI only."
      : `Start Fresh: Scaffold new UI using \`./${specRelPath}\` and the exported token file as the visual baseline.`;

  let heading = `# ${brandLabel} Design Rules`;
  let leadLine = `Apply this visual system to matching UI files. Read \`./${specRelPath}\` for complete component contracts and verification criteria.`;
  if (format === "claude-md") {
    heading = `# CLAUDE.md: ${brandLabel} UI Rules`;
    leadLine = `Before creating or editing UI files in Claude Code, read \`./${specRelPath}\` for full component contracts and verification checklists.`;
  } else if (format === "agents-md") {
    heading = `# AGENTS.md: ${brandLabel} Visual Contract`;
    leadLine = `Repository UI contract for Codex, Antigravity, OpenCode, and compatible agents. Read \`./${specRelPath}\` for full component contracts.`;
  } else if (format === "gemini-md") {
    heading = `# GEMINI.md: ${brandLabel} UI Instructions`;
    leadLine = `Workspace UI rules for Gemini CLI. Reference \`./${specRelPath}\` whenever creating or updating frontend views, styles, or tokens.`;
  }

  const leanLines = [
    heading,
    "",
    leadLine,
    "",
    "## Core Identity",
    `- **System:** ${meta.title} (${meta.vibe}, ${activeMode} polarity; ENERGY ${meta.dials.energy}/3, RHYTHM ${meta.dials.rhythm}/3, MOTION ${meta.dials.motion}/3)`,
    `- **Direction:** ${meta.tagline.en}`,
    "",
    "## Active Tokens",
    `- **Core:** bg \`${active.bg}\` | surface \`${active.surface}\` | ink \`${active.ink}\` | muted \`${active.muted}\` | accent \`${active.accent}\` (ink \`${active.accentInk}\`) | border \`${active.border}\``,
    `- **Status:** success \`${active.success}\` | warning \`${active.warning}\` | danger \`${active.danger}\` | info \`${active.info}\` | focus \`${active.focusRing}\``,
    `- **Type & Radius:** display ${displayFont} | body ${bodyFont} | mono ${monoFont} | radius \`${radius}\``,
    "",
    "## Anti-Patterns",
    ...antiPatterns.slice(0, 5).map((item) => `- ${item}`),
    "",
    "## Stack & Adoption",
    `- **Stack:** ${stackGuidance}`,
    `- **Mode:** ${modeGuidance}`,
    `- **Full Spec:** \`./${specRelPath}\``,
  ];

  if (format === "cursor-mdc") {
    const descScalar = toYamlDoubleQuotedLocal(
      `Tastefile ${meta.title} design system rules for ${brand}`
    );
    return {
      filename: "tastefile-design.mdc",
      content:
        [
          "---",
          `description: ${descScalar}`,
          `globs: ${JSON.stringify(CURSOR_UI_GLOBS)}`,
          "alwaysApply: false",
          "---",
          "",
          ...leanLines,
        ].join("\n") + "\n",
    };
  }

  const filenameMap = {
    "claude-md": "CLAUDE.md",
    "agents-md": "AGENTS.md",
    "gemini-md": "GEMINI.md",
  };
  return {
    filename: filenameMap[format] || "DESIGN.md",
    content: `${leanLines.join("\n")}\n`,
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
      return localExportFallback(slug, kindOrFmt, stack, opts, {
        ...context,
        specPath: payload.specPath,
      });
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
    console.error(`Invalid --tokens value "${opts.tokens}". Use: auto, tailwind-v4, shadcn-css, css-vars, tailwind-v3, json, none.`);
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
    let companionSpecWritten = false;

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
        if (!companionSpecWritten) {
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
          companionSpecWritten = true;
          console.log(`  ${dryPrefix}[write] ${specRel}`);
        }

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

      let resolvedSpecPosix;
      if (LEAN_WRAPPER_FORMATS.has(fmt)) {
        const specRel = resolveSafeSpecDestination(cwd, slug, opts.force);
        resolvedSpecPosix = specRel.replace(/\\/g, "/");
        if (!companionSpecWritten && !selectedAgents.includes("design-md")) {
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
          companionSpecWritten = true;
          console.log(`  ${dryPrefix}[write] ${specRel}`);
        }
      }

      const res = await exportArtifact(
        opts.url,
        slug,
        {
          format: fmt,
          stack,
          adoptionMode,
          tokenFormat,
          specPath: resolvedSpecPosix,
          remix,
        },
        stack,
        opts,
        context
      );

      if (!opts.dryRun) {
        fs.mkdirSync(path.dirname(absOut), { recursive: true });
        fs.writeFileSync(absOut, res.content, "utf8");
      }
      written.push(relOut);
      if (fmt === "design-md") companionSpecWritten = true;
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

    const isCssTokenFormat =
      tokenFormat === "tailwind-v4" ||
      tokenFormat === "shadcn-css" ||
      tokenFormat === "css-vars";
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
