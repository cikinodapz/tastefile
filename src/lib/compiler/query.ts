import {
  AGENT_FORMATS,
  TARGET_STACKS,
  TOKEN_FORMATS,
  resolveTokenFormatForStack,
  type AdoptionMode,
  type AgentFormat,
  type TargetStack,
  type TokenFormat,
} from "./index";
import { DEFAULT_REMIX_STATE, type RemixState, type SurfacePolarity } from "../remix";
import type { DesignMeta } from "../registry/schema";

export const VALID_FORMATS = new Set<AgentFormat>([
  ...AGENT_FORMATS.map((item) => item.id),
  "css-tokens",
]);

export const VALID_STACKS = new Set<TargetStack>(
  TARGET_STACKS.map((item) => item.id)
);

export const VALID_TOKEN_FORMATS = new Set<TokenFormat>(
  TOKEN_FORMATS.map((item) => item.id)
);

export const AGENT_OUTPUT_PATHS: Record<Exclude<AgentFormat, "css-tokens">, string> = {
  "design-md": "DESIGN.md",
  "agents-md": "AGENTS.md",
  "claude-md": "CLAUDE.md",
  "gemini-md": "GEMINI.md",
  "cursor-mdc": ".cursor/rules/tastefile-design.mdc",
  prompt: "tastefile-prompt.md",
};

export function normalizeSurfacePolarity(
  rawMode: string | null | undefined,
  themeMode: DesignMeta["themeMode"]
): SurfacePolarity {
  if (rawMode === "inverted" || rawMode === "default") return rawMode;
  if (rawMode === "dark") return themeMode === "dark" ? "default" : "inverted";
  if (rawMode === "light") return themeMode === "light" ? "default" : "inverted";
  return "default";
}

export function resolveValidFormat(
  raw: string | null | undefined,
  fallback: AgentFormat = "design-md"
): AgentFormat {
  return raw && VALID_FORMATS.has(raw as AgentFormat)
    ? (raw as AgentFormat)
    : fallback;
}

export function resolveValidStack(
  raw: string | null | undefined,
  fallback: TargetStack = "nextjs-tailwind"
): TargetStack {
  return raw && VALID_STACKS.has(raw as TargetStack)
    ? (raw as TargetStack)
    : fallback;
}

export function resolveValidAdoptionMode(
  raw: string | null | undefined,
  fallback: AdoptionMode = "greenfield"
): AdoptionMode {
  return raw === "existing" || raw === "greenfield" ? raw : fallback;
}

export function resolveValidTokenFormat(
  raw: string | null | undefined,
  stack: TargetStack
): TokenFormat {
  if (raw && raw !== "auto" && VALID_TOKEN_FORMATS.has(raw as TokenFormat)) {
    return raw as TokenFormat;
  }
  return resolveTokenFormatForStack(stack);
}

export function resolveValidSpecPath(
  raw: string | null | undefined,
  slug: string
): string | undefined {
  if (!raw) return undefined;
  const normalized = raw.replaceAll("\\", "/").trim();
  if (
    normalized === "DESIGN.md" ||
    normalized === `.tastefile/${slug}-DESIGN.md`
  ) {
    return normalized;
  }
  return undefined;
}

export interface ParsedCompileQuery {
  format: AgentFormat;
  stack: TargetStack;
  adoptionMode: AdoptionMode;
  tokenFormat: TokenFormat;
  rawTokenFormat: string;
  remix: RemixState;
}

export function parseCompileSearchParams(
  params: URLSearchParams,
  themeMode: DesignMeta["themeMode"]
): ParsedCompileQuery {
  const adoptRaw = params.get("adopt") ?? params.get("adoptionMode");
  const adoptionMode = resolveValidAdoptionMode(adoptRaw, "greenfield");
  const defaultStack: TargetStack =
    adoptionMode === "existing" ? "agnostic" : "nextjs-tailwind";

  const format = resolveValidFormat(
    params.get("format") ?? params.get("a"),
    "design-md"
  );
  const stack = resolveValidStack(
    params.get("stack") ?? params.get("s"),
    defaultStack
  );
  const rawTokenFormat =
    params.get("tokenFormat") ?? params.get("token") ?? params.get("t") ?? "auto";
  const tokenFormat = resolveValidTokenFormat(rawTokenFormat, stack);

  const radiusRaw = params.get("radius") ?? params.get("r") ?? "original";
  const radiusPreset =
    radiusRaw === "sharp" || radiusRaw === "balanced" || radiusRaw === "soft"
      ? radiusRaw
      : "original";

  const modeRaw = params.get("mode") ?? params.get("m");
  const polarity = normalizeSurfacePolarity(modeRaw, themeMode);

  const remix: RemixState = {
    ...DEFAULT_REMIX_STATE,
    brandName: params.get("brand") ?? params.get("b") ?? "",
    accentHex: params.get("accent") ?? params.get("c") ?? "",
    fontPairingId: params.get("font") ?? params.get("f") ?? "original",
    radiusPreset,
    polarity,
  };

  return {
    format,
    stack,
    adoptionMode,
    tokenFormat,
    rawTokenFormat,
    remix,
  };
}
