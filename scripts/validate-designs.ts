import fs from "node:fs";
import path from "node:path";
import { DesignMetaSchema, DesignTokensSchema } from "../src/lib/registry/schema";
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
      try {
        const meta = DesignMetaSchema.parse(
          JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"))
        );
        if (meta.slug !== slug) {
          errors.push(`meta.slug (${meta.slug}) does not match folder name (${slug})`);
        }
      } catch (err) {
        errors.push(`meta.json schema error: ${String(err)}`);
      }

      try {
        const tokens = DesignTokensSchema.parse(
          JSON.parse(fs.readFileSync(path.join(dir, "tokens.json"), "utf8"))
        );
        const primaryRatio = contrastRatio(tokens.colors.ink, tokens.colors.bg);
        if (primaryRatio < 4.5) {
          errors.push(`Primary contrast too low: ${primaryRatio}:1 (min 4.5:1)`);
        }
        const invertedRatio = contrastRatio(
          tokens.invertedColors.ink,
          tokens.invertedColors.bg
        );
        if (invertedRatio < 4.5) {
          errors.push(`Inverted contrast too low: ${invertedRatio}:1 (min 4.5:1)`);
        }
      } catch (err) {
        errors.push(`tokens.json schema error: ${String(err)}`);
      }

      const designMd = fs.readFileSync(path.join(dir, "DESIGN.md"), "utf8");
      for (const heading of REQUIRED_DESIGN_MD_HEADINGS) {
        if (!designMd.includes(heading)) {
          errors.push(`DESIGN.md missing required heading: "${heading}"`);
        }
      }

      const previewHtml = fs.readFileSync(path.join(dir, "preview.html"), "utf8");
      if (!previewHtml.includes("TASTEFILE_REMIX")) {
        errors.push("preview.html missing TASTEFILE_REMIX postMessage listener");
      }
      if (!previewHtml.includes("--tf-bg") || !previewHtml.includes("--tf-accent")) {
        errors.push("preview.html missing --tf-bg or --tf-accent CSS custom properties");
      }

      const sectionsDir = path.join(dir, "sections");
      if (!fs.existsSync(sectionsDir)) {
        errors.push("Missing sections/ directory");
      } else {
        const sectionFiles = fs
          .readdirSync(sectionsDir)
          .filter((f) => f.endsWith(".md"));
        if (sectionFiles.length < 2) {
          errors.push(`Expected at least 2 section prompts, found ${sectionFiles.length}`);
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
