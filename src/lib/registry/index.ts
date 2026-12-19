import { GENERATED_DESIGNS, GENERATED_PREVIEWS } from "./generated";
import type { DesignRecord } from "./schema";

const DESIGNS_BY_SLUG = new Map<string, DesignRecord>(
  GENERATED_DESIGNS.map((record) => [record.meta.slug, record])
);

export function getAllDesigns(): DesignRecord[] {
  return GENERATED_DESIGNS;
}

export function getDesignBySlug(slug: string): DesignRecord | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  return DESIGNS_BY_SLUG.get(slug) ?? null;
}

export function getDesignPreviewHtml(slug: string): string | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  return GENERATED_PREVIEWS[slug] ?? null;
}
