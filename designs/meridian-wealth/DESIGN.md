# DESIGN.md: {{brand}} (Meridian Architectural Financial System)

## 1. Visual Thesis
Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

{{brand}} conveys quiet institutional trust through composed tonal depth (`{{bg}}` canvas and `{{surface}}` ledger panels), crisp primary ink (`{{ink}}`), understated muted ink (`{{muted}}`), and a restrained metallic-inspired focal accent (`{{accent}}` paired with `{{accentInk}}` text). Architectural double-hairline framing (`{{border}}`), subtle corner register marks, and disciplined typographic scale contrast replace glossy fintech gradients, floating 3D cards, and speculative marketing hype.

### Typography Roles
- **Display (`{{displayFont}}`):** Classical editorial authority and refined stroke contrast suitable for annual reports, institutional headings, and major section titles.
- **Body (`{{bodyFont}}`):** Neutral humanist sans engineered for high-clarity financial terms, disclosures, navigation, and form labels at compact sizes.
- **Mono (`{{monoFont}}`):** Tabular figures (`font-variant-numeric: tabular-nums`) that keep allocations, percentages, basis points, schedules, and account metrics vertically aligned without horizontal jitter during live updates.

## 2. Anti-Patterns
- Never display fabricated asset figures, unverified return claims, invented client logos, or generic stock handshake photography.
- Never use glossy fintech gradients, neon border glows, or decorative 3D card renders.
- Never add hollow trust badges or vague hype pills above headlines.
- Never omit clear disclosure captions (such as "Illustrative example only") on interactive calculators, projections, or sample fee schedules.
- Never ship dead CTA buttons, placeholder toast stubs, or mobile layouts that hide navigation without an accessible drawer trigger.
- Never use em dashes in UI copy or disclosures; use commas, periods, or colons.

## 3. Design Tokens
- **Canvas (`--tf-bg`):** `{{bg}}`
- **Ledger Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Focal Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, minimum `4.5:1` WCAG AA)
- **Architectural Border (`--tf-border`):** `{{border}}`
- **Semantic Status:** Compute polarity-adaptive `success`, `warning`, and `danger` tokens against `{{bg}}` and `{{surface}}` so positive/negative deltas, disclosures, and validation errors exceed `4.5:1` WCAG AA in both light and dark modes.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}`
- **Mono Font (`--tf-font-mono`):** `{{monoFont}}`
- **Corner Radius (`--tf-radius`):** `{{radius}}`
- **Container Max Width:** `1200px`
- **Motion Curve:** `280ms cubic-bezier(0.22, 1, 0.36, 1)` (measured, dignified transitions under `MOTION 2`)

## 4. Layout and Hierarchy
- **Container & Gutters:** Max width `1200px`, centered with `clamp(20px, 4vw, 48px)` horizontal padding and a 12-column architectural grid with `24px` desktop gutters.
- **Spacing Scale:** Composed `8px` spacing scale (`8px`, `16px`, `24px`, `32px`, `48px`, `64px`, `96px`) giving financial figures, disclosures, and tables clear visual separation without crowding.
- **Surface Hierarchy:** Ground pages in `{{bg}}`, elevate interactive calculators, ledgers, diagrams, and modals in `{{surface}}`, and articulate structural authority with `1px solid {{border}}` double-hairline frames and corner register ticks rather than drop shadows.
- **Section Rhythm (`RHYTHM 2`):** Alternate split asymmetric spreads (editorial lead paired with an interactive summary panel) with full-width surface-contrasted architectural bands and crisp bordered specification tables so consecutive sections maintain clear visual cadence.
- **Responsive Behavior:** Collapse multi-column splits cleanly to single-column stacks below `860px`, move top-bar links into an accessible mobile drawer with `44px` trigger, wrap wide financial tables in horizontal scroll containers, and maintain zero page overflow at `390px`.

## 5. Component Contracts
- **Buttons (Action Hierarchy):**
  - *Primary:* Solid `{{accent}}` fill with `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` corners, minimum `44px` height, measured `280ms` hover refinement.
  - *Secondary:* `{{surface}}` or transparent fill with `1px solid {{border}}` and `{{ink}}` text, shifting border toward `{{accent}}` or `{{ink}}` on hover, minimum `44px` height.
  - *Ghost:* Borderless utility action with `{{muted}}` ink transitioning to `{{ink}}` on hover.
  - *Destructive:* Polarity-adaptive danger styling paired with explicit confirmation language for irreversible financial or account actions.
- **Interactive Controls & Range Sliders:** Segmented preset selectors use `44px` minimum height and `aria-pressed` state. Range sliders wrap styled tracks and `{{accent}}` thumbs inside `44px` touch targets, pair with live `tabular-nums` readouts and `<label>` bindings, and display explicit disclosure text when showing illustrative projections.
- **Form Inputs & Validation:** Every input pairs a visible `<label>` with a `{{surface}}` control (`1px solid {{border}}`, `{{radius}}`, minimum `44px` height). Validation errors appear inline beneath the input using `aria-invalid="true"`, `aria-describedby`, and polarity-adaptive danger ink.
- **Cards, Ledger Panels & Data Tables:** Elevated panels use `{{surface}}` with `1px solid {{border}}` framing and optional inset double-hairline rule. Financial tables align text labels left and all currency, rate, and percentage columns right using `{{monoFont}}` and `tabular-nums`, with `overflow-x: auto` on narrow viewports.
- **Modals, Drawers & Popovers:** Dialogs and mobile drawers implement `role="dialog"`, `aria-modal="true"`, backdrop click and `Escape` dismissal, active focus trapping, and deterministic focus return to the invoking control.
- **Empty, Loading & Error States:** Empty ledger/account views state the condition plainly with a primary setup action; loading states render calm static hairline skeletons matching table or panel heights; errors explain the failure without jargon and provide an immediate retry control.
- **Focus Rings & Reduced Motion:** Every focusable element displays a high-contrast `2px` `:focus-visible` outline (`outline-offset: 2px`) in `{{accent}}`. Under `@media (prefers-reduced-motion: reduce)`, disable chart animations and panel transitions while keeping immediate state updates.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` against both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}`, pass WCAG AA (`>= 4.5:1`) in both default and inverted polarities.
- Confirm all interactive calculators, presets, and tables update via both pointer and keyboard (`Arrow` keys, `Tab`, `Enter`/`Space`) with right-aligned `tabular-nums` figures.
- Confirm illustrative calculators and sample schedules include explicit non-fabricated disclosure captions and zero invented testimonials or unverified metrics.
- Confirm dialogs and mobile drawers validate inputs clearly, close on `Escape` and backdrop click, trap focus, and return focus to their triggers.
- Confirm `44px x 44px` minimum mobile tap targets, zero horizontal page overflow at `390px`, and zero em dashes anywhere in UI copy.
- Confirm semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), single `<h1>`, non-skipping heading levels, strict token compliance, and `@media (prefers-reduced-motion: reduce)` support.
