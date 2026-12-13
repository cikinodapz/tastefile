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

const STACK_GUIDANCE = {
  "nextjs-tailwind":
    "Implement with Next.js App Router, semantic React Server Components where possible, next/font/google for typography, and Tailwind CSS v4 @theme custom properties.",
  "react-vite":
    "Implement as modular React + TypeScript components with Tailwind CSS v4 tokens defined in src/index.css and Google Fonts loaded in index.html.",
  astro:
    "Implement as zero-JS-by-default Astro components (.astro) with scoped styles or Tailwind v4 tokens, hydrating interactive islands only where needed.",
  "vanilla-html":
    "Implement as a clean standalone HTML document with CSS custom properties in :root, semantic HTML5 landmarks, and lightweight vanilla JavaScript.",
};

const RADIUS_VALUES = {
  sharp: "2px",
  balanced: "8px",
  soft: "16px",
};

function printHelp() {
  console.log(`
Tastefile CLI Installer
Install verified DESIGN.md specs, agent rules, and Tailwind v4 CSS tokens into any project.

COMMANDS
  list                              List available templates from Tastefile
  add <slug> [options]              Install a template into the current project

OPTIONS
  --url <baseUrl>                   Tastefile server URL (default: ${DEFAULT_URL})
  --agent <list>                    agents-md, claude-md, cursor-mdc, gemini-md, design-md, prompt, or all
                                    (comma-separated supported, e.g. --agent agents-md,design-md)
  --stack <stack>                   nextjs-tailwind | react-vite | astro | vanilla-html (auto-detected)
  --brand "<name>"                  Inject custom brand name
  --accent "#hex"                   Override accent hex color
  --mode <default|inverted|light|dark>
                                    Override surface polarity
  --radius <original|sharp|balanced|soft>
                                    Override corner radius preset
  --font <id>                       original | editorial-swiss | architect-grotesk | editorial-classic | technical-clean
  --no-css                          Skip writing <slug>-tokens.css
  --html                            Also save <slug>-source.html reference preview
  --inject                          Prepend @import for tokens CSS into globals.css / index.css
  --force, -f                       Overwrite existing files without prompting
  --yes, -y                         Skip interactive prompts (use defaults / flags)
  --help, -h                        Show this help message

EXAMPLES
  tastefile list
  tastefile add fulcrum-growth
  tastefile add fulcrum-growth --agent agents-md,cursor-mdc --brand "Acme" --accent "#156343"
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
    brand: "",
    accent: "",
    mode: "default",
    radius: "original",
    font: "original",
    css: true,
    html: false,
    inject: false,
    force: false,
    yes: false,
    help: false,
  };

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--help" || a === "-h") opts.help = true;
    else if (a === "--force" || a === "-f") opts.force = true;
    else if (a === "--yes" || a === "-y") opts.yes = true;
    else if (a === "--no-css") opts.css = false;
    else if (a === "--css") opts.css = true;
    else if (a === "--html") opts.html = true;
    else if (a === "--inject") opts.inject = true;
    else if (a.startsWith("--url=")) opts.url = a.slice(6);
    else if (a === "--url" && args[i + 1]) opts.url = args[++i];
    else if (a.startsWith("--agent=")) opts.agent = a.slice(8);
    else if (a === "--agent" && args[i + 1]) opts.agent = args[++i];
    else if (a.startsWith("--stack=")) opts.stack = a.slice(8);
    else if (a === "--stack" && args[i + 1]) opts.stack = args[++i];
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

function detectProjectStack(cwd) {
  const pkgPath = path.join(cwd, "package.json");
  if (!fs.existsSync(pkgPath)) return "vanilla-html";
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    if (deps.next) return "nextjs-tailwind";
    if (deps.astro) return "astro";
    if (deps.react || deps.vite) return "react-vite";
  } catch {
    return "vanilla-html";
  }
  return "vanilla-html";
}

function detectDefaultAgent(cwd) {
  if (fs.existsSync(path.join(cwd, ".cursor"))) return "cursor-mdc";
  if (fs.existsSync(path.join(cwd, "CLAUDE.md"))) return "claude-md";
  if (fs.existsSync(path.join(cwd, "GEMINI.md"))) return "gemini-md";
  return "agents-md";
}

function resolveCssOutputPath(cwd, slug) {
  const candidates = [
    path.join("src", "app"),
    path.join("src", "styles"),
    "src",
    "styles",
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

function pickInkLocal(hex) {
  const clean = (hex || "#111110").replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.45 ? "#111110" : "#f6f5f0";
}

function localExportFallback(slug, format, stack, opts) {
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
  const colors = {
    bg: base.bg,
    surface: base.surface,
    ink: base.ink,
    muted: base.muted,
    accent: opts.accent || base.accent,
    accentInk: pickInkLocal(opts.accent || base.accent),
    border: base.border,
  };
  const radius =
    opts.radius !== "original" && RADIUS_VALUES[opts.radius]
      ? RADIUS_VALUES[opts.radius]
      : tokens.geometry.radius;
  const brand = (opts.brand || "").trim() || meta.title;
  const stackGuidance = STACK_GUIDANCE[stack] || STACK_GUIDANCE["nextjs-tailwind"];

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
      .replaceAll("{{displayFont}}", tokens.typography.displayFont)
      .replaceAll("{{bodyFont}}", tokens.typography.bodyFont)
      .replaceAll("{{monoFont}}", tokens.typography.monoFont)
      .replaceAll("{{stackGuidance}}", stackGuidance);

  if (format === "css-tokens") {
    return {
      filename: `${slug}-tokens.css`,
      content: `/* Tastefile Design Tokens: ${meta.title} (${brand}) */\n/* Google Fonts: https://fonts.googleapis.com/css2?${tokens.typography.googleFontsQuery}&display=swap */\n\n@theme {\n  --color-canvas: ${colors.bg};\n  --color-surface: ${colors.surface};\n  --color-ink: ${colors.ink};\n  --color-muted: ${colors.muted};\n  --color-accent: ${colors.accent};\n  --color-accent-ink: ${colors.accentInk};\n  --color-line: ${colors.border};\n  --radius-control: ${radius};\n  --font-display: ${tokens.typography.displayFont};\n  --font-body: ${tokens.typography.bodyFont};\n  --font-mono: ${tokens.typography.monoFont};\n}\n\n:root {\n  --tf-bg: ${colors.bg};\n  --tf-surface: ${colors.surface};\n  --tf-ink: ${colors.ink};\n  --tf-muted: ${colors.muted};\n  --tf-accent: ${colors.accent};\n  --tf-accent-ink: ${colors.accentInk};\n  --tf-border: ${colors.border};\n  --tf-radius: ${radius};\n  --tf-font-display: ${tokens.typography.displayFont};\n  --tf-font-body: ${tokens.typography.bodyFont};\n  --tf-font-mono: ${tokens.typography.monoFont};\n}\n`,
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
    `- **Display Font:** ${tokens.typography.displayFont}`,
    `- **Body Font:** ${tokens.typography.bodyFont}`,
    `- **Mono Font:** ${tokens.typography.monoFont}`,
    `- **Corner Radius:** ${radius}`,
  ].join("\n");

  const body = interpolate(designMdRaw).trim();
  if (format === "prompt") {
    return {
      filename: `${slug}-prompt.md`,
      content: `# Build Prompt: ${brand} (Based on ${meta.title})\n\n${interpolate(promptRaw).trim()}\n\n${tokenBlock}\n\n## Stack Requirements\n${stackGuidance}`,
    };
  }
  if (format === "cursor-mdc") {
    return {
      filename: "tastefile-design.mdc",
      content: `---\ndescription: Tastefile ${meta.title} design system rules for ${brand}\nglobs: ["**/*.tsx", "**/*.jsx", "**/*.astro", "**/*.html", "**/*.css"]\nalwaysApply: true\n---\n\n${tokenBlock}\n\n${body}\n\n## Stack Requirements\n${stackGuidance}`,
    };
  }
  const filenameMap = {
    "design-md": "DESIGN.md",
    "claude-md": "CLAUDE.md",
    "agents-md": "AGENTS.md",
    "gemini-md": "GEMINI.md",
  };
  return {
    filename: filenameMap[format] || "DESIGN.md",
    content: `# ${filenameMap[format] || "DESIGN.md"}: ${brand} (${meta.title})\n\n${tokenBlock}\n\n## Stack\n${stackGuidance}\n\n${body}`,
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

async function exportArtifact(baseUrl, slug, payload, stack, opts) {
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
      return localExportFallback(slug, kindOrFmt, stack, opts);
    }
    throw err;
  }
}

