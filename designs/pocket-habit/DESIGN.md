# DESIGN.md: {{brand}} (Pocket Habit Tactile Mobile System)

## 1. Visual Thesis
Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

{{brand}} establishes a warm, tactile mobile-first PWA utility system grounded in sun-washed neutral surfaces (`{{bg}}` canvas and `{{surface}}` cards), crisp espresso-depth primary ink (`{{ink}}`), legible secondary muted ink (`{{muted}}`), and an energetic focal accent (`{{accent}}` paired with `{{accentInk}}` text). Generous corner geometry (`{{radius}}`), crisp `1px solid {{border}}` structural edges, and thumb-friendly `44px+` controls make daily check-ins effortless on handheld viewports while expanding cleanly into a centered multi-pane workspace on desktop.

### Typography Roles
- **Display (`{{displayFont}}`):** Soft optical serif warmth reserved for workspace greetings, daily completion totals, and section headers without overwhelming compact controls.
- **Body (`{{bodyFont}}`):** Friendly geometric humanist sans engineered for rapid scanning of routine names, filter pills, form labels, and guidance copy.
- **Mono (`{{monoFont}}`):** Tabular technical voice (`font-variant-numeric: tabular-nums`) for daily ratios, streak counters, scheduled time cues, and completion percentages so live updates never jitter horizontally.

## 2. Anti-Patterns
- Never crowd routine rows with tiny icon-only buttons smaller than `44px x 44px` on mobile touch targets.
- Never rely on loud neon gradients, confetti explosions, or guilt-inducing red streak popups in a calm daily utility.
- Never hide core navigation behind nested desktop menus when a direct bottom tab bar (`Today`, `Streaks`, `Add Routine`) keeps thumb reach immediate.
- Never use placeholder text as the sole field label; every form input must pair a visible `<label>` with inline validation feedback.
- Never leave completion rings, category filters, or creation forms non-functional; every control must update live application state.
- Never use color alone to convey checked or error states; pair color shifts with check icons, strikethrough/weight contrast, and explicit ARIA state attributes.
- Never use em dashes in UI copy or documentation; use commas, periods, or colons.

