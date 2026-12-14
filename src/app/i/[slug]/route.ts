import { NextRequest, NextResponse } from "next/server";
import { getDesignBySlug } from "@/lib/registry";
import {
  AGENT_OUTPUT_PATHS,
  parseCompileSearchParams,
  type ParsedCompileQuery,
} from "@/lib/compiler/query";
import type { AgentFormat } from "@/lib/compiler";

type RunnerKind = "sh" | "ps" | "node";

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

function resolveOrigin(req: NextRequest): string {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedHost) {
    return `${forwardedProto || "https"}://${forwardedHost}`;
  }
  return req.nextUrl.origin;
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

  function detectStack() {
    const pkg = readJson("package.json");
    if (pkg) {
      const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
      const twVer = String(deps.tailwindcss || "");
      const isTw3 = /(^|[~^\\s])3\\./.test(twVer);
      if (deps["react-native"] || deps.expo) return "mobile-native";
      if (deps.next) return isTw3 ? "tailwind-v3" : "nextjs-tailwind";
      if (deps.nuxt || deps.vue) return isTw3 ? "tailwind-v3" : "vue-nuxt";
      if (deps["@sveltejs/kit"] || deps.svelte) return isTw3 ? "tailwind-v3" : "sveltekit";
      if (deps.astro) return "astro";
      if (deps.react || deps.vite) return isTw3 ? "tailwind-v3" : "react-vite";
      if (isTw3) return "tailwind-v3";
      return "agnostic";
    }
    if (exists("pubspec.yaml") || (exists("ios") && exists("android"))) return "mobile-native";
    if (exists("composer.json") || exists("manage.py") || exists("Gemfile") || exists("templates")) return "server-templates";
    return "agnostic";
  }

  function detectExisting() {
    return ["package.json", ".git", "src", "app", "pubspec.yaml", "pyproject.toml", "composer.json", "Gemfile", "go.mod", "Cargo.toml", "AGENTS.md", "CLAUDE.md", "GEMINI.md"].some(exists);
  }

  function defaultTokenForStack(s) {
    if (s === "nextjs-tailwind" || s === "react-vite" || s === "astro") return "tailwind-v4";
    if (s === "tailwind-v3") return "tailwind-v3";
    if (s === "mobile-native") return "json";
    return "css-vars";
  }

  function resolveTokenPath(tFmt) {
    if (tFmt === "tailwind-v3") return slug + "-tailwind.theme.js";
    if (tFmt === "json") return exists("design-tokens") ? path.join("design-tokens", slug + "-tokens.json") : slug + "-tokens.json";
    const isNonWebSrc = exists("Cargo.toml") || exists("go.mod") || exists("pyproject.toml") || exists("pubspec.yaml");
    const cssDirs = isNonWebSrc ? ["styles", "static/css"] : ["src/app", "src/styles", "resources/css", "src", "styles"];
    for (const dir of cssDirs) {
      const abs = path.join(cwd, dir);
      if (fs.existsSync(abs) && fs.statSync(abs).isDirectory()) return path.join(dir, slug + "-tokens.css");
    }
    return slug + "-tokens.css";
  }

  function upsertPointer(filePath, targetSpec) {
    const abs = path.join(cwd, filePath);
    const start = "<!-- tastefile:start -->";
    const end = "<!-- tastefile:end -->";
    const block = [
      start,
      "## Visual Design System (Tastefile: " + title + ")",
      "Follow the visual tokens, typography, and anti-patterns in \`./" + targetSpec + "\` when creating or updating UI components. Preserve this repository's existing stack and architecture.",
      end,
    ].join("\\n");
    const current = fs.readFileSync(abs, "utf8");
    const re = new RegExp(start + "[\\\\s\\\\S]*?" + end, "m");
    const next = re.test(current) ? current.replace(re, block) : current.trimEnd() + "\\n\\n" + block + "\\n";
    fs.writeFileSync(abs, next, "utf8");
  }

  const stack = explicitStack || detectStack();
  const adopt = explicitAdopt || (detectExisting() ? "existing" : "greenfield");
  const tokenFmt = explicitToken && explicitToken !== "auto" ? explicitToken : defaultTokenForStack(stack);
  const agent = explicitAgent || (exists(".cursor") ? "cursor-mdc" : exists("CLAUDE.md") ? "claude-md" : exists("GEMINI.md") ? "gemini-md" : exists("AGENTS.md") ? "agents-md" : "design-md");

  const fetchRaw = async (fmt) => {
    const url = origin + "/api/designs/" + slug + "/raw?format=" + encodeURIComponent(fmt) + "&stack=" + encodeURIComponent(stack) + "&adopt=" + encodeURIComponent(adopt) + "&tokenFormat=" + encodeURIComponent(tokenFmt) + rawSuffix;
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status + " fetching " + fmt);
    return res.text();
  };

  console.log("\\nTastefile Install: " + title + " (" + slug + ")");
  console.log("  Stack: " + stack + " | Mode: " + adopt + " | Tokens: " + tokenFmt);

  const relAgent = AGENT_PATHS[agent] || "DESIGN.md";
  const isPointerTarget = ["AGENTS.md", "CLAUDE.md", "GEMINI.md"].includes(relAgent);

  if (strategy !== "replace" && isPointerTarget && exists(relAgent)) {
    const specContent = await fetchRaw("design-md");
    fs.writeFileSync(path.join(cwd, "DESIGN.md"), specContent, "utf8");
    upsertPointer(relAgent, "DESIGN.md");
    console.log("  [write] DESIGN.md");
    console.log("  [pointer] Updated Tastefile reference in " + relAgent);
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

ORIGIN=${JSON.stringify(cfg.origin)}
SLUG=${JSON.stringify(cfg.slug)}
TITLE=${JSON.stringify(cfg.title)}
EXPLICIT_AGENT=${JSON.stringify(cfg.explicitAgent)}
EXPLICIT_STACK=${JSON.stringify(cfg.explicitStack)}
EXPLICIT_ADOPT=${JSON.stringify(cfg.explicitAdopt)}
EXPLICIT_TOKEN=${JSON.stringify(cfg.explicitTokenFormat)}
STRATEGY=${JSON.stringify(cfg.strategy)}
RAW_SUFFIX=${JSON.stringify(rawSuffix)}

STACK="$EXPLICIT_STACK"
if [ -z "$STACK" ]; then
  if [ -f "package.json" ]; then
    IS_TW3=0
    if grep -Eq '"tailwindcss"[[:space:]]*:[[:space:]]*"[~^]?3\.' package.json; then IS_TW3=1; fi
    if grep -q '"react-native"\|"expo"' package.json; then STACK="mobile-native"
    elif grep -q '"next"' package.json; then
      if [ "$IS_TW3" -eq 1 ]; then STACK="tailwind-v3"; else STACK="nextjs-tailwind"; fi
    elif grep -q '"nuxt"\|"vue"' package.json; then
      if [ "$IS_TW3" -eq 1 ]; then STACK="tailwind-v3"; else STACK="vue-nuxt"; fi
    elif grep -q '"@sveltejs/kit"\|"svelte"' package.json; then
      if [ "$IS_TW3" -eq 1 ]; then STACK="tailwind-v3"; else STACK="sveltekit"; fi
    elif grep -q '"astro"' package.json; then STACK="astro"
    elif grep -q '"react"\|"vite"' package.json; then
      if [ "$IS_TW3" -eq 1 ]; then STACK="tailwind-v3"; else STACK="react-vite"; fi
    elif [ "$IS_TW3" -eq 1 ]; then STACK="tailwind-v3"
    else STACK="agnostic"
    fi
  elif [ -f "pubspec.yaml" ]; then
    STACK="mobile-native"
  elif [ -f "composer.json" ] || [ -f "manage.py" ] || [ -f "Gemfile" ]; then
    STACK="server-templates"
  else
    STACK="agnostic"
  fi
fi

ADOPT="$EXPLICIT_ADOPT"
if [ -z "$ADOPT" ]; then
  if [ -f "package.json" ] || [ -d ".git" ] || [ -d "src" ] || [ -d "app" ] || [ -f "pubspec.yaml" ] || [ -f "pyproject.toml" ] || [ -f "go.mod" ] || [ -f "Cargo.toml" ] || [ -f "AGENTS.md" ] || [ -f "CLAUDE.md" ]; then
    ADOPT="existing"
  else
    ADOPT="greenfield"
  fi
fi

TOK_FMT="$EXPLICIT_TOKEN"
if [ -z "$TOK_FMT" ] || [ "$TOK_FMT" = "auto" ]; then
  case "$STACK" in
    nextjs-tailwind|react-vite|astro) TOK_FMT="tailwind-v4" ;;
    tailwind-v3) TOK_FMT="tailwind-v3" ;;
    mobile-native) TOK_FMT="json" ;;
    *) TOK_FMT="css-vars" ;;
  esac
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

