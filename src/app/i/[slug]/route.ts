import { NextRequest, NextResponse } from "next/server";
import { getDesignBySlug } from "@/lib/registry";
import {
  AGENT_OUTPUT_PATHS,
  VALID_FORMATS,
  VALID_STACKS,
  VALID_TOKEN_FORMATS,
  parseCompileSearchParams,
  type ParsedCompileQuery,
} from "@/lib/compiler/query";
import { FONT_PAIRINGS } from "@/lib/remix";
import type { AgentFormat, TargetStack, TokenFormat } from "@/lib/compiler";

type RunnerKind = "sh" | "ps" | "node";

const VALID_STRATEGIES = new Set(["auto", "reference", "replace", "skip"]);
const VALID_ADOPT_MODES = new Set(["existing", "greenfield"]);
const VALID_MODES = new Set(["default", "inverted", "light", "dark"]);
const VALID_RADIUS_PRESETS = new Set(["original", "sharp", "balanced", "soft"]);
const VALID_FONT_IDS = new Set(FONT_PAIRINGS.map((p) => p.id));

const STRICT_HEX_RE = /^#?(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const STRICT_HOST_RE =
  /^(?:localhost|(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)(?::(\d{1,5}))?$/;

interface InstallerConfig {
  origin: string;
  slug: string;
  title: string;
  explicitAgent: string;
  explicitStack: string;
  explicitAdopt: string;
  explicitTokenFormat: string;
  strategy: string;
  brand: string;
  accent: string;
  font: string;
  radius: string;
  mode: string;
}

function shQuote(value: string): string {
  return `'${value.replace(/\0/g, "").replace(/'/g, "'\\''")}'`;
}

function psQuote(value: string): string {
  return `'${value.replace(/\0/g, "").replace(/'/g, "''")}'`;
}

function isValidHost(host: string): boolean {
  if (!host || host.length > 253) return false;
  const match = STRICT_HOST_RE.exec(host);
  if (!match) return false;
  if (match[1] !== undefined) {
    const port = Number(match[1]);
    if (!Number.isInteger(port) || port < 1 || port > 65535) return false;
  }
  return true;
}

function normalizeProtocol(raw: string | null): "http" | "https" | null {
  if (!raw) return null;
  const first = raw.split(",")[0]?.trim().toLowerCase().replace(/:$/, "");
  if (first === "http" || first === "https") return first;
  return null;
}

function resolveOrigin(req: NextRequest): string {
  const rawForwardedHost = req.headers.get("x-forwarded-host");
  if (rawForwardedHost) {
    const candidateHost = rawForwardedHost.trim();
    if (isValidHost(candidateHost)) {
      const proto =
        normalizeProtocol(req.headers.get("x-forwarded-proto")) ?? "https";
      return `${proto}://${candidateHost}`;
    }
  }
  const nextProto = normalizeProtocol(req.nextUrl.protocol) ?? "https";
  const nextHost = req.nextUrl.host.trim();
  if (isValidHost(nextHost)) {
    return `${nextProto}://${nextHost}`;
  }
  return "https://tastefile.cikinodapz.dev";
}

function sanitizeBrand(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/[`$\\"'|;&<>(){}\[\]!*?~^%#/:=]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 64);
}

function sanitizeAccent(raw: string): string {
  const trimmed = raw.trim();
  if (!STRICT_HEX_RE.test(trimmed)) return "";
  const hex = trimmed.replace(/^#/, "").toLowerCase();
  if (hex.length === 3) {
    return `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }
  return `#${hex}`;
}

function sanitizeTitle(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 64);
}

function buildRawQuerySuffix(cfg: InstallerConfig): string {
  const params = new URLSearchParams();
  if (cfg.brand) params.set("brand", cfg.brand);
  if (cfg.accent) params.set("accent", cfg.accent);
  if (cfg.font !== "original") params.set("font", cfg.font);
  if (cfg.radius !== "original") params.set("radius", cfg.radius);
  if (cfg.mode !== "default") params.set("mode", cfg.mode);
  const qs = params.toString();
  return qs ? `&${qs}` : "";
}

