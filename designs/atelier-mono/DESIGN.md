# DESIGN.md: {{brand}} (Atelier Mono System)

## 1. Visual Thesis
Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

{{brand}} establishes a disciplined Swiss editorial visual system built on quiet canvas restraint (`{{bg}}`), crisp elevated surfaces (`{{surface}}`), high-contrast primary ink (`{{ink}}`), secondary muted ink (`{{muted}}`), and a single focal accent (`{{accent}}` paired with `{{accentInk}}` text). Visual authority comes from decisive typographic scale contrast, asymmetric multi-column grids, subtle paper-grain texture where appropriate, and crisp `1px` structural hairlines (`{{border}}`), never from heavy drop shadows, neon glows, or decorative background blobs.

### Typography Roles
- **Display (`{{displayFont}}`):** High-contrast editorial display voice reserved for hero headlines, section leads, and major page titles.
- **Body (`{{bodyFont}}`):** Clean, open prose font built for sustained reading across articles, forms, and UI copy without competing with display headings.
- **Mono (`{{monoFont}}`):** Tabular technical voice (`font-variant-numeric: tabular-nums`) for indices, timestamps, numeric metadata, labels, and grid coordinates.

## 2. Anti-Patterns
- Never introduce multi-stop decorative gradients, frosted glass blur panels, or glowing outer shadows.
- Never repeat identical 3-column icon-in-circle feature card grids across consecutive sections when `RHYTHM 3` calls for structural variety.
- Never place capsule eyebrow pills with pulsing status dots above headlines.
- Never exceed `{{radius}}` corner radius on editorial cards, inputs, or structural containers.
- Never ship dead CTA buttons, placeholder toast stubs, or placeholder-only form fields without visible `<label>` elements.
- Never hide primary navigation on mobile without an accessible drawer trigger.
- Never use em dashes in UI copy or documentation; use commas, periods, or colons.

## 3. Design Tokens
- **Canvas (`--tf-bg`):** `{{bg}}`
- **Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Focal Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, minimum `4.5:1` WCAG AA)
- **Hairline Border (`--tf-border`):** `{{border}}`
- **Semantic Status:** Derive polarity-adaptive `success`, `warning`, and `danger` tones against `{{bg}}` and `{{surface}}` so every status indicator exceeds `4.5:1` WCAG AA in both light and dark polarities.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}`
- **Mono Font (`--tf-font-mono`):** `{{monoFont}}`
- **Corner Radius (`--tf-radius`):** `{{radius}}`
- **Container Max Width:** `1240px`
- **Motion Curve:** `280ms cubic-bezier(0.22, 1, 0.36, 1)` (calm editorial transitions, staggered `90ms` entrance choreography under `MOTION 2`)

## 4. Layout and Rhythm
- **Container & Gutters:** Max content width `1240px`, centered with `clamp(20px, 4vw, 48px)` horizontal padding and an underlying 12-column grid with `24px` desktop column gutters.
- **Spacing Scale:** Use an `8px` spatial rhythm (`8px`, `16px`, `24px`, `32px`, `48px`, `64px`, `96px`). Section bands separate by `clamp(56px, 8vw, 112px)` vertically and use crisp `1px solid {{border}}` rules rather than stacked cards.
- **Surface Hierarchy:** Keep `{{bg}}` as the primary editorial ground, reserve `{{surface}}` for framed interactive plates, inputs, drawers, and highlighted panels, and separate zones with `1px solid {{border}}` hairlines.
- **Rhythm Alternation (`RHYTHM 3`):** Alternate section structures deliberately (for example: asymmetric 7/5 hero spread, full-width expandable hairline index list, borderless typographic statement band, and two-column comparative grid) so no two adjacent bands repeat the same silhouette.
- **Responsive Behavior:** Collapse 12-column spreads cleanly to a single column below `820px`, move secondary header navigation into a slide-over drawer triggered by a `44px` control, and preserve zero horizontal overflow down to `390px`.

## 5. Component Contracts
- **Buttons (Action Hierarchy):**
  - *Primary:* Solid `{{accent}}` fill, `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` corners, minimum `44px` height, subtle brightness/contrast shift on hover.
  - *Secondary:* Transparent or `{{surface}}` fill, `1px solid {{border}}` transitioning to `{{ink}}` border on hover, `{{ink}}` text, minimum `44px` height.
  - *Ghost:* Borderless text action with `{{ink}}` label and subtle underline or surface tint on hover.
  - *Destructive:* Polarity-adaptive danger border/fill paired with explicit confirmation text; never rely on color alone.
- **Form Inputs & Validation:** Always render a visible `<label>` linked via `for`/`id`. Inputs use `{{surface}}` fill, `1px solid {{border}}`, `{{ink}}` text, `{{radius}}` corners, and at least `44px` height. Validation errors render inline beneath the field with `aria-invalid="true"`, `aria-describedby`, and polarity-adaptive danger ink plus clear corrective text.
- **Cards, Panels & Expandable Index Rows:** Framed `{{surface}}` containers use `1px solid {{border}}` and zero drop shadow. Full-width hairline index rows use semantic `<button>` triggers with `aria-expanded` and smooth `0fr -> 1fr` CSS grid expansion.
- **Tables & Lists:** Use `1px solid {{border}}` horizontal rules, uppercase `{{monoFont}}` column headers in `{{muted}}`, left-aligned text columns, and right-aligned `tabular-nums` numeric columns. Wrap wide tables in `overflow-x: auto` containers on narrow screens.
- **Modals, Drawers & Popovers:** Slide-over drawers and dialogs use `role="dialog"` and `aria-modal="true"`, a subtle backdrop scrim, `Escape` and backdrop dismissal, active focus trapping while open, and deterministic focus return to the invoking trigger on close.
- **Empty, Loading & Error States:** Empty states explain what is missing and provide a clear primary action; loading states render quiet geometric skeleton bars using `{{border}}` tint without frantic shimmer; error states identify the failure clearly and expose a working retry action.
- **Focus Rings & Reduced Motion:** Every interactive element displays a high-contrast `2px` `:focus-visible` outline (`outline-offset: 2px`) in `{{accent}}` or `{{ink}}`. Under `@media (prefers-reduced-motion: reduce)`, disable staggered entrances and transform transitions while preserving instant state feedback.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` against both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}`, all meet WCAG AA (`>= 4.5:1`) in default and inverted polarities.
- Confirm full keyboard operability: logical `Tab` order, visible `:focus-visible` outlines, `Enter`/`Space` activation on expandable rows/controls, and `Escape` + focus return on drawers and modals.
- Confirm every interactive button, link, tab, and form control meets the `44px x 44px` minimum mobile tap target size.
- Confirm zero horizontal page overflow (`scrollWidth <= innerWidth`) at `390px` viewport width.
- Confirm zero em dashes exist anywhere in UI copy, labels, or generated markdown.
- Confirm semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), a single `<h1>` per page, and non-skipping heading hierarchy.
- Confirm strict token compliance: no unapproved hardcoded hex values, no drop-shadow bloat, no decorative pulsing dots, and full `@media (prefers-reduced-motion: reduce)` support.