echo ""
echo "Tastefile Install: $TITLE ($SLUG)"
echo "  Stack: $STACK | Mode: $ADOPT | Tokens: $TOK_FMT"

QS="stack=$STACK&adopt=$ADOPT&tokenFormat=$TOK_FMT$RAW_SUFFIX"

if [ "$STRATEGY" != "replace" ] && { [ "$REL_OUT" = "AGENTS.md" ] || [ "$REL_OUT" = "CLAUDE.md" ] || [ "$REL_OUT" = "GEMINI.md" ]; } && [ -f "$REL_OUT" ]; then
  curl -fsSL "$ORIGIN/api/designs/$SLUG/raw?format=design-md&$QS" -o "DESIGN.md"
  echo "  [write] DESIGN.md"
  if ! grep -q "<!-- tastefile:start -->" "$REL_OUT"; then
    printf '\\n<!-- tastefile:start -->\\n## Visual Design System (Tastefile: %s)\\nFollow the visual tokens, typography, and anti-patterns in \`./DESIGN.md\` when creating or updating UI components. Preserve this repository'\''s existing stack and architecture.\\n<!-- tastefile:end -->\\n' "$TITLE" >> "$REL_OUT"
    echo "  [pointer] Added Tastefile reference to $REL_OUT"
  else
    echo "  [pointer] Tastefile reference already present in $REL_OUT"
  fi
