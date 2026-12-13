import fs from "node:fs";
import path from "node:path";
import {
  DesignMetaSchema,
  DesignTokensSchema,
  type DesignRecord,
  type DesignSection,
} from "./schema";

const DESIGNS_ROOT = path.join(process.cwd(), "designs");

function formatSectionLabel(filename: string): string {
  const base = filename.replace(/\.md$/i, "");
  return base
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function readDesignFromDisk(slug: string): DesignRecord | null {
  const dir = path.join(DESIGNS_ROOT, slug);
  if (!fs.existsSync(dir)) return null;

  const metaRaw = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
  const tokensRaw = JSON.parse(fs.readFileSync(path.join(dir, "tokens.json"), "utf8"));

  const meta = DesignMetaSchema.parse(metaRaw);
  const tokens = DesignTokensSchema.parse(tokensRaw);
  const designMd = fs.readFileSync(path.join(dir, "DESIGN.md"), "utf8");
  const promptMd = fs.readFileSync(path.join(dir, "prompt.md"), "utf8");

  const sectionsDir = path.join(dir, "sections");
  const sections: DesignSection[] = [];
  if (fs.existsSync(sectionsDir)) {
    const files = fs
      .readdirSync(sectionsDir)
      .filter((f) => f.endsWith(".md"))
      .sort();
    for (const file of files) {
      sections.push({
        id: file.replace(/\.md$/i, ""),
        label: formatSectionLabel(file),
        content: fs.readFileSync(path.join(sectionsDir, file), "utf8"),
      });
    }
  }

  return {
    meta,
    tokens,
    designMd,
    promptMd,
    sections,
  };
}

export function getAllDesigns(): DesignRecord[] {
  if (!fs.existsSync(DESIGNS_ROOT)) return [];
  const entries = fs
    .readdirSync(DESIGNS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  const records: DesignRecord[] = [];
  for (const slug of entries) {
    const rec = readDesignFromDisk(slug);
    if (rec) records.push(rec);
  }

  return records.sort((a, b) => {
    if (a.meta.featured !== b.meta.featured) {
      return a.meta.featured ? -1 : 1;
    }
    return b.meta.publishedAt.localeCompare(a.meta.publishedAt);
  });
}

export function getDesignBySlug(slug: string): DesignRecord | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  return readDesignFromDisk(slug);
}

export function getDesignPreviewHtml(slug: string): string | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const previewPath = path.join(DESIGNS_ROOT, slug, "preview.html");
  if (!fs.existsSync(previewPath)) return null;
  return fs.readFileSync(previewPath, "utf8");
}
