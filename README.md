# Tastefile

An open showcase of interactive design systems and downloadable `.md` specifications for AI coding agents. Inspect live templates, remix tokens in real time, and download `DESIGN.md`, `CLAUDE.md`, Cursor rules, `AGENTS.md`, `GEMINI.md`, Tailwind v4 CSS tokens, or remixed HTML source with no account or paywall.

## Commands

```bash
pnpm install
pnpm run validate:designs
pnpm run dev
pnpm run typecheck
pnpm run build
```

## Architecture

- `designs/<slug>/`: Structured Design Factory entries (`meta.json`, `tokens.json`, `DESIGN.md`, `prompt.md`, `sections/*.md`, `preview.html`).
- `scripts/validate-designs.ts`: Automated strict Zod schema, full-matrix WCAG AA contrast, semantic landmark, em-dash, dial declaration, section, and remix protocol validator.
- `src/lib/compiler/`: Multi-agent compiler generating `DESIGN.md`, `CLAUDE.md`, `.cursor/rules/tastefile-design.mdc`, `AGENTS.md`, `GEMINI.md`, Master Prompts, and Tailwind v4 `@theme` CSS tokens.
- `src/app/api/`: Open export and registry endpoints returning full compiled `.md` specs, CSS tokens, and remixed HTML source for every design.
- `src/app/[locale]/`: Bilingual App Router showcase (`/` English and `/id` Indonesian via `src/middleware.ts`).