function buildNodeInstaller(cfg: InstallerConfig): string {
  const rawSuffix = buildRawQuerySuffix(cfg);
  return `// Tastefile Zero-Residue Installer (${cfg.slug})
(async () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const cwd = process.cwd();
  const origin = ${JSON.stringify(cfg.origin)};
  const slug = ${JSON.stringify(cfg.slug)};
  const title = ${JSON.stringify(cfg.title)};
  const explicitAgent = ${JSON.stringify(cfg.explicitAgent)};
  const explicitStack = ${JSON.stringify(cfg.explicitStack)};
  const explicitAdopt = ${JSON.stringify(cfg.explicitAdopt)};
  const explicitToken = ${JSON.stringify(cfg.explicitTokenFormat)};
  const strategy = ${JSON.stringify(cfg.strategy)};
  const rawSuffix = ${JSON.stringify(rawSuffix)};
  const AGENT_PATHS = ${JSON.stringify(AGENT_OUTPUT_PATHS)};

  const exists = (p) => fs.existsSync(path.join(cwd, p));
  const readJson = (p) => {
    try { return JSON.parse(fs.readFileSync(path.join(cwd, p), "utf8")); } catch { return null; }
  };

  function detectTailwind() {
    const pkg = readJson("package.json");
    if (!pkg) return { hasTw: false, isTw3: false, isTw4: false };
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    if (!deps.tailwindcss) return { hasTw: false, isTw3: false, isTw4: false };
    const twVer = String(deps.tailwindcss);
    const isTw3 = /(^|[~^<>=\\s])3\\./.test(twVer);
    const isTwLegacy = /(^|[~^<>=\\s])[0-2]\\./.test(twVer);
    return { hasTw: true, isTw3, isTw4: !isTw3 && !isTwLegacy };
  }

  const twState = detectTailwind();

  function detectStack() {
    const pkg = readJson("package.json");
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
    if (exists("pubspec.yaml") || (exists("ios") && exists("android"))) return "mobile-native";
    if (exists("composer.json") || exists("manage.py") || exists("Gemfile") || exists("templates")) return "server-templates";
    return "agnostic";
  }

  function detectExisting() {
    return ["package.json", ".git", "src", "app", "pubspec.yaml", "pyproject.toml", "go.mod", "Cargo.toml", "composer.json", "Gemfile", "AGENTS.md", "CLAUDE.md", "GEMINI.md"].some(exists);
  }

  function defaultTokenForStack(s) {
    if (s === "mobile-native") return "json";
    if (s === "tailwind-v3" || twState.isTw3) return "tailwind-v3";
    if (twState.isTw4) return "tailwind-v4";
    return "css-vars";
  }

  function resolveTokenPath(tFmt) {
    if (tFmt === "tailwind-v3") return slug + "-tailwind.theme.mjs";
    if (tFmt === "json") return exists("design-tokens") ? path.join("design-tokens", slug + "-tokens.json") : slug + "-tokens.json";
    const cssFile = tFmt === "shadcn-css" ? slug + "-shadcn.css" : slug + "-tokens.css";
    const isNonWebSrc = exists("Cargo.toml") || exists("go.mod") || exists("pyproject.toml") || exists("pubspec.yaml");
    const cssDirs = isNonWebSrc
      ? ["styles", "static/css"]
      : ["src/app", "app/assets/stylesheets", "app", "src/styles", "resources/css", "src", "styles", "static/css"];
    for (const dir of cssDirs) {
      const abs = path.join(cwd, dir);
      if (fs.existsSync(abs) && fs.statSync(abs).isDirectory()) return path.join(dir, cssFile);
    }
    return cssFile;
  }

  function resolveSafeSpecPath() {
    const defaultAbs = path.join(cwd, "DESIGN.md");
    if (strategy === "replace" || !fs.existsSync(defaultAbs)) return "DESIGN.md";
    try {
      const head = fs.readFileSync(defaultAbs, "utf8").slice(0, 200);
      if (head.includes("Generated by Tastefile")) return "DESIGN.md";
    } catch {}
    return path.join(".tastefile", slug + "-DESIGN.md");
  }

  function upsertPointer(filePath, targetSpec) {
    const abs = path.join(cwd, filePath);
    const posixTarget = targetSpec.replace(/\\\\/g, "/");
    const start = "<!-- tastefile:start -->";
    const end = "<!-- tastefile:end -->";
    const block = [
      start,
      "## Visual Design System (Tastefile: " + title + ")",
      "Follow the visual tokens, typography, and anti-patterns in \`./" + posixTarget + "\` when creating or updating UI components. Preserve this repository's existing stack and architecture.",
      end,
    ].join("\\n");
    const current = fs.readFileSync(abs, "utf8");
    const re = new RegExp(start + "[\\\\s\\\\S]*?" + end, "m");
    const next = re.test(current) ? current.replace(re, () => block) : current.trimEnd() + "\\n\\n" + block + "\\n";
    fs.writeFileSync(abs, next, "utf8");
  }

  const stack = explicitStack || detectStack();
  const adopt = explicitAdopt || (detectExisting() ? "existing" : "greenfield");
  const tokenFmt = explicitToken && explicitToken !== "auto" ? explicitToken : defaultTokenForStack(stack);
  const agent = explicitAgent || (exists(".cursor") ? "cursor-mdc" : exists("CLAUDE.md") ? "claude-md" : exists("GEMINI.md") ? "gemini-md" : exists("AGENTS.md") ? "agents-md" : "design-md");

  const fetchRaw = async (fmt, extraQuery = "") => {
    const url = origin + "/api/designs/" + slug + "/raw?format=" + encodeURIComponent(fmt) + "&stack=" + encodeURIComponent(stack) + "&adopt=" + encodeURIComponent(adopt) + "&tokenFormat=" + encodeURIComponent(tokenFmt) + extraQuery + rawSuffix;
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status + " fetching " + fmt);
    return res.text();
  };

  console.log("\\nTastefile Install: " + title + " (" + slug + ")");
  console.log("  Stack: " + stack + " | Mode: " + adopt + " | Tokens: " + tokenFmt);

  const relAgent = AGENT_PATHS[agent] || "DESIGN.md";
  const isPointerTarget = ["AGENTS.md", "CLAUDE.md", "GEMINI.md"].includes(relAgent);
  const isLeanWrapper = ["claude-md", "agents-md", "gemini-md", "cursor-mdc"].includes(agent);

  if (strategy !== "replace" && isPointerTarget && exists(relAgent)) {
    const specRel = resolveSafeSpecPath();
    const absSpec = path.join(cwd, specRel);
    const specContent = await fetchRaw("design-md");
    fs.mkdirSync(path.dirname(absSpec), { recursive: true });
    fs.writeFileSync(absSpec, specContent, "utf8");
    upsertPointer(relAgent, specRel);
    console.log("  [write] " + specRel);
    console.log("  [pointer] Updated Tastefile reference in " + relAgent);
  } else if (strategy !== "replace" && relAgent === "DESIGN.md" && exists("DESIGN.md")) {
    const specRel = resolveSafeSpecPath();
    const absSpec = path.join(cwd, specRel);
    const outContent = await fetchRaw("design-md");
    fs.mkdirSync(path.dirname(absSpec), { recursive: true });
    fs.writeFileSync(absSpec, outContent, "utf8");
    console.log("  [write] " + specRel);
  } else if (strategy === "skip" && exists(agent === "prompt" ? slug + "-prompt.md" : relAgent)) {
    console.log("  [skip] " + (agent === "prompt" ? slug + "-prompt.md" : relAgent));
  } else if (isLeanWrapper) {
    const specRel = resolveSafeSpecPath();
    const posixSpec = specRel.replace(/\\\\/g, "/");
    const absSpec = path.join(cwd, specRel);
    const specContent = await fetchRaw("design-md");
    fs.mkdirSync(path.dirname(absSpec), { recursive: true });
    fs.writeFileSync(absSpec, specContent, "utf8");
    console.log("  [write] " + specRel);
    const outContent = await fetchRaw(agent, "&specPath=" + encodeURIComponent(posixSpec));
    const absOut = path.join(cwd, relAgent);
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    fs.writeFileSync(absOut, outContent, "utf8");
    console.log("  [write] " + relAgent);
  } else {
    const outContent = await fetchRaw(agent);
    const outName = agent === "prompt" ? slug + "-prompt.md" : relAgent;
    const absOut = path.join(cwd, outName);
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    fs.writeFileSync(absOut, outContent, "utf8");
    console.log("  [write] " + outName);
  }

  if (tokenFmt !== "none") {
    const tokContent = await fetchRaw("css-tokens");
    if (tokContent) {
      const tokRel = resolveTokenPath(tokenFmt);
      const absTok = path.join(cwd, tokRel);
      fs.mkdirSync(path.dirname(absTok), { recursive: true });
      fs.writeFileSync(absTok, tokContent, "utf8");
      console.log("  [write] " + tokRel);
      if (tokenFmt === "shadcn-css" || tokenFmt === "tailwind-v4") {
        console.log('  [next]  Add @import "./' + path.basename(tokRel) + '"; after @import "tailwindcss"; in your globals.css');
      }
    }
  }

  console.log("Done! Zero extra dependencies installed.\\n");
})().catch((err) => {
  console.error("Tastefile install failed:", err.message);
  process.exitCode = 1;
});
`;
}