else
  mkdir -p "$(dirname "$REL_OUT")"
  curl -fsSL "$ORIGIN/api/designs/$SLUG/raw?format=$AGENT&$QS" -o "$REL_OUT"
  echo "  [write] $REL_OUT"
fi

if [ "$TOK_FMT" != "none" ]; then
  if [ "$TOK_FMT" = "tailwind-v3" ]; then
    TOK_OUT="$SLUG-tailwind.theme.js"
  elif [ "$TOK_FMT" = "json" ]; then
    if [ -d "design-tokens" ]; then TOK_OUT="design-tokens/$SLUG-tokens.json"; else TOK_OUT="$SLUG-tokens.json"; fi
  else
    if [ -f "Cargo.toml" ] || [ -f "go.mod" ] || [ -f "pyproject.toml" ] || [ -f "pubspec.yaml" ]; then
      if [ -d "styles" ]; then TOK_OUT="styles/$SLUG-tokens.css"; else TOK_OUT="$SLUG-tokens.css"; fi
    elif [ -d "src/app" ]; then TOK_OUT="src/app/$SLUG-tokens.css"
    elif [ -d "src/styles" ]; then TOK_OUT="src/styles/$SLUG-tokens.css"
    elif [ -d "resources/css" ]; then TOK_OUT="resources/css/$SLUG-tokens.css"
    elif [ -d "src" ]; then TOK_OUT="src/$SLUG-tokens.css"
    elif [ -d "styles" ]; then TOK_OUT="styles/$SLUG-tokens.css"
    else TOK_OUT="$SLUG-tokens.css"
    fi
  fi
  mkdir -p "$(dirname "$TOK_OUT")"
  curl -fsSL "$ORIGIN/api/designs/$SLUG/raw?format=css-tokens&$QS" -o "$TOK_OUT"
  echo "  [write] $TOK_OUT"
