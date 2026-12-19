# DESIGN.md: {{brand}} (Forge CLI Industrial System)

## 1. Visual Thesis
Dial: ENERGY 2 / RHYTHM 3 / MOTION 1

{{brand}} treats software interfaces like precision workshop hardware: matte high-contrast surfaces (`{{bg}}` canvas and `{{surface}}` instrument panels), machined primary ink (`{{ink}}`), disciplined muted ink (`{{muted}}`), and a single signal accent (`{{accent}}` paired with `{{accentInk}}` text) reserved strictly for primary actions, active detent markers, and live state indicators. Authority comes from crisp `1px` structural borders (`{{border}}`), tight `{{radius}}` corners, and tactile interactive controls rather than fake terminal chrome, glowing borders, or fabricated benchmark graphics.

### Typography Roles
- **Display (`{{displayFont}}`):** Expressive technical grotesque with crisp character for engineering headlines and section anchors.
- **Body (`{{bodyFont}}`):** High-legibility neo-grotesque tuned for dense documentation, status explanations, and form controls at compact sizes.
- **Mono (`{{monoFont}}`):** Programming-grade monospace with unmistakable punctuation and `tabular-nums` alignment for commands, configuration keys, hashes, and technical tables.

## 2. Anti-Patterns
- Never draw fake macOS traffic-light window dots around static terminal mockups.
- Never invent unverified benchmark multipliers, fake performance percentages, or fabricated star/user counters.
- Never cover entire backgrounds in neon grids, heavy blur glass, or glowing box shadows.
- Never repeat identical 2x2 boxed card grids across consecutive sections when `RHYTHM 3` calls for varied structural composition.
- Never ship clipboard copy buttons that claim "Copied" when copy fails; always verify write success or provide a real fallback.
- Never hide mobile navigation without an accessible drawer trigger or ship sub-44px interactive touch targets.
- Never use em dashes in UI copy or labels; use commas, periods, or colons.

## 3. Design Tokens
- **Canvas (`--tf-bg`):** `{{bg}}`
- **Instrument Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Signal Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, minimum `4.5:1` WCAG AA)
- **Machined Border (`--tf-border`):** `{{border}}`
- **Semantic Status:** Compute polarity-adaptive `success`, `warning`, and `danger` tokens against `{{bg}}` and `{{surface}}` so all badges and alerts pass `>= 4.5:1` WCAG AA in both light and dark modes.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}`
- **Mono Font (`--tf-font-mono`):** `{{monoFont}}`
- **Corner Radius (`--tf-radius`):** `{{radius}}`
- **Container Max Width:** `1180px`
- **Motion Curve:** `160ms cubic-bezier(0.2, 0.8, 0.2, 1)` (snappy, zero-bounce mechanical actuation under `MOTION 1`)

## 4. Layout and Hierarchy
- **Container & Gutters:** Max width `1180px`, centered with `clamp(16px, 4vw, 40px)` horizontal padding and a 12-column technical grid with `20px` desktop gutters.
- **Spacing Scale:** Use a tight `4px`/`8px` industrial rhythm (`4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `72px`) that favors compact instrument density without visual crowding.
- **Surface Hierarchy:** Ground the viewport in `{{bg}}`, elevate interactive toolbars, command panels, and dialogs in `{{surface}}`, and frame boundaries with crisp `1px solid {{border}}` hairlines and subtle active `{{accent}}` detent notches.
- **Rhythm Alternation (`RHYTHM 3`):** Vary consecutive bands intentionally (for example: asymmetric hero + command box, full-width surface-contrasted control bar, split interactive diagram/tabbed inspector, and narrow sidebar + key-value specification ledger).
- **Responsive Behavior:** Stack multi-column splits cleanly below `860px`, keep code/command strips horizontally scrollable inside their own panel without widening the viewport, expose a `44px` mobile navigation drawer trigger, and maintain zero horizontal page scroll at `390px`.

## 5. Component Contracts
- **Buttons (Action Hierarchy):**
  - *Primary:* Solid `{{accent}}` fill with `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` corners, minimum `44px` height, crisp `160ms` hover and active press feedback.
  - *Secondary (Machined):* `{{surface}}` fill, `1px solid {{border}}`, `{{ink}}` text, highlighting border to `{{ink}}` or `{{accent}}` on hover, minimum `44px` height.
  - *Ghost:* Transparent fill with `{{muted}}` text shifting to `{{ink}}` on hover; used for secondary utility triggers.
  - *Destructive:* Polarity-adaptive danger border and text (or solid fill for high-risk confirmations) paired with clear action verbs.
- **Command Switchers & Toggle Strips:** Tabbed command switchers use proper `role="tablist"` / `role="tab"` / `role="tabpanel"` semantics (`aria-selected`). Stateful toggles use `aria-pressed`, `44px` minimum height, and a visible `{{accent}}` detent indicator. Copy controls verify clipboard success before updating feedback and announce status via `aria-live="polite"`.
- **Form Inputs & Validation:** Pair every input with a visible `<label>`, `{{surface}}` background, `1px solid {{border}}`, `{{monoFont}}` for technical values or `{{bodyFont}}` for prose, and `44px` minimum height. Invalid fields set `aria-invalid="true"` and render explicit inline error text linked via `aria-describedby`.
- **Cards, Panels & Specification Tables:** Panels use `{{surface}}` with `1px solid {{border}}` and no decorative drop shadow. Technical tables use `1px solid {{border}}` row dividers, `{{monoFont}}` keys and tabular values, and clean horizontal overflow wrappers on mobile.
- **Modals, Drawers & Popovers:** Use `role="dialog"` and `aria-modal="true"`, backdrop scrim, `Escape` and backdrop dismissal, focus management while open, and focus restoration to the invoking control on close.
- **Empty, Loading & Error States:** Empty states state the condition and next command/action; loading states render static or low-motion structural placeholders matching final height; error states show actionable diagnostics with a retry trigger.
- **Focus Rings & Reduced Motion:** All interactive controls render a crisp `2px` `:focus-visible` outline (`outline-offset: 2px`) in `{{accent}}`. Respect `@media (prefers-reduced-motion: reduce)` by removing transition motion while preserving clear instant visual states.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` on both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}`, meet WCAG AA (`>= 4.5:1`) in both default and inverted polarities.
- Confirm every tablist implements `role="tablist"`, `role="tab"`, and `aria-selected`, and every toggle button updates `aria-pressed` cleanly via pointer and keyboard.
- Confirm clipboard copy actions handle rejection safely with a real fallback and announce status via `aria-live="polite"`.
- Confirm minimum `44px x 44px` mobile tap targets, working mobile navigation drawer with `Escape` close and focus return, and zero horizontal overflow at `390px`.
- Confirm zero fake traffic-light terminal chrome, zero fabricated speed claims, and zero em dashes anywhere in UI copy.
- Confirm semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), single `<h1>`, non-skipping heading levels, strict token compliance, and `@media (prefers-reduced-motion: reduce)` support.
