# DESIGN.md: {{brand}} (Prism Drift Kinetic Canvas System)

## 1. Visual Thesis
Dial: ENERGY 3 / RHYTHM 2 / MOTION 3

{{brand}} pairs a lightweight, zero-dependency generative 2D canvas background with bold sculptural display typography (`{{displayFont}}`) and disciplined high-contrast foreground controls. Rather than blurred generic gradient blobs or heavy 3D runtime bundles, ambient visual layers derive strictly from the active design tokens (`{{bg}}`, `{{ink}}`, and `{{accent}}`), protected behind dual-layer contrast scrims so foreground text and controls stay sharply legible in every polarity and remix configuration.

### Typography Roles
- **Display (`{{displayFont}}`):** Sculptural kinetic display voice engineered to hold commanding presence over an ambient visual stage.
- **Body (`{{bodyFont}}`):** Calm geometric sans that delivers immediate readability across scrim-protected hero copy, control panels, and content sections.
- **Mono (`{{monoFont}}`):** Optical-instrument monospace with `tabular-nums` for telemetry readouts, coordinates, configuration tags, and technical metadata.

## 2. Anti-Patterns
- Never ship a heavy 3D shader dependency when lightweight native 2D Canvas or CSS achieves smooth layered motion cleanly.
- Never guess or hardcode button ink on `{{accent}}`; always pair `{{accent}}` fills strictly with `{{accentInk}}` text verified at `>= 4.5:1` WCAG AA contrast across every polarity and remixed accent.
- Never run continuous background motion without an accessible `Pause Motion` toggle (`aria-pressed`), an honest running/paused state indicator (no pulsing dot when paused), and a static single-frame fallback under `prefers-reduced-motion: reduce`.
- Never place foreground copy directly over animated graphics without a dual-layer protective scrim derived from `{{bg}}`.
- Never ship a single-screen hero stub without contrasting calm solid-surface content below the fold (`RHYTHM 2`), and never fake clipboard success when copy fails.
- Never use em dashes in UI copy or control labels; use commas, periods, or colons.

## 3. Design Tokens
- **Canvas (`--tf-bg`):** `{{bg}}`
- **Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Kinetic & CTA Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, always verified `>= 4.5:1` WCAG AA)
- **Structural Border (`--tf-border`):** `{{border}}`
- **Semantic Status:** Derive polarity-adaptive `success`, `warning`, and `danger` tokens against `{{bg}}` and `{{surface}}` at `>= 4.5:1` WCAG AA so status readouts remain legible in both dark and light polarities.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}`
- **Mono Font (`--tf-font-mono`):** `{{monoFont}}`
- **Corner Radius (`--tf-radius`):** `{{radius}}`
- **Container Max Width:** `1200px`
- **Motion Curve:** `320ms cubic-bezier(0.16, 1, 0.3, 1)` (expressive velocity-damped response under `MOTION 3`, cleanly gated by pause and reduced-motion preferences)

## 4. Layout and Scrim Protection
- **Container & Gutters:** Max content width `1200px`, centered with `clamp(16px, 4vw, 48px)` horizontal padding and a responsive 12-column grid with `24px` desktop gutters.
- **Spacing Scale:** Use an `8px` spatial scale (`8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `80px`), keeping hero typography generously buffered inside the protective scrim zone.
- **Surface Hierarchy & Protective Scrims:** Pin the full-bleed ambient canvas behind a dual-layer scrim derived from `{{bg}}` (a radial vignette behind the foreground text block combined with a directional edge gradient) so body and headline contrast stays comfortably above WCAG AA on desktop, mobile, dark, and light themes. Below the hero stage, transition cleanly into solid `{{bg}}` and `{{surface}}` sections framed by `1px solid {{border}}` (`RHYTHM 2`).
- **Control Strip & Content Cadence:** Anchor interactive ambient controls inside a grounded `{{surface}}` bar (`1px solid {{border}}`, `{{radius}}` corners) separated from primary hero actions so controls never collide with headlines.
- **Responsive Behavior:** Reflow control bars into wrapped rows or stacked groups below `820px`, preserve minimum `44px` control heights, adapt scrim opacity for smaller viewports where text spans wider across the canvas, and guarantee zero horizontal overflow at `390px`.

## 5. Component Contracts
- **Buttons (Action Hierarchy):**
  - *Primary:* Solid `{{accent}}` fill with high-contrast `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` corners, minimum `44px` height, expressive `320ms` hover and active press state.
  - *Secondary:* Grounded `{{surface}}` fill with `1px solid {{border}}` and `{{ink}}` text, lifting border contrast on hover, minimum `44px` height.
  - *Ghost:* Transparent utility button with `{{ink}}` or `{{muted}}` ink and crisp border/surface hover state.
  - *Destructive:* Polarity-adaptive danger styling paired with explicit action text.
- **Ambient Motion Controls:** Provide segmented mode/density switches (`aria-pressed`), a dedicated motion pause toggle (`aria-pressed`) that genuinely halts `requestAnimationFrame`, and an honest state marker (filled dot when running, hollow ring when paused). Canvas rendering must re-read CSS custom properties dynamically when tokens change.
- **Form Inputs & Validation:** Ground inputs inside `{{surface}}` containers with `1px solid {{border}}`, visible `<label>` elements, `{{radius}}` corners, and `44px` minimum height. Inline validation errors set `aria-invalid="true"`, link via `aria-describedby`, and render in polarity-adaptive danger ink.
- **Cards, Panels & Tables:** Below-the-fold cards and token/spec matrices use opaque `{{surface}}` backgrounds with `1px solid {{border}}` so readability never degrades. Data tables align labels left and numeric/code columns right in `{{monoFont}}` (`tabular-nums`) inside horizontally scrollable wrappers on small screens.
- **Modals, Drawers & Popovers:** Expandable specification drawers and dialogs use `role="dialog"` or `aria-expanded` regions with `Escape` dismissal, backdrop/close controls, focus management, and focus return to the trigger. Clipboard actions verify write success with a real fallback and announce status via `aria-live="polite"`.
- **Empty, Loading & Error States:** Empty panels state the active condition with a primary recovery control; loading states display static crisp placeholders; canvas-unavailable or error states fall back cleanly to a calm static `{{bg}}` surface with an informative message and retry option.
- **Focus Rings & Reduced Motion:** Every interactive control shows a visible `2px` `:focus-visible` outline (`outline-offset: 2px`) in `{{accent}}` or `{{ink}}`. Under `@media (prefers-reduced-motion: reduce)`, render one crisp static canvas frame on load with zero continuous animation loop and disable non-essential transitions.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` on both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}`, exceed `4.5:1` WCAG AA in both default and inverted polarities (never hardcoding conflicting literal hexes on `{{accent}}`).
- Confirm the `Pause Motion` toggle genuinely stops `requestAnimationFrame`, updates `aria-pressed`, and switches the status indicator to a static paused state.
- Confirm `@media (prefers-reduced-motion: reduce)` renders a single static frame with zero animation loop.
- Confirm keyboard navigation, `:focus-visible` outlines, drawer/modal `Escape` close + focus return, and verified clipboard copy announcements (`aria-live="polite"`).
- Confirm `44px x 44px` minimum mobile tap targets, zero horizontal overflow at `390px`, and zero em dashes anywhere in UI copy.
- Confirm semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), single `<h1>`, non-skipping heading levels, and strict token compliance across both the hero stage and solid below-the-fold sections.