function buildShellInstaller(cfg: InstallerConfig): string {
  const rawSuffix = buildRawQuerySuffix(cfg);
  return `#!/bin/sh
set -eu

ORIGIN=${shQuote(cfg.origin)}
SLUG=${shQuote(cfg.slug)}
TITLE=${shQuote(cfg.title)}
EXPLICIT_AGENT=${shQuote(cfg.explicitAgent)}
EXPLICIT_STACK=${shQuote(cfg.explicitStack)}
EXPLICIT_ADOPT=${shQuote(cfg.explicitAdopt)}
EXPLICIT_TOKEN=${shQuote(cfg.explicitTokenFormat)}
STRATEGY=${shQuote(cfg.strategy)}
RAW_SUFFIX=${shQuote(rawSuffix)}

HAS_TW=0
IS_TW3=0
IS_TW4=0
if [ -f "package.json" ]; then
  if grep -Eq '"tailwindcss"[[:space:]]*:[[:space:]]*"' package.json; then
    HAS_TW=1
    if grep -Eq '"tailwindcss"[[:space:]]*:[[:space:]]*"[~^<>=[:space:]]*3\\.' package.json; then
      IS_TW3=1
    elif ! grep -Eq '"tailwindcss"[[:space:]]*:[[:space:]]*"[~^<>=[:space:]]*[0-2]\\.' package.json; then
      IS_TW4=1
    fi
  fi
fi

STACK="$EXPLICIT_STACK"
if [ -z "$STACK" ]; then
  if [ -f "package.json" ]; then
    if grep -Eq '"react-native"|"expo"' package.json; then STACK="mobile-native"
    elif grep -Eq '"next"' package.json; then
      if [ "$IS_TW3" -eq 1 ]; then STACK="tailwind-v3"; else STACK="nextjs-tailwind"; fi
    elif grep -Eq '"nuxt"|"vue"' package.json; then
      if [ "$IS_TW3" -eq 1 ]; then STACK="tailwind-v3"; else STACK="vue-nuxt"; fi
    elif grep -Eq '"@sveltejs/kit"|"svelte"' package.json; then
      if [ "$IS_TW3" -eq 1 ]; then STACK="tailwind-v3"; else STACK="sveltekit"; fi
    elif grep -Eq '"astro"' package.json; then
      if [ "$IS_TW3" -eq 1 ]; then STACK="tailwind-v3"; else STACK="astro"; fi
    elif grep -Eq '"react"|"vite"' package.json; then
      if [ "$IS_TW3" -eq 1 ]; then STACK="tailwind-v3"; else STACK="react-vite"; fi
    elif [ "$IS_TW3" -eq 1 ]; then STACK="tailwind-v3"
    else STACK="agnostic"
    fi
  elif [ -f "pubspec.yaml" ] || { [ -d "ios" ] && [ -d "android" ]; }; then
    STACK="mobile-native"
  elif [ -f "composer.json" ] || [ -f "manage.py" ] || [ -f "Gemfile" ] || [ -d "templates" ]; then
    STACK="server-templates"
  else
    STACK="agnostic"
  fi
fi

ADOPT="$EXPLICIT_ADOPT"
if [ -z "$ADOPT" ]; then
  if [ -f "package.json" ] || [ -e ".git" ] || [ -d "src" ] || [ -d "app" ] || [ -f "pubspec.yaml" ] || [ -f "pyproject.toml" ] || [ -f "go.mod" ] || [ -f "Cargo.toml" ] || [ -f "composer.json" ] || [ -f "Gemfile" ] || [ -f "AGENTS.md" ] || [ -f "CLAUDE.md" ] || [ -f "GEMINI.md" ]; then
    ADOPT="existing"
  else
    ADOPT="greenfield"
  fi
fi

TOK_FMT="$EXPLICIT_TOKEN"
if [ -z "$TOK_FMT" ] || [ "$TOK_FMT" = "auto" ]; then
  if [ "$STACK" = "mobile-native" ]; then
    TOK_FMT="json"
  elif [ "$STACK" = "tailwind-v3" ] || [ "$IS_TW3" -eq 1 ]; then
    TOK_FMT="tailwind-v3"
  elif [ "$IS_TW4" -eq 1 ]; then
    TOK_FMT="tailwind-v4"
  else
    TOK_FMT="css-vars"
  fi
fi

AGENT="$EXPLICIT_AGENT"
if [ -z "$AGENT" ]; then
  if [ -d ".cursor" ]; then AGENT="cursor-mdc"
  elif [ -f "CLAUDE.md" ]; then AGENT="claude-md"
  elif [ -f "GEMINI.md" ]; then AGENT="gemini-md"
  elif [ -f "AGENTS.md" ]; then AGENT="agents-md"
  else AGENT="design-md"
  fi
fi

case "$AGENT" in
  agents-md) REL_OUT="AGENTS.md" ;;
  claude-md) REL_OUT="CLAUDE.md" ;;
  gemini-md) REL_OUT="GEMINI.md" ;;
  cursor-mdc) REL_OUT=".cursor/rules/tastefile-design.mdc" ;;
  prompt) REL_OUT="$SLUG-prompt.md" ;;
  *) REL_OUT="DESIGN.md" ;;
esac

resolve_safe_spec() {
  if [ "$STRATEGY" = "replace" ] || [ ! -f "DESIGN.md" ]; then
    printf '%s' "DESIGN.md"
  elif head -n 5 "DESIGN.md" 2>/dev/null | grep -q "Generated by Tastefile"; then
    printf '%s' "DESIGN.md"
  else
    printf '%s' ".tastefile/$SLUG-DESIGN.md"
  fi
}

upsert_pointer() {
  target_file="$1"
  target_spec="$2"
  tmp_file="$target_file.tastefile.tmp.$$"
  if grep -q '<!-- tastefile:start -->' "$target_file" && grep -q '<!-- tastefile:end -->' "$target_file"; then
    TF_TITLE="$TITLE" TF_SPEC="$target_spec" awk '
      BEGIN { in_block = 0; replaced = 0 }
      /<!-- tastefile:start -->/ {
        if (!replaced) {
          print "<!-- tastefile:start -->"
          print "## Visual Design System (Tastefile: " ENVIRON["TF_TITLE"] ")"
          print "Follow the visual tokens, typography, and anti-patterns in \`./" ENVIRON["TF_SPEC"] "\` when creating or updating UI components. Preserve this repository\\047s existing stack and architecture."
          print "<!-- tastefile:end -->"
          replaced = 1
        }
        if ($0 !~ /<!-- tastefile:end -->/) {
          in_block = 1
        }
        next
      }
      /<!-- tastefile:end -->/ {
        if (in_block) { in_block = 0; next }
      }
      !in_block { print }
    ' "$target_file" > "$tmp_file" && mv "$tmp_file" "$target_file"
    echo "  [pointer] Updated Tastefile reference in $target_file"
  else
    printf '\\n<!-- tastefile:start -->\\n## Visual Design System (Tastefile: %s)\\nFollow the visual tokens, typography, and anti-patterns in \`./%s\` when creating or updating UI components. Preserve this repository%ss existing stack and architecture.\\n<!-- tastefile:end -->\\n' "$TITLE" "$target_spec" "'" >> "$target_file"
    echo "  [pointer] Added Tastefile reference to $target_file"
  fi
}

echo ""
echo "Tastefile Install: $TITLE ($SLUG)"
echo "  Stack: $STACK | Mode: $ADOPT | Tokens: $TOK_FMT"

QS="stack=$STACK&adopt=$ADOPT&tokenFormat=$TOK_FMT$RAW_SUFFIX"

if [ "$STRATEGY" != "replace" ] && { [ "$REL_OUT" = "AGENTS.md" ] || [ "$REL_OUT" = "CLAUDE.md" ] || [ "$REL_OUT" = "GEMINI.md" ]; } && [ -f "$REL_OUT" ]; then
  SPEC_OUT="$(resolve_safe_spec)"
  mkdir -p "$(dirname "$SPEC_OUT")"
  curl -fsSL "$ORIGIN/api/designs/$SLUG/raw?format=design-md&$QS" -o "$SPEC_OUT"
  echo "  [write] $SPEC_OUT"
  upsert_pointer "$REL_OUT" "$SPEC_OUT"
elif [ "$STRATEGY" != "replace" ] && [ "$REL_OUT" = "DESIGN.md" ] && [ -f "DESIGN.md" ]; then
  SPEC_OUT="$(resolve_safe_spec)"
  mkdir -p "$(dirname "$SPEC_OUT")"
  curl -fsSL "$ORIGIN/api/designs/$SLUG/raw?format=design-md&$QS" -o "$SPEC_OUT"
  echo "  [write] $SPEC_OUT"
elif [ "$STRATEGY" = "skip" ] && [ -f "$REL_OUT" ]; then
  echo "  [skip] $REL_OUT"
elif [ "$AGENT" = "claude-md" ] || [ "$AGENT" = "agents-md" ] || [ "$AGENT" = "gemini-md" ] || [ "$AGENT" = "cursor-mdc" ]; then
  SPEC_OUT="$(resolve_safe_spec)"
  mkdir -p "$(dirname "$SPEC_OUT")"
  curl -fsSL "$ORIGIN/api/designs/$SLUG/raw?format=design-md&$QS" -o "$SPEC_OUT"
  echo "  [write] $SPEC_OUT"
  mkdir -p "$(dirname "$REL_OUT")"
  curl -fsSL "$ORIGIN/api/designs/$SLUG/raw?format=$AGENT&specPath=$SPEC_OUT&$QS" -o "$REL_OUT"
  echo "  [write] $REL_OUT"
else
  mkdir -p "$(dirname "$REL_OUT")"
  curl -fsSL "$ORIGIN/api/designs/$SLUG/raw?format=$AGENT&$QS" -o "$REL_OUT"
  echo "  [write] $REL_OUT"
fi

if [ "$TOK_FMT" != "none" ]; then
  if [ "$TOK_FMT" = "tailwind-v3" ]; then
    TOK_OUT="$SLUG-tailwind.theme.mjs"
  elif [ "$TOK_FMT" = "json" ]; then
    if [ -d "design-tokens" ]; then TOK_OUT="design-tokens/$SLUG-tokens.json"; else TOK_OUT="$SLUG-tokens.json"; fi
  else
    if [ "$TOK_FMT" = "shadcn-css" ]; then
      CSS_FILE="$SLUG-shadcn.css"
    else
      CSS_FILE="$SLUG-tokens.css"
    fi
    if [ -f "Cargo.toml" ] || [ -f "go.mod" ] || [ -f "pyproject.toml" ] || [ -f "pubspec.yaml" ]; then
      if [ -d "styles" ]; then TOK_OUT="styles/$CSS_FILE"
      elif [ -d "static/css" ]; then TOK_OUT="static/css/$CSS_FILE"
      else TOK_OUT="$CSS_FILE"
      fi
    elif [ -d "src/app" ]; then TOK_OUT="src/app/$CSS_FILE"
    elif [ -d "app/assets/stylesheets" ]; then TOK_OUT="app/assets/stylesheets/$CSS_FILE"
    elif [ -d "app" ]; then TOK_OUT="app/$CSS_FILE"
    elif [ -d "src/styles" ]; then TOK_OUT="src/styles/$CSS_FILE"
    elif [ -d "resources/css" ]; then TOK_OUT="resources/css/$CSS_FILE"
    elif [ -d "src" ]; then TOK_OUT="src/$CSS_FILE"
    elif [ -d "styles" ]; then TOK_OUT="styles/$CSS_FILE"
    elif [ -d "static/css" ]; then TOK_OUT="static/css/$CSS_FILE"
    else TOK_OUT="$CSS_FILE"
    fi
  fi
  mkdir -p "$(dirname "$TOK_OUT")"
  curl -fsSL "$ORIGIN/api/designs/$SLUG/raw?format=css-tokens&$QS" -o "$TOK_OUT"
  echo "  [write] $TOK_OUT"
  if [ "$TOK_FMT" = "shadcn-css" ] || [ "$TOK_FMT" = "tailwind-v4" ]; then
    echo "  [next]  Add @import \\"./$(basename "$TOK_OUT")\\"; after @import \\"tailwindcss\\"; in your globals.css"
  fi
fi

echo "Done! Zero extra dependencies installed."
`;
}

