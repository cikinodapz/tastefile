# Tastefile

Open directory of 12 interactive design systems and ready-to-use `DESIGN.md` specifications for AI coding agents. Preview each system live in English or Indonesian, remix colors and typography in the browser, then export clean agent rules, dual-theme token files, or a Starter Pack `.zip` without creating an account.

**[Live site](https://tastefile.cikinodapz.dev)** · **[Templates gallery](https://tastefile.cikinodapz.dev/templates)** · **[Indonesian (`/id`)](https://tastefile.cikinodapz.dev/id)** · **[Usage & license](https://tastefile.cikinodapz.dev/license)**

[![CI](https://github.com/cikinodapz/tastefile/actions/workflows/ci.yml/badge.svg)](https://github.com/cikinodapz/tastefile/actions/workflows/ci.yml)
[![Deploy](https://github.com/cikinodapz/tastefile/actions/workflows/deploy.yml/badge.svg)](https://github.com/cikinodapz/tastefile/actions/workflows/deploy.yml)
[![Live](https://img.shields.io/badge/live-tastefile.cikinodapz.dev-141416)](https://tastefile.cikinodapz.dev)

<p align="center">
  <a href="https://tastefile.cikinodapz.dev/templates/codex-docs"><img src="public/previews/codex-docs.jpg" alt="Codex Docs preview" width="31%" /></a>
  <a href="https://tastefile.cikinodapz.dev/templates/loom-copilot"><img src="public/previews/loom-copilot.jpg" alt="Loom Copilot preview" width="31%" /></a>
  <a href="https://tastefile.cikinodapz.dev/templates/monograph-press"><img src="public/previews/monograph-press.jpg" alt="Monograph Press preview" width="31%" /></a>
</p>

## Why it exists

Most design prompts break down when you drop them into a real repository: placeholders stay uncompiled, demo copy leaks into production rules, colors fail contrast in dark mode, and installers overwrite an existing `DESIGN.md`. Tastefile compiles every template into verified specs and production tokens before you copy or install a single file.

## Quick start

Install any system straight into a repository using the zero-dependency endpoint at `tastefile.cikinodapz.dev/i/<slug>`:

```sh
# macOS / Linux (sh)
curl -fsSL "https://tastefile.cikinodapz.dev/i/veil-auth?token=shadcn-css" | sh
```

```powershell
# Windows PowerShell (writes UTF-8 without BOM)
irm "https://tastefile.cikinodapz.dev/i/veil-auth?token=shadcn-css&runner=ps" | iex
```

```sh
# Node.js
node -e "$(curl -fsSL 'https://tastefile.cikinodapz.dev/i/veil-auth?token=shadcn-css&runner=node')"
```

If you prefer not to run a piped installer, download the Starter Pack archive directly:

```
https://tastefile.cikinodapz.dev/api/designs/veil-auth/bundle?format=claude-md&tokenFormat=shadcn-css
```

When a repository already has a `DESIGN.md`, the installer saves the new spec under `.tastefile/<slug>-DESIGN.md`, appends a safe idempotent pointer block to your agent file, checks `package.json` for `tailwindcss` before emitting `@theme inline`, and prints the exact `@import` line for your `globals.css`.

## What you can export

Each template compiles to six agent formats (`DESIGN.md`, Master Prompt, `CLAUDE.md`, `.cursor/rules/tastefile-design.mdc`, `AGENTS.md`, `GEMINI.md`) tuned for 10 target stacks (including Next.js, React + Vite, Astro, Vue/Nuxt, SvelteKit, and native HTML). Token outputs include:

- `shadcn-css` drop-in `:root`, `.light`, `.dark`, and `@theme inline` bridge for shadcn/ui
- Tailwind v4 `@theme inline` with dual light/dark custom properties
- Dual-theme CSS custom properties (`:root` + `.dark`)
- Tailwind v3 ESM theme config (`.mjs`)
- W3C DTCG JSON (`$value` / `$type`)

Inside the Workbench you can switch between Page View and UI Kit View (buttons, form validation, cards, badges, tables), test Desktop/Tablet/Mobile widths, remix brand name/accent/font/radius/polarity with live WCAG AA checks, and build a focused screen prompt with Apply to My Screen.

## Catalog (12 systems)

| System | Category | Mode | Direction | Workbench |
| --- | --- | --- | --- | --- |
| Atelier Mono | Landing Page | Light | Swiss Editorial | [Open](https://tastefile.cikinodapz.dev/templates/atelier-mono) |
| Codex Docs | Design System | Light | Crisp Reference Manual | [Open](https://tastefile.cikinodapz.dev/templates/codex-docs) |
| Forge CLI | Landing Page | Dark | Industrial Precision | [Open](https://tastefile.cikinodapz.dev/templates/forge-cli) |
| Fulcrum | SaaS Dashboard | Light | Crisp Cobalt Telemetry | [Open](https://tastefile.cikinodapz.dev/templates/fulcrum-growth) |
| Kanso Object | Storefront | Light | Warm Tactile | [Open](https://tastefile.cikinodapz.dev/templates/kanso-commerce) |
| Loom Copilot | SaaS Dashboard | Dark | Focused Dark Workspace | [Open](https://tastefile.cikinodapz.dev/templates/loom-copilot) |
| Meridian | Landing Page | Dark | Architectural Slate | [Open](https://tastefile.cikinodapz.dev/templates/meridian-wealth) |
| Monograph Press | Landing Page | Light | Quiet Literary Editorial | [Open](https://tastefile.cikinodapz.dev/templates/monograph-press) |
| Pocket Habit | SaaS Dashboard | Light | Tactile Mobile Utility | [Open](https://tastefile.cikinodapz.dev/templates/pocket-habit) |
| Prism Drift | Hero & Shader | Dark | Kinetic Lightfield | [Open](https://tastefile.cikinodapz.dev/templates/prism-drift) |
| Pulse Ops | SaaS Dashboard | Dark | Precision Telemetry | [Open](https://tastefile.cikinodapz.dev/templates/pulse-ops) |
| Veil Auth | SaaS Dashboard | Light | Calm Trust Utility | [Open](https://tastefile.cikinodapz.dev/templates/veil-auth) |

## API endpoints

| Endpoint | Description |
| --- | --- |
| `GET /api/designs` | Full catalog metadata and design tokens |
| `GET /api/designs/:slug/preview` | Standalone interactive HTML preview |
| `GET /api/designs/:slug/raw?format=<fmt>&stack=<stack>` | Compiled spec, prompt, or token file as raw text |
| `GET /api/designs/:slug/export` | Structured JSON export for programmatic tooling |
| `GET /api/designs/:slug/bundle` | Starter Pack `.zip` containing spec, agent rule, tokens, and install notes |
| `GET /i/:slug` | Hardened `sh`, `ps` (`runner=ps`), or `node` (`runner=node`) installer script |

All export endpoints accept remix query parameters such as `brand`, `accent`, `font`, `radius`, `mode`, `adopt`, `token`, and `format`.

## Local development

Requires Node.js 22+ and pnpm 11+.

```sh
git clone https://github.com/cikinodapz/tastefile.git
cd tastefile
pnpm install
pnpm run dev
```

Available scripts:

```sh
pnpm run registry:generate   # Bundle designs/* into src/lib/registry/generated.ts
pnpm run typecheck           # Run TypeScript checks
pnpm run validate:designs    # Validate Zod schemas, WCAG matrix, landmarks, and remix hooks
pnpm run test:cli            # Run CLI, shadcn-css, ZIP, prompt, and installer tests
pnpm run build               # Build production Next.js output
pnpm run cf:build            # Build OpenNext bundle for Cloudflare Workers
```

To regenerate the static `960x1200` catalog preview screenshots under `public/previews/`:

```sh
node scripts/capture-previews.mjs
```

Optional flags: `--slug=<name>`, `--out=<dir>`, `--width=960`, `--height=1200`, `--format=jpg|png`, `--quality=86`, `--executable=<chromium>`, `--playwright=<path>`.

## Deployment & CI/CD

Tastefile runs on **Cloudflare Workers** via `@opennextjs/cloudflare` and Wrangler (`open-next.config.ts`, `wrangler.jsonc`). At build time, `scripts/generate-registry.mjs` compiles all files under `designs/` into a static module (`src/lib/registry/generated.ts`, gitignored) so the Worker requires zero runtime filesystem access.

- `.github/workflows/ci.yml` runs `registry:generate`, `typecheck`, `validate:designs`, `test:cli`, and `cf:build` on pull requests and pushes to `main`.
- `.github/workflows/deploy.yml` runs the same verification gate on pushes to `main` (or manual dispatch) and deploys to `tastefile.cikinodapz.dev` when `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets are set.
- On Windows without Developer Mode enabled, `next build` in standalone mode can fail on symlinks during `cf:build`; run Cloudflare builds inside Linux, WSL, or GitHub Actions.

## Repository layout

```text
designs/<slug>/              Source design systems (meta.json, tokens.json, DESIGN.md, prompt.md, sections/, preview.html)
public/previews/             Static 960x1200 JPG previews rendered on catalog cards
scripts/generate-registry.mjs  Bundles designs/ into a static module for Workers
scripts/validate-designs.ts  Strict schema, contrast, landmark, and remix validator
scripts/tastefile.mjs        Standalone zero-dependency CLI
scripts/test-cli.mjs         CLI, token bridge, ZIP, and prompt test suite
scripts/test-installer.mjs   Shell, PowerShell, Node, and security fuzz tests
scripts/capture-previews.mjs Headless Chromium screenshot generator
src/app/[locale]/            Bilingual App Router pages (/ and /id)
src/app/api/designs/         Registry, raw export, preview, and ZIP bundle routes
src/app/i/[slug]/route.ts    Short installer generator (sh, ps, node)
src/lib/compiler/            Multi-agent, token, and screen prompt compiler
src/lib/uikit-preview.ts     Universal UI Kit sandbox generator
src/lib/zip.ts               Dependency-free CRC-32 ZIP archive writer
```

## Distribution

The package stays `"private": true` on npm for now. Direct distribution runs through `/i/<slug>` (`sh`, `ps`, `node`) and the Starter Pack `.zip` endpoint.

## Usage & license

All templates, compiled `.md` specs, agent rules, section prompts, token files, and remixed HTML outputs can be used in personal, open-source, and commercial client projects with no attribution required. Reselling or repackaging the raw catalog as a competing directory or prompt pack, or bulk scraping for redistribution, is not permitted. See the full terms and privacy summary at [tastefile.cikinodapz.dev/license](https://tastefile.cikinodapz.dev/license).
