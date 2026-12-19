import fs from "node:fs";
import path from "node:path";
import {
  DesignMetaSchema,
  DesignTokensSchema,
  type DesignMeta,
  type DesignTokens,
} from "../src/lib/registry/schema";
import { contrastRatio } from "../src/lib/contrast";

const DESIGNS_ROOT = path.join(process.cwd(), "designs");

const REQUIRED_DESIGN_MD_HEADINGS = [
  "## 1. Visual Thesis",
  "## 2. Anti-Patterns",
  "## 3. Design Tokens",
  "## 4. Layout",
  "## 5. Component Contracts",
  "## 6. Agent Verification Checklist",
];

const WCAG_AA_MIN = 4.5;

type Palette = DesignTokens["colors"];

function checkPaletteContrast(
  label: string,
  palette: Palette,
  errors: string[]
): void {
  const pairs: Array<[string, string, string]> = [
    ["ink/bg", palette.ink, palette.bg],
    ["ink/surface", palette.ink, palette.surface],
    ["muted/bg", palette.muted, palette.bg],
    ["muted/surface", palette.muted, palette.surface],
    ["accent/bg", palette.accent, palette.bg],
    ["accent/surface", palette.accent, palette.surface],
  ];

  for (const [pairName, fg, bg] of pairs) {
    const ratio = contrastRatio(fg, bg);
    if (ratio < WCAG_AA_MIN) {
      errors.push(
        `${label} contrast FAIL (${pairName}: ${fg} on ${bg}) = ${ratio}:1 (min ${WCAG_AA_MIN}:1)`
      );
    }
  }
}

