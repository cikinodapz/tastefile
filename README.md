# Tastefile

An open showcase of 12 interactive design systems and production-ready `.md` specifications for AI coding agents. Inspect live templates in Page View or UI Kit View, remix tokens in real time, and ship via `/i/[slug]` or Starter Pack `.zip` with zero account or paywall.

## Features

- **12 Validated Design Systems:** Every template under `designs/<slug>/` passes strict Zod schema, WCAG AA contrast matrix, semantic landmark, em-dash, dial, and Live Remix protocol validation (`6` curated featured on the homepage).
- **Dual-Mode Adoption (`Start Fresh` / `Existing App`):** Switch intent in the Workbench to prioritize either Master Prompt + Starter Pack `.zip` or safe `.tastefile/` pointers + production token bridges (`shadcn-css`, Tailwind v4 `@theme inline`, dual light/dark CSS vars, Tailwind v3 ESM, W3C DTCG JSON).
- **UI Kit View & Live Remix:** Toggle between full Page View and universal UI Kit View (buttons, forms/validation, cards, badges, tables) using active remix tokens across Desktop, Tablet, and Mobile viewports.
- **Apply to My Screen Composer:** Enter a target screen goal to compile a focused, token-accurate agent prompt free of demo fiction and raw placeholders.
- **Starter Pack `.zip` & Pre-Install Preview:** Download a CRC-32 valid `.zip` containing `DESIGN.md`, the selected agent wrapper (`CLAUDE.md`, `.cursor/rules/*.mdc`, `AGENTS.md`, `GEMINI.md`), token bridge, and `TASTEFILE-INSTALL.md`.
- **Safe Short CLI Installer (`/i/[slug]`):** Zero-dependency `sh` (cURL), PowerShell (`runner=ps`, UTF-8 without BOM), and Node (`runner=node`) installers that auto-detect stacks (including real `tailwindcss` dependency checks and root `app/`), isolate specs to `.tastefile/<slug>-DESIGN.md` when a user `DESIGN.md` already exists, and print post-install `@import` instructions.
- **Real Preview Screenshots:** `public/previews/*.jpg` (`960x1200`, `4:5`) generated directly from `designs/*/preview.html` via `scripts/capture-previews.mjs`.

## Distribution Strategy

Tastefile currently stays `"private": true` on npm and distributes directly through `/i/[slug]` (`sh`, `ps`, `node`) and the **Starter Pack `.zip`** endpoint (`/api/designs/[slug]/bundle`).

## Commands

```bash
pnpm install
pnpm run dev
pnpm run registry:generate
pnpm run typecheck
pnpm run validate:designs
pnpm run test:cli
pnpm run build
pnpm run cf:build
pnpm run cf:deploy
```

## Cloudflare Workers & CI/CD

- `scripts/generate-registry.mjs` bundles all `designs/<slug>/` files into `src/lib/registry/generated.ts` (gitignored, auto-generated on `predev`, `prebuild`, `pretypecheck`, and `cf:build`) so `src/lib/registry/index.ts` has zero runtime `node:fs` dependencies.
- `open-next.config.ts` and `wrangler.jsonc` configure deployment via `@opennextjs/cloudflare` and Wrangler (`public/_headers` sets long-lived cache headers for `/previews/*`).
- `.github/workflows/ci.yml` runs `registry:generate`, `typecheck`, `validate:designs`, `test:cli`, and `cf:build` on every pull request and push to `main`.
- `.github/workflows/deploy.yml` runs the full verification gate on pushes to `main` (or manual dispatch) and deploys to Cloudflare Workers when `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` GitHub repository secrets are configured.
- On Windows without Developer Mode enabled, `next build` in standalone mode may hit `EPERM` symlink errors during `cf:build`; run `cf:build`/`cf:deploy` in Linux/WSL/GitHub Actions or enable Windows Developer Mode.

To regenerate static catalog preview images from `designs/*/preview.html`:

```bash
node scripts/capture-previews.mjs
```

Optional flags: `--slug=<name>`, `--out=<dir>`, `--width=960`, `--height=1200`, `--format=jpg|png`, `--quality=86`, `--executable=<chromium>`, `--playwright=<path>`.

## Architecture

- `designs/<slug>/`: Structured Design Factory entries (`meta.json`, `tokens.json`, `DESIGN.md`, `prompt.md`, `sections/*.md`, `preview.html`).
- `public/previews/`: Static `960x1200` JPG preview captures rendered by `DesignCard`.
- `scripts/validate-designs.ts`: Automated Zod schema, WCAG AA matrix, landmark, em-dash, and remix protocol validator.
- `scripts/test-cli.mjs` & `scripts/test-installer.mjs`: Automated CLI, `shadcn-css`, ZIP CRC-32, `compileScreenPrompt`, and installer execution/security test suites.
- `scripts/capture-previews.mjs`: Headless Chromium preview capture script (`playwright` or `playwright-core` with cached Chromium detection).
- `src/lib/compiler/` & `src/lib/zip.ts` & `src/lib/uikit-preview.ts`: Multi-agent compiler, token generators, ZIP packer, and universal UI Kit preview builder.
- `src/app/i/[slug]/route.ts`: Hardened short installer endpoint (`sh`, `ps`, `node`).
- `src/app/api/designs/[slug]/`: Registry, preview, export, raw, and ZIP bundle endpoints.
- `src/app/[locale]/`: Bilingual App Router showcase (`/` English and `/id` Indonesian via `src/middleware.ts`).
