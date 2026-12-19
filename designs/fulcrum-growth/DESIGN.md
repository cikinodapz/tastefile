# DESIGN.md: {{brand}} (Crisp 3-Pane SaaS Analytics & Copilot Shell)

## 1. Visual Thesis
Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

{{brand}} is a precision SaaS analytics and workspace shell built around calm tonal separation: a quiet subtle canvas (`{{bg}}`), crisp primary content cards and workspace panels (`{{surface}}`), high-legibility primary ink (`{{ink}}`), restrained muted ink (`{{muted}}`), and a focused primary accent (`{{accent}}` with `{{accentInk}}` text). Instead of heavy gradients or bloated charts, information is organized through crisp `1px` hairlines (`{{border}}`), high-contrast `tabular-nums` metric summaries, discrete data visualizations (such as dot-matrix or stepped progress bars), dense scannable data tables, and an optional docked assistant drawer.

### Typography Roles
- **Display & UI (`{{displayFont}}` / `{{bodyFont}}`):** Clean geometric UI sans with tight display tracking (`-0.025em`) for large KPI totals and calm legibility across compact `12px`-`14px` navigation labels, table cells, and form fields. Always enable `font-variant-numeric: tabular-nums` on figures.
- **Mono (`{{monoFont}}`):** Reserved for uppercase section eyebrows, keyboard shortcut keycaps, identifiers, percentages, and tabular numerical readouts.

## 2. Anti-Patterns
- Never use heavy drop shadows, neon glows, or frosted glass blur; separate panes and cards with `1px solid {{border}}` hairlines and subtle tonal contrast between `{{bg}}` and `{{surface}}`.
- Never replace crisp, readable discrete data charts with rainbow multi-series area charts or cluttered 3D visualizations.
- Never flood an AI assistant drawer with fake message transcripts on initial load; open with a clean welcome state, concise suggested actions, and a docked composer.
- Never hardcode light-only or dark-only semantic status colors that fail WCAG AA contrast when the palette polarity is inverted.
- Never ship dead sidebar links, unclickable filter pills, or static action buttons; every control must map to real application state.
- Never use em dashes in UI copy, navigation labels, or documentation; use commas, periods, or colons.