function buildPowerShellInstaller(cfg: InstallerConfig): string {
  const rawSuffix = buildRawQuerySuffix(cfg);
  return `# Tastefile PowerShell Installer (${cfg.slug})
$ErrorActionPreference = "Stop"
$Origin = ${psQuote(cfg.origin)}
$Slug = ${psQuote(cfg.slug)}
$Title = ${psQuote(cfg.title)}
$ExplicitAgent = ${psQuote(cfg.explicitAgent)}
$ExplicitStack = ${psQuote(cfg.explicitStack)}
$ExplicitAdopt = ${psQuote(cfg.explicitAdopt)}
$ExplicitToken = ${psQuote(cfg.explicitTokenFormat)}
$Strategy = ${psQuote(cfg.strategy)}
$RawSuffix = ${psQuote(rawSuffix)}

$Utf8NoBom = [System.Text.UTF8Encoding]::new($false)

function Resolve-LocalPath([string]$RelPath) {
  $cwd = (Get-Location).Path
  if ([System.IO.Path]::IsPathRooted($RelPath)) { return $RelPath }
  return [System.IO.Path]::GetFullPath((Join-Path $cwd $RelPath))
}

function Write-Utf8NoBom([string]$RelPath, [string]$Text) {
  $absPath = Resolve-LocalPath $RelPath
  $parent = [System.IO.Path]::GetDirectoryName($absPath)
  if ($parent -and -not (Test-Path -LiteralPath $parent)) {
    New-Item -ItemType Directory -Path $parent -Force | Out-Null
  }
  [System.IO.File]::WriteAllText($absPath, $Text, $Utf8NoBom)
}

function Read-Utf8Text([string]$RelPath) {
  $absPath = Resolve-LocalPath $RelPath
  return [System.IO.File]::ReadAllText($absPath, $Utf8NoBom)
}

function Fetch-RawText([string]$Url) {
  $resp = Invoke-WebRequest -Uri $Url -UseBasicParsing
  if ($resp.RawContentStream -and $resp.RawContentStream.Length -gt 0) {
    $resp.RawContentStream.Position = 0
    $reader = New-Object System.IO.StreamReader($resp.RawContentStream, [System.Text.Encoding]::UTF8)
    try { return $reader.ReadToEnd() } finally { $reader.Close() }
  }
  if ($resp.Content -is [byte[]]) {
    return [System.Text.Encoding]::UTF8.GetString($resp.Content)
  }
  return [string]$resp.Content
}

$Deps = @{}
$HasTw = $false
$IsTw3 = $false
$IsTw4 = $false
if (Test-Path "package.json") {
  try {
    $pkgObj = (Read-Utf8Text "package.json") | ConvertFrom-Json
    if ($pkgObj.dependencies) {
      $pkgObj.dependencies.PSObject.Properties | ForEach-Object { $Deps[$_.Name] = [string]$_.Value }
    }
    if ($pkgObj.devDependencies) {
      $pkgObj.devDependencies.PSObject.Properties | ForEach-Object { $Deps[$_.Name] = [string]$_.Value }
    }
  } catch {}
  if ($Deps.ContainsKey("tailwindcss")) {
    $HasTw = $true
    $twVer = $Deps["tailwindcss"]
    if ($twVer -match '(^|[~^<>=\\s])3\\.') { $IsTw3 = $true }
    elseif ($twVer -notmatch '(^|[~^<>=\\s])[0-2]\\.') { $IsTw4 = $true }
  }
}

$Stack = $ExplicitStack
if (-not $Stack) {
  if (Test-Path "package.json") {
    if ($Deps.ContainsKey("react-native") -or $Deps.ContainsKey("expo")) { $Stack = "mobile-native" }
    elseif ($Deps.ContainsKey("next")) { $Stack = if ($IsTw3) { "tailwind-v3" } else { "nextjs-tailwind" } }
    elseif ($Deps.ContainsKey("nuxt") -or $Deps.ContainsKey("vue")) { $Stack = if ($IsTw3) { "tailwind-v3" } else { "vue-nuxt" } }
    elseif ($Deps.ContainsKey("@sveltejs/kit") -or $Deps.ContainsKey("svelte")) { $Stack = if ($IsTw3) { "tailwind-v3" } else { "sveltekit" } }
    elseif ($Deps.ContainsKey("astro")) { $Stack = if ($IsTw3) { "tailwind-v3" } else { "astro" } }
    elseif ($Deps.ContainsKey("react") -or $Deps.ContainsKey("vite")) { $Stack = if ($IsTw3) { "tailwind-v3" } else { "react-vite" } }
    elseif ($IsTw3) { $Stack = "tailwind-v3" }
    else { $Stack = "agnostic" }
  } elseif ((Test-Path "pubspec.yaml") -or ((Test-Path "ios") -and (Test-Path "android"))) {
    $Stack = "mobile-native"
  } elseif ((Test-Path "composer.json") -or (Test-Path "manage.py") -or (Test-Path "Gemfile") -or (Test-Path "templates")) {
    $Stack = "server-templates"
  } else {
    $Stack = "agnostic"
  }
}

$Adopt = $ExplicitAdopt
if (-not $Adopt) {
  $markers = @("package.json",".git","src","app","pubspec.yaml","pyproject.toml","go.mod","Cargo.toml","composer.json","Gemfile","AGENTS.md","CLAUDE.md","GEMINI.md")
  if ($markers | Where-Object { Test-Path $_ }) { $Adopt = "existing" } else { $Adopt = "greenfield" }
}

$TokFmt = $ExplicitToken
if (-not $TokFmt -or $TokFmt -eq "auto") {
  if ($Stack -eq "mobile-native") { $TokFmt = "json" }
  elseif ($Stack -eq "tailwind-v3" -or $IsTw3) { $TokFmt = "tailwind-v3" }
  elseif ($IsTw4) { $TokFmt = "tailwind-v4" }
  else { $TokFmt = "css-vars" }
}

$Agent = $ExplicitAgent
if (-not $Agent) {
  if (Test-Path ".cursor") { $Agent = "cursor-mdc" }
  elseif (Test-Path "CLAUDE.md") { $Agent = "claude-md" }
  elseif (Test-Path "GEMINI.md") { $Agent = "gemini-md" }
  elseif (Test-Path "AGENTS.md") { $Agent = "agents-md" }
  else { $Agent = "design-md" }
}

$RelOut = switch ($Agent) {
  "agents-md" { "AGENTS.md" }
  "claude-md" { "CLAUDE.md" }
  "gemini-md" { "GEMINI.md" }
  "cursor-mdc" { ".cursor/rules/tastefile-design.mdc" }
  "prompt" { "$Slug-prompt.md" }
  default { "DESIGN.md" }
}

function Resolve-SafeSpecPath {
  if ($Strategy -eq "replace" -or -not (Test-Path "DESIGN.md")) { return "DESIGN.md" }
  try {
    $head = Read-Utf8Text "DESIGN.md"
    if ($head.Length -gt 200) { $head = $head.Substring(0, 200) }
    if ($head.Contains("Generated by Tastefile")) { return "DESIGN.md" }
  } catch {}
  return ".tastefile/$Slug-DESIGN.md"
}

function Upsert-Pointer([string]$TargetFile, [string]$TargetSpec) {
  $posixSpec = $TargetSpec -replace '\\\\', '/'
  $existing = Read-Utf8Text $TargetFile
  $start = '<!-- tastefile:start -->'
  $end = '<!-- tastefile:end -->'
  $nl = [string][char]10
  $bt = [string][char]96
  $block = $start + $nl + "## Visual Design System (Tastefile: " + $Title + ")" + $nl + "Follow the visual tokens, typography, and anti-patterns in " + $bt + "./" + $posixSpec + $bt + " when creating or updating UI components. Preserve this repository's existing stack and architecture." + $nl + $end
  $pattern = [regex]::Escape($start) + '[\\s\\S]*?' + [regex]::Escape($end)
  if ([regex]::IsMatch($existing, $pattern)) {
    $updated = [regex]::Replace($existing, $pattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $block })
  } else {
    $updated = $existing.TrimEnd() + $nl + $nl + $block + $nl
  }
  Write-Utf8NoBom $TargetFile $updated
}

Write-Host ""
Write-Host "Tastefile Install: $Title ($Slug)"
Write-Host "  Stack: $Stack | Mode: $Adopt | Tokens: $TokFmt"

$Qs = "stack=$Stack&adopt=$Adopt&tokenFormat=$TokFmt$RawSuffix"

if ($Strategy -ne "replace" -and @("AGENTS.md","CLAUDE.md","GEMINI.md") -contains $RelOut -and (Test-Path $RelOut)) {
  $specRel = Resolve-SafeSpecPath
  $spec = Fetch-RawText "$Origin/api/designs/$Slug/raw?format=design-md&$Qs"
  Write-Utf8NoBom $specRel $spec
  Write-Host "  [write] $specRel"
  Upsert-Pointer $RelOut $specRel
  Write-Host "  [pointer] Updated Tastefile reference in $RelOut"
} elseif ($Strategy -ne "replace" -and $RelOut -eq "DESIGN.md" -and (Test-Path "DESIGN.md")) {
  $specRel = Resolve-SafeSpecPath
  $content = Fetch-RawText "$Origin/api/designs/$Slug/raw?format=design-md&$Qs"
  Write-Utf8NoBom $specRel $content
  Write-Host "  [write] $specRel"
} elseif ($Strategy -eq "skip" -and (Test-Path $RelOut)) {
  Write-Host "  [skip] $RelOut"
} elseif (@("claude-md","agents-md","gemini-md","cursor-mdc") -contains $Agent) {
  $specRel = Resolve-SafeSpecPath
  $posixSpec = $specRel -replace '\\\\', '/'
  $spec = Fetch-RawText "$Origin/api/designs/$Slug/raw?format=design-md&$Qs"
  Write-Utf8NoBom $specRel $spec
  Write-Host "  [write] $specRel"
  $content = Fetch-RawText "$Origin/api/designs/$Slug/raw?format=$Agent&specPath=$posixSpec&$Qs"
  Write-Utf8NoBom $RelOut $content
  Write-Host "  [write] $RelOut"
} else {
  $content = Fetch-RawText "$Origin/api/designs/$Slug/raw?format=$Agent&$Qs"
  Write-Utf8NoBom $RelOut $content
  Write-Host "  [write] $RelOut"
}

if ($TokFmt -ne "none") {
  if ($TokFmt -eq "tailwind-v3") { $TokOut = "$Slug-tailwind.theme.mjs" }
  elseif ($TokFmt -eq "json") { $TokOut = if (Test-Path "design-tokens" -PathType Container) { "design-tokens/$Slug-tokens.json" } else { "$Slug-tokens.json" } }
  else {
    $cssFile = if ($TokFmt -eq "shadcn-css") { "$Slug-shadcn.css" } else { "$Slug-tokens.css" }
    $isNonWeb = (Test-Path "Cargo.toml") -or (Test-Path "go.mod") -or (Test-Path "pyproject.toml") -or (Test-Path "pubspec.yaml")
    $dirs = if ($isNonWeb) { @("styles","static/css") } else { @("src/app","app/assets/stylesheets","app","src/styles","resources/css","src","styles","static/css") }
    $foundDir = $dirs | Where-Object { Test-Path $_ -PathType Container } | Select-Object -First 1
    $TokOut = if ($foundDir) { "$foundDir/$cssFile" } else { "$cssFile" }
  }
  $tokContent = Fetch-RawText "$Origin/api/designs/$Slug/raw?format=css-tokens&$Qs"
  Write-Utf8NoBom $TokOut $tokContent
  Write-Host "  [write] $TokOut"
  if ($TokFmt -eq "shadcn-css" -or $TokFmt -eq "tailwind-v4") {
    $tokBase = [System.IO.Path]::GetFileName($TokOut)
    Write-Host "  [next]  Add @import \`"./$tokBase\`"; after @import \`"tailwindcss\`"; in your globals.css"
  }
}

Write-Host "Done! Zero extra dependencies installed."
`;
}

