import { z } from "zod";

const hexSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Expected 6-digit HEX color like #c72a1d");

export const DesignMetaSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(2),
  tagline: z.object({
    en: z.string().min(10),
    id: z.string().min(10),
  }),
  niche: z.object({
    en: z.string().min(2),
    id: z.string().min(2),
  }),
  category: z.enum([
    "landing-page",
    "dashboard",
    "hero-shader",
    "ecommerce",
    "design-system",
  ]),
  vibe: z.string().min(2),
  tier: z.enum(["free", "pro"]),
  themeMode: z.enum(["light", "dark"]),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  tags: z.array(z.string().min(1)).min(2),
  featured: z.boolean().default(false),
  dials: z.object({
    energy: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    rhythm: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    motion: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  }),
});

export const DesignTokensSchema = z.object({
  colors: z.object({
    bg: hexSchema,
    surface: hexSchema,
    ink: hexSchema,
    muted: hexSchema,
    accent: hexSchema,
    border: hexSchema,
  }),
  invertedColors: z.object({
    bg: hexSchema,
    surface: hexSchema,
    ink: hexSchema,
    muted: hexSchema,
    accent: hexSchema,
    border: hexSchema,
  }),
  typography: z.object({
    displayFont: z.string().min(2),
    bodyFont: z.string().min(2),
    monoFont: z.string().min(2),
    googleFontsQuery: z.string().min(2),
    scale: z.object({
      display: z.string(),
      h1: z.string(),
      h2: z.string(),
      body: z.string(),
      mono: z.string(),
    }),
  }),
  geometry: z.object({
    radius: z.string(),
    containerMax: z.string(),
    borderWidth: z.string(),
    motionEase: z.string(),
    motionDuration: z.string(),
  }),
});

export type DesignMeta = z.infer<typeof DesignMetaSchema>;
export type DesignTokens = z.infer<typeof DesignTokensSchema>;

export interface DesignSection {
  id: string;
  label: string;
  content: string;
}

export interface DesignRecord {
  meta: DesignMeta;
  tokens: DesignTokens;
  designMd: string;
  promptMd: string;
  sections: DesignSection[];
}