## 3. Design Tokens
- **Rail & Subtle Canvas (`--tf-bg`):** `{{bg}}`
- **Workspace & Card Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Primary Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, minimum `4.5:1` WCAG AA)
- **Hairline Border (`--tf-border`):** `{{border}}`
- **Semantic Status Tokens (Polarity-Adaptive):** Derive `success`, `warning`, `danger`, and `info` foregrounds and soft tinted badge backgrounds dynamically from `{{bg}}` luminance so every status pill exceeds `4.5:1` WCAG AA in both light and dark modes.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}` (`font-variant-numeric: tabular-nums`)
- **Mono Font (`--tf-font-mono`):** `{{monoFont}}`
- **Corner Radius (`--tf-radius`):** `{{radius}}` (cards use `{{radius}}`, buttons and inputs use compact step down, pills use full capsule radius)
- **Container Max Width:** `1440px`
- **Motion Curve:** `160ms cubic-bezier(0.2, 0.8, 0.2, 1)` (quiet, instantaneous workspace transitions under `MOTION 1`)

## 4. Layout and 3-Pane Shell Architecture
- **Desktop 3-Pane Grid (`>= 1120px`):** `212px` left navigation rail (`{{bg}}`) | `minmax(0, 1fr)` center analytical workspace (`{{surface}}` cards on `{{bg}}` or `{{surface}}` canvas) | optional `320px` docked right assistant/detail drawer, separated cleanly by `1px solid {{border}}` hairlines.
- **Top Utility Bar (`52px`):** Compact header holding contextual breadcrumb/page title on the left, global search trigger with keyboard shortcut hint in the center, and concise utility icon controls on the right.
- **Spacing Scale:** Use a disciplined `4px`/`8px` SaaS rhythm (`8px` micro gaps, `12px` control padding, `16px`-`20px` card internal padding, `16px`-`24px` vertical section stack). Keep max workspace width bounded within `1440px`.
- **Workspace Composition (`RHYTHM 2`):** Pair compact header controls with 2-to-3 column summary metric cards, a primary interactive visualization panel, and a structured data table below. Avoid stacking unrelated widgets into cramped grids.
- **Responsive Breakpoints:** Below `1120px`, collapse the right assistant/detail drawer into an on-demand slide-over sheet triggered from the top bar. Below `820px`, collapse the left navigation rail into a mobile slide-over drawer with backdrop scrim, `Escape` close, and focus return. Guarantee zero horizontal overflow at `390px`.

## 5. Component Contracts
- **Buttons (Action Hierarchy):**
  - *Primary:* Solid `{{accent}}` fill, `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` or compact button radius, minimum `36px` desktop / `44px` mobile height.
  - *Secondary:* `{{surface}}` fill with `1px solid {{border}}` and `{{ink}}` text, subtle `{{bg}}` hover fill.
  - *Ghost:* Transparent background with `{{muted}}` text shifting to `{{ink}}` and subtle tonal fill on hover; used for sidebar links and toolbar icon buttons.
  - *Destructive:* Polarity-adaptive danger ink/border with explicit confirmation for irreversible actions.
- **Form Inputs, Search & Validation:** Global search and form controls use `{{surface}}` fill, `1px solid {{border}}`, visible `<label>` (or `aria-label` on compact search bars with clear placeholder), and crisp `{{accent}}` focus rings. Validation errors render inline beneath fields with `aria-invalid="true"`, `aria-describedby`, and polarity-adaptive danger text.
- **Cards, KPI Panels & Data Visualizations:** Cards sit in `{{surface}}` with `1px solid {{border}}` and `{{radius}}` corners. Metric figures use `tabular-nums` with concise explanatory subtitles. Interactive charts (including discrete dot-matrix or bar views) support keyboard focus and pointer hover tooltips displaying exact values, plus clear metric/granularity selectors.
- **Tables & Status Pills:** Dense data tables use uppercase `{{monoFont}}` headers in `{{muted}}`, `1px solid {{border}}` row separators, left-aligned entity names, and right-aligned `tabular-nums` numeric columns inside an `overflow-x: auto` wrapper. Status pills pair a small semantic dot with explicit text inside a soft polarity-adaptive tinted capsule.
- **Modals, Drawers & Popovers:** Mobile navigation drawers, right-hand assistant sheets, and edit modals implement `role="dialog"`, `aria-modal="true"`, backdrop click and `Escape` dismissal, focus trapping, and focus restoration to the triggering control.
- **Empty, Loading & Error States:** Empty views explain why no records match (e.g., active filter vs unconfigured state) with a clear reset or creation CTA; loading views display calm `{{border}}`-tinted skeletons matching card/row heights; error banners explain the failed request with an immediate retry button.
- **Focus Rings & Reduced Motion:** Every interactive control shows a clear `2px` `:focus-visible` ring (`outline-offset: 2px`) in `{{accent}}`. Under `@media (prefers-reduced-motion: reduce)`, disable drawer slides and chart transitions while keeping instant state updates.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` against both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}` and all semantic status badges, meet WCAG AA (`>= 4.5:1`) in both light and dark polarities.
- Confirm keyboard shortcuts (such as `/` or command search, `Escape` closing drawers/modals) and full `Tab` navigation work with visible `:focus-visible` outlines and proper focus return.
- Confirm all mobile interactive controls meet `44px x 44px` minimum tap targets and zero horizontal page overflow occurs at `390px` viewport width.
- Confirm numeric KPIs, chart axes, and table columns apply `font-variant-numeric: tabular-nums` and right-align numeric columns cleanly.
- Confirm zero em dashes exist anywhere in UI copy, labels, or generated docs.
- Confirm semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`), single `<h1>` per view, non-skipping heading hierarchy, strict token compliance, and `@media (prefers-reduced-motion: reduce)` support.