function resolveRunner(req: NextRequest): RunnerKind {
  const runnerParam = req.nextUrl.searchParams.get("runner");
  if (runnerParam === "ps" || runnerParam === "node" || runnerParam === "sh") {
    return runnerParam;
  }
  if (req.nextUrl.searchParams.has("ps")) return "ps";
  if (req.nextUrl.searchParams.has("node")) return "node";
  return "sh";
}

function buildConfig(
  req: NextRequest,
  slug: string,
  title: string,
  parsed: ParsedCompileQuery
): InstallerConfig {
  const params = req.nextUrl.searchParams;

  const rawAgent = (params.get("format") ?? params.get("a") ?? "").trim();
  let explicitAgent = "";
  if (rawAgent === "css-tokens") {
    explicitAgent = "design-md";
  } else if (rawAgent && VALID_FORMATS.has(rawAgent as AgentFormat)) {
    explicitAgent = rawAgent;
  }

  const rawStack = (params.get("stack") ?? params.get("s") ?? "").trim();
  const explicitStack =
    rawStack && VALID_STACKS.has(rawStack as TargetStack) ? rawStack : "";

  const rawAdopt = (
    params.get("adopt") ??
    params.get("adoptionMode") ??
    ""
  ).trim();
  const explicitAdopt = VALID_ADOPT_MODES.has(rawAdopt) ? rawAdopt : "";

  const rawToken = (
    params.get("tokenFormat") ??
    params.get("token") ??
    params.get("t") ??
    ""
  ).trim();
  const explicitTokenFormat =
    rawToken === "auto" ||
    (rawToken && VALID_TOKEN_FORMATS.has(rawToken as TokenFormat))
      ? rawToken
      : "";

  const rawStrategy = (params.get("strategy") ?? "reference").trim();
  const strategy = VALID_STRATEGIES.has(rawStrategy)
    ? rawStrategy
    : "reference";

  const rawFont = (parsed.remix.fontPairingId ?? "original").trim();
  const font = VALID_FONT_IDS.has(rawFont) ? rawFont : "original";

  const rawRadius = (parsed.remix.radiusPreset ?? "original").trim();
  const radius = VALID_RADIUS_PRESETS.has(rawRadius) ? rawRadius : "original";

  const rawMode = (params.get("mode") ?? params.get("m") ?? "default").trim();
  const mode = VALID_MODES.has(rawMode) ? rawMode : "default";

  const brand = sanitizeBrand(parsed.remix.brandName ?? "");
  const accent = sanitizeAccent(parsed.remix.accentHex ?? "");

  return {
    origin: resolveOrigin(req),
    slug,
    title: sanitizeTitle(title),
    explicitAgent,
    explicitStack,
    explicitAdopt,
    explicitTokenFormat,
    strategy,
    brand,
    accent,
    font,
    radius,
    mode,
  };
}