function validateAll(): void {
  if (!fs.existsSync(DESIGNS_ROOT)) {
    console.error("FAIL: designs/ directory does not exist.");
    process.exit(1);
  }

  const dirs = fs
    .readdirSync(DESIGNS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  if (dirs.length === 0) {
    console.error("FAIL: No design folders found in designs/.");
    process.exit(1);
  }

  let hasError = false;

  for (const slug of dirs) {
    const dir = path.join(DESIGNS_ROOT, slug);
    const errors: string[] = [];

    const requiredFiles = [
      "meta.json",
      "tokens.json",
      "DESIGN.md",
      "prompt.md",
      "preview.html",
    ];
    for (const file of requiredFiles) {
      if (!fs.existsSync(path.join(dir, file))) {
        errors.push(`Missing required file: ${file}`);
      }
    }

    if (errors.length === 0) {
      let parsedMeta: DesignMeta | null = null;
      let parsedTokens: DesignTokens | null = null;

      const metaRaw = fs.readFileSync(path.join(dir, "meta.json"), "utf8");
      if (metaRaw.includes("\u2014")) {
        errors.push("meta.json contains forbidden em dash (\\u2014)");
      }

      try {
        const metaJson = JSON.parse(metaRaw) as Record<string, unknown>;
        if ("tier" in metaJson) {
          errors.push('meta.json contains forbidden "tier" field (open showcase only)');
        }
        parsedMeta = DesignMetaSchema.parse(metaJson);
        if (parsedMeta.slug !== slug) {
          errors.push(
            `meta.slug (${parsedMeta.slug}) does not match folder name (${slug})`
          );
        }
      } catch (err) {
        errors.push(`meta.json schema error: ${String(err)}`);
      }

      try {
        parsedTokens = DesignTokensSchema.parse(
          JSON.parse(fs.readFileSync(path.join(dir, "tokens.json"), "utf8"))
        );
        checkPaletteContrast("colors", parsedTokens.colors, errors);
        checkPaletteContrast("invertedColors", parsedTokens.invertedColors, errors);
      } catch (err) {
        errors.push(`tokens.json schema error: ${String(err)}`);
      }

      const designMd = fs.readFileSync(path.join(dir, "DESIGN.md"), "utf8");
      if (designMd.includes("\u2014")) {
        errors.push("DESIGN.md contains forbidden em dash (\\u2014)");
      }
      for (const heading of REQUIRED_DESIGN_MD_HEADINGS) {
        if (!designMd.includes(heading)) {
          errors.push(`DESIGN.md missing required heading: "${heading}"`);
        }
      }

      const dialMatch = designMd.match(
        /Dial:\s*ENERGY\s*(\d)\s*\/\s*RHYTHM\s*(\d)\s*\/\s*MOTION\s*(\d)/i
      );
      if (!dialMatch) {
        errors.push(
          'DESIGN.md missing Dial declaration (expected "Dial: ENERGY X / RHYTHM Y / MOTION Z")'
        );
      } else if (parsedMeta) {
        const energy = Number(dialMatch[1]);
        const rhythm = Number(dialMatch[2]);
        const motion = Number(dialMatch[3]);
        if (
          energy !== parsedMeta.dials.energy ||
          rhythm !== parsedMeta.dials.rhythm ||
          motion !== parsedMeta.dials.motion
        ) {
          errors.push(
            `DESIGN.md Dial (${energy}/${rhythm}/${motion}) does not match meta.json dials (${parsedMeta.dials.energy}/${parsedMeta.dials.rhythm}/${parsedMeta.dials.motion})`
          );
        }
      }

      const previewHtml = fs.readFileSync(path.join(dir, "preview.html"), "utf8");
      if (previewHtml.includes("\u2014")) {
        errors.push("preview.html contains forbidden em dash (\\u2014)");
      }
      if (!previewHtml.includes("TASTEFILE_REMIX")) {
        errors.push("preview.html missing TASTEFILE_REMIX postMessage listener");
      }
      if (!previewHtml.includes("TASTEFILE_REPLAY")) {
        errors.push("preview.html missing TASTEFILE_REPLAY postMessage listener");
      }
      if (!previewHtml.includes("--tf-bg") || !previewHtml.includes("--tf-accent")) {
        errors.push("preview.html missing --tf-bg or --tf-accent CSS custom properties");
      }
      if (!/<html[^>]*\blang=/i.test(previewHtml)) {
        errors.push('preview.html missing semantic "<html lang=...>" attribute');
      }
      if (!/<main\b/i.test(previewHtml)) {
        errors.push("preview.html missing semantic <main> landmark");
      }
      if (!/<h1\b/i.test(previewHtml)) {
        errors.push("preview.html missing <h1> heading");
      }
      if (!previewHtml.includes("prefers-reduced-motion")) {
        errors.push("preview.html missing prefers-reduced-motion support");
      }

      const accentInkMatch = previewHtml.match(
        /--tf-accent-ink:\s*(#[0-9a-fA-F]{3,6})/
      );
      if (!accentInkMatch) {
        errors.push("preview.html missing --tf-accent-ink hex token");
      } else if (parsedTokens) {
        const accentInkHex = accentInkMatch[1];
        const accentInkRatio = contrastRatio(accentInkHex, parsedTokens.colors.accent);
        if (accentInkRatio < WCAG_AA_MIN) {
          errors.push(
            `preview.html --tf-accent-ink contrast FAIL (${accentInkHex} on ${parsedTokens.colors.accent}) = ${accentInkRatio}:1 (min ${WCAG_AA_MIN}:1)`
          );
        }
      }

      const sectionsDir = path.join(dir, "sections");
      if (!fs.existsSync(sectionsDir)) {
        errors.push("Missing sections/ directory");
      } else {
        const sectionFiles = fs
          .readdirSync(sectionsDir)
          .filter((f) => f.endsWith(".md"));
        if (sectionFiles.length < 2) {
          errors.push(
            `Expected at least 2 section prompts, found ${sectionFiles.length}`
          );
        }
      }
    }

    if (errors.length > 0) {
      hasError = true;
      console.error(`[FAIL] ${slug}`);
      for (const e of errors) {
        console.error(`  - ${e}`);
      }
    } else {
      console.log(`[PASS] ${slug}`);
    }
  }

  if (hasError) {
    process.exit(1);
  }
  console.log(`\nAll ${dirs.length} Tastefile design systems passed validation.`);
}

validateAll();