async function confirmOverwrite(rl, relPath) {
  const ans = await rl.question(`File "${relPath}" already exists. Overwrite? (y/N): `);
  return ans.trim().toLowerCase() === "y" || ans.trim().toLowerCase() === "yes";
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
  const cwd = process.cwd();
  const { designs, source } = await getDesignsCatalog(opts.url);
  const found = designs.find((d) => d.meta.slug === slug);

  if (!found) {
    console.error(`Template "${slug}" not found on ${source}.`);
    console.error(`Available slugs: ${designs.map((d) => d.meta.slug).join(", ")}`);
    process.exit(1);
  }

  const stack = opts.stack || detectProjectStack(cwd);
  const interactive = !opts.yes && input.isTTY;
  const rl = interactive ? readline.createInterface({ input, output }) : null;

  try {
    let agentRaw = opts.agent;
    if (!agentRaw) {
      const suggested = detectDefaultAgent(cwd);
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

    console.log(`\nInstalling "${found.meta.title}" (${slug}) from ${source}`);
    console.log(`  Target dir : ${cwd}`);
    console.log(`  Stack      : ${stack}`);
    console.log(`  Formats    : ${selectedAgents.join(", ")}${opts.css ? ", css-tokens" : ""}${opts.html ? ", source-html" : ""}\n`);

    const written = [];

    for (const fmt of selectedAgents) {
      const res = await exportArtifact(
        opts.url,
        slug,
        { format: fmt, stack, remix },
        stack,
        opts
      );
      const relOut = AGENT_PATHS[fmt] || res.filename;
      const absOut = path.join(cwd, relOut);

      if (fs.existsSync(absOut) && !opts.force) {
        if (rl && !(await confirmOverwrite(rl, relOut))) {
          console.log(`  [skip] ${relOut}`);
          continue;
        } else if (!rl) {
          console.log(`  [skip] ${relOut} (already exists, pass --force to overwrite)`);
          continue;
        }
      }

      fs.mkdirSync(path.dirname(absOut), { recursive: true });
      fs.writeFileSync(absOut, res.content, "utf8");
      written.push(relOut);
      console.log(`  [write] ${relOut}`);
    }

    let cssRelPath = null;
    if (opts.css) {
      const cssRes = await exportArtifact(
        opts.url,
        slug,
        { format: "css-tokens", stack, remix },
        stack,
        opts
      );
      cssRelPath = resolveCssOutputPath(cwd, slug);
      const absCss = path.join(cwd, cssRelPath);
      const canWrite =
        !fs.existsSync(absCss) || opts.force || (rl && (await confirmOverwrite(rl, cssRelPath)));

      if (canWrite) {
        fs.mkdirSync(path.dirname(absCss), { recursive: true });
        fs.writeFileSync(absCss, cssRes.content, "utf8");
        written.push(cssRelPath);
        console.log(`  [write] ${cssRelPath}`);
      } else {
        console.log(`  [skip] ${cssRelPath}`);
      }
    }

    if (opts.html) {
      const htmlRes = await exportArtifact(
        opts.url,
        slug,
        { kind: "source-html", remix },
        stack,
        opts
      );
      const htmlRel = `${slug}-preview.html`;
      const absHtml = path.join(cwd, htmlRel);
      const canWrite =
        !fs.existsSync(absHtml) || opts.force || (rl && (await confirmOverwrite(rl, htmlRel)));
      if (canWrite) {
        fs.writeFileSync(absHtml, htmlRes.content, "utf8");
        written.push(htmlRel);
        console.log(`  [write] ${htmlRel}`);
      }
    }

    const mainCss = cssRelPath ? findMainCssFile(cwd) : null;
    if (opts.inject && cssRelPath && mainCss) {
      const absMain = path.join(cwd, mainCss);
      const current = fs.readFileSync(absMain, "utf8");
      const relImport = path
        .relative(path.dirname(absMain), path.join(cwd, cssRelPath))
        .replace(/\\/g, "/");
      const importStmt = `@import "${relImport.startsWith(".") ? relImport : `./${relImport}`}";`;
      if (!current.includes(cssRelPath.split(/[/\\]/).pop())) {
        fs.writeFileSync(absMain, `${importStmt}\n${current}`, "utf8");
        console.log(`  [inject] Added ${importStmt} to ${mainCss}`);
      }
    }

    console.log(`\nDone! Installed ${written.length} file(s).`);
    if (cssRelPath && mainCss && !opts.inject) {
      const relImport = path
        .relative(path.dirname(path.join(cwd, mainCss)), path.join(cwd, cssRelPath))
        .replace(/\\/g, "/");
      console.log(
        `\nNext: import the CSS tokens in ${mainCss}:\n  @import "${relImport.startsWith(".") ? relImport : `./${relImport}`}";`
      );
    }
    console.log(
      `\nTell your coding agent:\n  "Follow the design tokens and rules in ${written[0] || "AGENTS.md"} to build the UI."\n`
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
