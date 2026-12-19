# DESIGN.md: {{brand}} (Pulse Ops Console System)

## 1. Visual Thesis
Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

{{brand}} is an operator-first application console designed for rapid triage, root-cause inspection, and decisive recovery actions with minimal visual noise. Quiet canvas depth (`{{bg}}`), crisp operational panels (`{{surface}}`), high-legibility primary ink (`{{ink}}`), calm muted metadata ink (`{{muted}}`), and a focused action accent (`{{accent}}` with `{{accentInk}}` text) keep attention on live system health and decision tables instead of decorative stat cards or neon chrome.

### Typography Roles
- **Display & UI (`{{displayFont}}` / `{{bodyFont}}`):** Open, low-fatigue humanist sans tuned for compact `13px`-`14px` console labels, filter bars, and table rows during extended operational sessions.
- **Mono (`{{monoFont}}`):** Technical monospace rendered with `font-variant-numeric: tabular-nums slashed-zero` so hexadecimal identifiers, status codes, durations, timestamps, and logs remain unmistakable and vertically aligned.

## 2. Anti-Patterns
- Never open an operational console with 4 decorative KPI cards filled with invented percentage deltas.
- Never ship dead sidebar destinations that only swap a page title without rendering distinct functional state.
- Never hardcode single-polarity danger or warning hues that fail WCAG AA contrast when the surface polarity is inverted.
- Never ship generic ambiguous table columns with broken three-dot menus; expose direct, keyboard-accessible operational actions.
- Never omit explicit empty, loading, and error recovery states, and never report clipboard copy success if writing fails.
- Never use neon glow shadows, decorative pulsing dots, or em dashes in UI copy; use commas, periods, or colons.

## 3. Design Tokens
- **Canvas (`--tf-bg`):** `{{bg}}`
- **Panel Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Action Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, minimum `4.5:1` WCAG AA)
- **Structural Border (`--tf-border`):** `{{border}}`
- **Dynamic Semantic Status Tokens:** Compute polarity-adaptive `--tf-danger`, `--tf-warn`, and `--tf-success` foregrounds and soft badge backgrounds from `{{bg}}` relative luminance so every status indicator exceeds `4.5:1` WCAG AA in both dark and light polarities.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}`
- **Telemetry / Code Font (`--tf-font-mono`):** `{{monoFont}}` (`font-variant-numeric: tabular-nums slashed-zero`)
- **Corner Radius (`--tf-radius`):** `{{radius}}`
- **Container Max Width:** `1400px`
- **Motion Curve:** `180ms cubic-bezier(0.2, 0.8, 0.2, 1)` (crisp, zero-distraction operational transitions under `MOTION 1`)

## 4. Layout and Shell Architecture
- **Navigation Shell (`>= 860px`):** Collapsible left navigation rail (`236px` expanded, `68px` icon-only collapsed via an `aria-expanded` toggle) paired with a fluid main workspace (`minmax(0, 1fr)`, bounded cleanly up to `1400px`) separated by `1px solid {{border}}`.
- **Spacing & Density Scale:** Use a compact `4px`/`8px` operational scale (`4px`, `8px`, `12px`, `16px`, `20px`, `24px`) prioritizing high information density without sacrificing row scanability or tap-target clearances.
- **Surface Hierarchy (`RHYTHM 2`):** Ground the shell in `{{bg}}`, place primary data tables, compact top summary strips, filter controls, and diagnostic detail panes in `{{surface}}` panels bordered by `1px solid {{border}}`, and reserve `{{accent}}` strictly for active navigation markers, selected rows, and primary recovery actions.
- **Master-Detail Split:** Pair a decision-first filterable table on the left with a docked tabbed diagnostic inspector on the right (`>= 1100px`), anchored by a compact contextual `<footer>` keyboard shortcut bar.
- **Responsive Behavior:** Below `1100px`, stack or reveal the detail inspector cleanly below/over the table. Below `860px`, collapse the navigation rail into an accessible slide-over sheet with backdrop scrim, `Escape` dismissal, and focus restoration. Guarantee zero horizontal page overflow at `390px`.

## 5. Component Contracts
- **Buttons (Action Hierarchy):**
  - *Primary:* Solid `{{accent}}` fill with `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` corners, minimum `36px` desktop / `44px` mobile height, crisp `180ms` hover feedback.
  - *Secondary:* `{{surface}}` fill with `1px solid {{border}}` and `{{ink}}` text, lifting border contrast on hover.
  - *Ghost:* Borderless utility control for icon toggles, compact toolbar actions, and secondary links; always include accessible `aria-label` when icon-only.
  - *Destructive:* Polarity-adaptive `--tf-danger` border/text or solid confirmation fill paired with explicit action text and confirmation for destructive mutations.
- **Form Inputs, Filters & Validation:** Search inputs, filter controls, and form fields sit in `{{surface}}` with `1px solid {{border}}`, visible `<label>` (or `aria-label` on compact filter inputs), `{{radius}}` corners, and `44px` mobile height. Invalid inputs set `aria-invalid="true"`, reference inline error text via `aria-describedby`, and use polarity-adaptive `--tf-danger` ink.
- **Data Tables, Status Badges & Diagnostic Inspectors:** Dense tables use `1px solid {{border}}` row separators, uppercase `{{monoFont}}` headers in `{{muted}}`, right-aligned `tabular-nums slashed-zero` metrics/timestamps, and an `overflow-x: auto` wrapper on narrow viewports. Status pills pair polarity-adaptive semantic tint with explicit text labels so state never relies on color alone. Tabbed inspectors implement `role="tablist"` / `role="tab"` / `aria-selected` and verified clipboard copy actions announcing results via `aria-live="polite"`.
- **Modals, Drawers & Popovers:** Mobile navigation sheets and confirmation dialogs use `role="dialog"`, `aria-modal="true"`, backdrop click and `Escape` dismissal, active focus trapping, and deterministic focus return to the invoking trigger.
- **Empty, Loading & Error States:** Empty filter or collection views explain the cause and offer an immediate reset/recovery trigger; loading states display calm proportional table/panel skeletons preserving layout height; feed or API error states explain the failure clearly and expose a direct retry button.
- **Keyboard Shortcuts, Focus Rings & Reduced Motion:** Support predictable operator navigation (for example: `J`/`K` row stepping, `/` focusing search, `Escape` closing sheets/modals) without hijacking input fields. Render a crisp `2px` `:focus-visible` outline (`outline-offset: 2px`) in `{{accent}}` on every control, and respect `@media (prefers-reduced-motion: reduce)` by disabling slide and transition animations.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` against both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}` and polarity-adaptive semantic status tokens (`--tf-danger`, `--tf-warn`, `--tf-success`), all meet WCAG AA (`>= 4.5:1`) in both dark and light polarities.
- Confirm every navigation destination renders a real, functional operational view, and collapsed icon-only navigation items keep `aria-label` and tooltip labels.
- Confirm tabular slashed-zero numerals (`font-variant-numeric: tabular-nums slashed-zero`) apply to identifiers, durations, counts, and timestamps.
- Confirm empty, loading, and error states each name the cause and expose a clear next action, and clipboard copy actions handle rejection with a real fallback plus `aria-live="polite"` feedback.
- Confirm keyboard navigation, `:focus-visible` rings, `Escape` + focus return on sheets/dialogs, `44px x 44px` minimum mobile tap targets, and zero horizontal overflow at `390px`.
- Confirm zero em dashes anywhere in UI copy, semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`), single `<h1>`, non-skipping headings, strict token compliance, and `@media (prefers-reduced-motion: reduce)` support.