fi

echo "Done! Zero extra dependencies installed."
`;
}

function buildPowerShellInstaller(cfg: InstallerConfig): string {
  const rawSuffix = buildRawQuerySuffix(cfg);
  return `# Tastefile PowerShell Installer (${cfg.slug})
$ErrorActionPreference = "Stop"
$Origin = ${JSON.stringify(cfg.origin)}
$Slug = ${JSON.stringify(cfg.slug)}
$Title = ${JSON.stringify(cfg.title)}
$ExplicitAgent = ${JSON.stringify(cfg.explicitAgent)}
$ExplicitStack = ${JSON.stringify(cfg.explicitStack)}
$ExplicitAdopt = ${JSON.stringify(cfg.explicitAdopt)}
$ExplicitToken = ${JSON.stringify(cfg.explicitTokenFormat)}
$Strategy = ${JSON.stringify(cfg.strategy)}
$RawSuffix = ${JSON.stringify(rawSuffix)}

$Stack = $ExplicitStack
if (-not $Stack) {
  if (Test-Path "package.json") {
    $pkg = Get-Content "package.json" -Raw
    $isTw3 = $pkg -match '"tailwindcss"\\s*:\\s*"[~^]?3\\.'
    if ($pkg -match '"react-native"|"expo"') { $Stack = "mobile-native" }
    elseif ($pkg -match '"next"') { $Stack = if ($isTw3) { "tailwind-v3" } else { "nextjs-tailwind" } }
    elseif ($pkg -match '"nuxt"|"vue"') { $Stack = if ($isTw3) { "tailwind-v3" } else { "vue-nuxt" } }
    elseif ($pkg -match '"@sveltejs/kit"|"svelte"') { $Stack = if ($isTw3) { "tailwind-v3" } else { "sveltekit" } }
    elseif ($pkg -match '"astro"') { $Stack = "astro" }
    elseif ($pkg -match '"react"|"vite"') { $Stack = if ($isTw3) { "tailwind-v3" } else { "react-vite" } }
    elseif ($isTw3) { $Stack = "tailwind-v3" }
    else { $Stack = "agnostic" }
  } elseif (Test-Path "pubspec.yaml") { $Stack = "mobile-native" }
  elseif ((Test-Path "composer.json") -or (Test-Path "manage.py") -or (Test-Path "Gemfile")) { $Stack = "server-templates" }
  else { $Stack = "agnostic" }
}

$Adopt = $ExplicitAdopt
if (-not $Adopt) {
  $markers = @("package.json",".git","src","app","pubspec.yaml","pyproject.toml","go.mod","Cargo.toml","AGENTS.md","CLAUDE.md")
  if ($markers | Where-Object { Test-Path $_ }) { $Adopt = "existing" } else { $Adopt = "greenfield" }
}