function buildNotFoundResponse(slug: string, runner: RunnerKind): NextResponse {
  const safeSlug = sanitizeSlug(slug);
  const message =
    safeSlug && safeSlug === slug
      ? `Design '${safeSlug}' not found`
      : "Design not found";

  const body =
    runner === "node"
      ? `console.error(${JSON.stringify(message)}); process.exit(1);\n`
      : runner === "ps"
        ? `Write-Error ${psQuote(message)}; exit 1\n`
        : `printf '%s\\n' ${shQuote(message)} >&2; exit 1\n`;

  return new NextResponse(body, {
    status: 404,
    headers: {
      "Content-Type":
        runner === "node"
          ? "application/javascript; charset=utf-8"
          : "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const runner = resolveRunner(req);
  const design = getDesignBySlug(slug);
  if (!design) {
    return buildNotFoundResponse(slug, runner);
  }

  const parsed = parseCompileSearchParams(
    req.nextUrl.searchParams,
    design.meta.themeMode
  );
  const cfg = buildConfig(req, design.meta.slug, design.meta.title, parsed);

  const script =
    runner === "node"
      ? buildNodeInstaller(cfg)
      : runner === "ps"
        ? buildPowerShellInstaller(cfg)
        : buildShellInstaller(cfg);

  return new NextResponse(script, {
    status: 200,
    headers: {
      "Content-Type":
        runner === "node"
          ? "application/javascript; charset=utf-8"
          : "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