## 3. Design Tokens
- **Canvas (`--tf-bg`):** `{{bg}}`
- **Card Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Focal Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, minimum `4.5:1` WCAG AA)
- **Structural Border (`--tf-border`):** `{{border}}`
- **Semantic Status:** Derive polarity-adaptive `success`, `warning`, and `danger` tokens against `{{bg}}` and `{{surface}}` so completion states, cadence indicators, and validation errors exceed `4.5:1` WCAG AA in both light and dark modes.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}`
- **Mono Font (`--tf-font-mono`):** `{{monoFont}}`
- **Corner Radius (`--tf-radius`):** `{{radius}}`
- **Container Max Width:** `1080px`
- **Motion Curve:** `240ms cubic-bezier(0.22, 1, 0.36, 1)` (responsive tactile transitions for check-in toggles, ring sweeps, and view transitions under `MOTION 2`)

## 4. Layout and Spatial Rhythm
- **Mobile-First Shell to Desktop Workspace:** Render a single-column thumb-ergonomic app shell below `860px` with sticky top context bar and persistent bottom tab navigation (`padding-bottom` cleared above the dock). Above `860px`, expand into a centered multi-pane PWA workspace (`max-width: 1080px`) pairing a left summary and navigation rail with a primary interactive workspace column.
- **Spacing Scale:** Apply an `8px` spacing scale (`8px`, `12px`, `16px`, `20px`, `24px`, `32px`) with comfortable card padding (`18px` to `24px`) so dense mobile lists remain scannable without visual fatigue.
- **Surface Hierarchy:** Ground the viewport in `{{bg}}`, lift routine cards, progress summaries, and forms onto `{{surface}}` bordered by `1px solid {{border}}`, and reserve `{{accent}}` fills strictly for checked states, active progress arcs, and primary submission actions.
- **Rhythm Alternation (`RHYTHM 2`):** Pair a high-contrast progress summary plate (SVG ring + linear progress bar + weekday strip) with compact segmented filter pills and tactile full-width routine check rows so primary status and actionable checklists stay visually distinct.
- **Responsive Overflow Guarantee:** Keep filter strips wrap-safe or horizontally contained inside inner tracks, enforce `min-width: 0` on grid panes, and maintain zero horizontal document overflow down to `390px`.

## 5. Component Contracts
- **Buttons (Action Hierarchy):**
  - *Primary:* Solid `{{accent}}` fill with `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` corners, minimum `44px` height, tactile `1px` press feedback.
  - *Secondary:* `{{surface}}` fill, `1px solid {{border}}` border transitioning to `{{ink}}` on hover, `{{ink}}` label, minimum `44px` height.
  - *Ghost / Utility:* Transparent control with `{{muted}}` ink shifting to `{{ink}}` on hover, maintaining a full `44px x 44px` hit box.
  - *Destructive:* Polarity-adaptive danger ink and border paired with explicit text confirmation or undo capability when removing user routines.
- **Tactile Check-In Rows:** Interactive routine cards render a semantic `<button>` or labeled checkbox control with `aria-pressed` or `aria-checked`, minimum `56px` row height, crisp circular or rounded-square check indicator that fills with `{{accent}}` and `{{accentInk}}` checkmark on completion, plus aligned `{{monoFont}}` time cue and streak metadata.
- **Progress Ring & Linear Bar:** Use an inline SVG circle with `stroke-dashoffset` transition (`240ms`) and a synchronized horizontal progress bar (`role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`), paired with `tabular-nums` completion fraction.
- **Category Filter Pills & Bottom Tab Bar:** Filter buttons expose `aria-pressed` (or `role="tablist"` with `aria-selected`) and wrap cleanly with `44px` touch height. Bottom tab navigation uses `role="tablist"` with clear icon + text labels (`Today`, `Streaks`, `Add Routine`) and `44px+` tap targets.
- **Form Inputs & Inline Validation:** Routine creation inputs render visible `<label>` elements linked via `for`/`id`, `{{surface}}` or `{{bg}}` fill, `1px solid {{border}}`, `{{radius}}` corners, and `44px` minimum height. Invalid fields set `aria-invalid="true"` and display inline polarity-adaptive danger feedback via `aria-describedby`.
- **Empty, Loading & Error States:** Filtered views with zero matching routines explain the active filter and offer a direct action to reset filters or add a routine; loading states use subtle `{{border}}` skeleton rows; error states state the issue clearly with an immediate retry or edit path.
- **Focus Rings & Reduced Motion:** Every focusable control shows a `2px solid` `:focus-visible` outline (`outline-offset: 2px`) in `{{accent}}` or `{{ink}}`. Under `@media (prefers-reduced-motion: reduce)`, disable ring sweep animations, check pop transitions, and staggered entrance reveals while keeping instant state updates.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` against both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}`, all pass WCAG AA (`>= 4.5:1`) in both light and dark polarities.
- Confirm toggling any routine recalculates the completion ring, progress bar, percentage readout, and streak summary synchronously via both pointer and keyboard (`Enter`/`Space`).
- Confirm category filter pills (`All`, `Morning`, `Deep Work`, `Movement`) and tab views (`Today`, `Streaks`, `Add Routine`) preserve accessible ARIA states and keyboard focus order.
- Confirm the `Add Routine` form validates empty or malformed input with inline errors and appends newly created checkable routines directly into live workspace state.
- Confirm all interactive controls meet the `44px x 44px` mobile tap target floor and produce zero horizontal page overflow (`scrollWidth <= innerWidth`) at `390px`.
- Confirm zero em dashes exist anywhere in UI copy or documentation, semantic landmarks (`<header>`, `<nav>`, `<main>`) and a single `<h1>` are present, and `@media (prefers-reduced-motion: reduce)` is honored.
