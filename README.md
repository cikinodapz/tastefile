# Tastefile

Live-remixable design systems and `DESIGN.md` specifications for AI coding agents.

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
- `scripts/validate-designs.ts`: Automated Zod schema, WCAG AA contrast, section, and remix protocol validator.
- `src/lib/compiler/`: Multi-agent compiler generating `DESIGN.md`, `CLAUDE.md`, `.cursor/rules/tastefile-design.mdc`, `AGENTS.md`, `GEMINI.md`, Master Prompts, and Tailwind v4 `@theme` CSS tokens.
- `src/app/[locale]/`: Bilingual App Router pages (`/` English and `/id` Indonesian via `src/middleware.ts`).
