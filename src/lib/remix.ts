import type { DesignTokens } from "./registry/schema";
import { normalizeHex, pickReadableInk } from "./contrast";

export type RadiusPreset = "sharp" | "balanced" | "soft";
export type SurfacePolarity = "default" | "inverted";

export interface FontPairing {
  id: string;
  label: string;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  googleFontsQuery: string;
}

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: "original",
    label: "Original Spec",
    displayFont: "",
    bodyFont: "",
    monoFont: "",
    googleFontsQuery: "",
  },
  {
    id: "editorial-swiss",
    label: "Instrument Serif + Plus Jakarta Sans",
    displayFont: "'Instrument Serif', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    monoFont: "'IBM Plex Mono', monospace",
    googleFontsQuery:
      "family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500",
  },
  {
    id: "architect-grotesk",
    label: "Syne + Manrope",
    displayFont: "'Syne', system-ui, sans-serif",
    bodyFont: "'Manrope', system-ui, sans-serif",
    monoFont: "'IBM Plex Mono', monospace",
    googleFontsQuery:
      "family=Syne:wght@600;700;800&family=Manrope:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500",
  },
  {
    id: "editorial-classic",
    label: "Newsreader + DM Sans",
    displayFont: "'Newsreader', Georgia, serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    monoFont: "'IBM Plex Mono', monospace",
    googleFontsQuery:
      "family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500",
  },
  {
    id: "technical-clean",
    label: "Bricolage Grotesque + Public Sans",
    displayFont: "'Bricolage Grotesque', system-ui, sans-serif",
    bodyFont: "'Public Sans', system-ui, sans-serif",
    monoFont: "'IBM Plex Mono', monospace",
    googleFontsQuery:
      "family=Bricolage+Grotesque:wght@600;700&family=Public+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500",
  },
];

export interface AccentPreset {
  readonly id: string;
  readonly label: string;
  readonly hex: string;
  readonly lightHex: string;
  readonly darkHex: string;
}

export const ACCENT_PRESETS: readonly AccentPreset[] = [
  { id: "original", label: "Original", hex: "", lightHex: "", darkHex: "" },
  {
    id: "vermilion",
    label: "Vermilion",
    hex: "#b82418",
    lightHex: "#b82418",
    darkHex: "#f87166",
  },
  {
    id: "cobalt",
    label: "Cobalt",
    hex: "#1d4ed8",
    lightHex: "#1d4ed8",
    darkHex: "#73a6ff",
  },
  {
    id: "forest",
    label: "Forest",
    hex: "#156343",
    lightHex: "#156343",
    darkHex: "#4ade9b",
  },
  {
    id: "ochre",
    label: "Ochre",
    hex: "#964406",
    lightHex: "#964406",
    darkHex: "#f0a642",
  },
  {
    id: "plum",
    label: "Oxblood",
    hex: "#7c1d3d",
    lightHex: "#7c1d3d",
    darkHex: "#f47ca0",
  },
  {
    id: "teal",
    label: "Mineral",
    hex: "#0d6565",
    lightHex: "#0d6565",
    darkHex: "#4dd4ce",
  },
] as const;

export function getEffectiveThemeMode(
  defaultMode: "dark" | "light",
  polarity: SurfacePolarity
): "dark" | "light" {
  if (polarity === "default") return defaultMode;
  return defaultMode === "dark" ? "light" : "dark";
}

export function getPresetAccentHex(
  preset: AccentPreset,
  effectiveMode: "dark" | "light"
): string {
  if (preset.id === "original") return "";
  return effectiveMode === "dark" ? preset.darkHex : preset.lightHex;
}

export const RADIUS_VALUES: Record<RadiusPreset, string> = {
  sharp: "2px",
  balanced: "8px",
  soft: "16px",
};

export interface RemixState {
  accentHex: string;
  fontPairingId: string;
  radiusPreset: RadiusPreset | "original";
  polarity: SurfacePolarity;
  brandName: string;
}

export const DEFAULT_REMIX_STATE: RemixState = {
  accentHex: "",
  fontPairingId: "original",
  radiusPreset: "original",
  polarity: "default",
  brandName: "",
};

export interface ResolvedRemix {
  colors: {
    bg: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    accentInk: string;
    border: string;
  };
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  googleFontsQuery: string;
  radius: string;
  brandName: string;
  isCustomized: boolean;
}

export function resolveRemixTokens(
  tokens: DesignTokens,
  remix: RemixState,
  fallbackBrand: string
): ResolvedRemix {
  const baseColors =
    remix.polarity === "inverted" ? tokens.invertedColors : tokens.colors;
  const accent = remix.accentHex
    ? normalizeHex(remix.accentHex)
    : baseColors.accent;
  const pairing =
    FONT_PAIRINGS.find((p) => p.id === remix.fontPairingId) ?? FONT_PAIRINGS[0];

  const isCustomized =
    Boolean(remix.accentHex) ||
    remix.fontPairingId !== "original" ||
    remix.radiusPreset !== "original" ||
    remix.polarity !== "default" ||
    Boolean(remix.brandName.trim());

  return {
    colors: {
      bg: baseColors.bg,
      surface: baseColors.surface,
      ink: baseColors.ink,
      muted: baseColors.muted,
      accent,
      accentInk: pickReadableInk(accent),
      border: baseColors.border,
    },
    displayFont: pairing.displayFont || tokens.typography.displayFont,
    bodyFont: pairing.bodyFont || tokens.typography.bodyFont,
    monoFont: pairing.monoFont || tokens.typography.monoFont,
    googleFontsQuery: pairing.googleFontsQuery || tokens.typography.googleFontsQuery,
    radius:
      remix.radiusPreset === "original"
        ? tokens.geometry.radius
        : RADIUS_VALUES[remix.radiusPreset],
    brandName: remix.brandName.trim() || fallbackBrand,
    isCustomized,
  };
}