$TokFmt = $ExplicitToken
if (-not $TokFmt -or $TokFmt -eq "auto") {
  switch -Wildcard ($Stack) {
    "nextjs-tailwind" { $TokFmt = "tailwind-v4" }
    "react-vite" { $TokFmt = "tailwind-v4" }
    "astro" { $TokFmt = "tailwind-v4" }
    "tailwind-v3" { $TokFmt = "tailwind-v3" }
    "mobile-native" { $TokFmt = "json" }
    default { $TokFmt = "css-vars" }
  }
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

Write-Host ""
Write-Host "Tastefile Install: $Title ($Slug)"
Write-Host "  Stack: $Stack | Mode: $Adopt | Tokens: $TokFmt"

$Qs = "stack=$Stack&adopt=$Adopt&tokenFormat=$TokFmt$RawSuffix"

if ($Strategy -ne "replace" -and @("AGENTS.md","CLAUDE.md","GEMINI.md") -contains $RelOut -and (Test-Path $RelOut)) {
  $spec = Invoke-RestMethod "$Origin/api/designs/$Slug/raw?format=design-md&$Qs"
  Set-Content -Path "DESIGN.md" -Value $spec -Encoding UTF8
  Write-Host "  [write] DESIGN.md"
  $existing = Get-Content $RelOut -Raw
  $start = "<!-- tastefile:start -->"
  $end = "<!-- tastefile:end -->"
  $block = "$start\`n## Visual Design System (Tastefile: $Title)\`nFollow the visual tokens, typography, and anti-patterns in \`\`./DESIGN.md\`\` when creating or updating UI components. Preserve this repository's existing stack and architecture.\`n$end"
  if ($existing -match "$start[\\s\\S]*?$end") {
    $updated = [regex]::Replace($existing, "$start[\\s\\S]*?$end", $block)
    Set-Content -Path $RelOut -Value $updated -Encoding UTF8
  } else {
    Add-Content -Path $RelOut -Value "\`n$block" -Encoding UTF8
  }
  Write-Host "  [pointer] Updated Tastefile reference in $RelOut"
} else {
  $dir = Split-Path $RelOut -Parent
  if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  $content = Invoke-RestMethod "$Origin/api/designs/$Slug/raw?format=$Agent&$Qs"
  Set-Content -Path $RelOut -Value $content -Encoding UTF8
  Write-Host "  [write] $RelOut"
}

if ($TokFmt -ne "none") {
  if ($TokFmt -eq "tailwind-v3") { $TokOut = "$Slug-tailwind.theme.js" }
  elseif ($TokFmt -eq "json") { $TokOut = if (Test-Path "design-tokens") { "design-tokens/$Slug-tokens.json" } else { "$Slug-tokens.json" } }
  else {
    $isNonWeb = (Test-Path "Cargo.toml") -or (Test-Path "go.mod") -or (Test-Path "pyproject.toml") -or (Test-Path "pubspec.yaml")
    $dirs = if ($isNonWeb) { @("styles","static/css") } else { @("src/app","src/styles","resources/css","src","styles") }
    $foundDir = $dirs | Where-Object { Test-Path $_ -PathType Container } | Select-Object -First 1
    $TokOut = if ($foundDir) { "$foundDir/$Slug-tokens.css" } else { "$Slug-tokens.css" }
  }
  $tDir = Split-Path $TokOut -Parent
  if ($tDir -and -not (Test-Path $tDir)) { New-Item -ItemType Directory -Path $tDir -Force | Out-Null }
  $tokContent = Invoke-RestMethod "$Origin/api/designs/$Slug/raw?format=css-tokens&$Qs"
  Set-Content -Path $TokOut -Value $tokContent -Encoding UTF8
  Write-Host "  [write] $TokOut"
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
  const rawAgent = params.get("format") ?? params.get("a") ?? "";
  const explicitAgent = rawAgent === "css-tokens" ? "design-md" : rawAgent;
  const explicitStack = params.get("stack") ?? params.get("s") ?? "";
  const explicitAdopt = params.get("adopt") ?? params.get("adoptionMode") ?? "";
  const explicitTokenFormat =
    params.get("tokenFormat") ?? params.get("t") ?? "";
  const strategy = params.get("strategy") ?? "reference";

  return {
    origin: resolveOrigin(req),
    slug,
    title,
    explicitAgent,
    explicitStack,
    explicitAdopt,
    explicitTokenFormat,
    strategy,
    brand: parsed.remix.brandName,
    accent: parsed.remix.accentHex,
    font: parsed.remix.fontPairingId,
    radius: parsed.remix.radiusPreset,
    mode: params.get("mode") ?? params.get("m") ?? "default",
  };
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const design = getDesignBySlug(slug);
  if (!design) {
    return new NextResponse(`echo "Design '${slug}' not found" >&2; exit 1`, {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const parsed = parseCompileSearchParams(
    req.nextUrl.searchParams,
    design.meta.themeMode
  );
  const cfg = buildConfig(req, slug, design.meta.title, parsed);
  const runner = resolveRunner(req);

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
