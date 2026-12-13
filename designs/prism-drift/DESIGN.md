# DESIGN.md: {{brand}} (Prism Drift Hero & Shader)

## 1. Visual Thesis
Dial: ENERGY 3 / RHYTHM 2 / MOTION 3

{{brand}} pairs a zero-dependency HTML5 2D Canvas topographic ribbon and interference lightfield with sculptural geometric display type (`{{displayFont}}`). Unlike blurred purple orbs, the stage layers depth-weighted filled contour ribbons tinted strictly by `{{accent}}`, `{{ink}}`, and `{{bg}}`, reacting to pointer coordinates with velocity-damped gravitational distortion.

Typography rationale: `Syne` delivers architectural kinetic presence that holds authority over an animated canvas; `Manrope` provides calm neo-grotesk legibility across high-contrast copy blocks; `Space Mono` gives instrument readouts, coordinates, and token inspection specs an unmistakable optical-lab register.

## 2. Anti-Patterns
- Never ship a heavy Three.js bundle when zero-dependency 2D Canvas renders smooth layered topographic ribbons natively.
- Never place white text (`#ffffff`) on vermilion-orange `{{accent}}` (`#e85d2c`), which fails WCAG AA (`3.48:1`); use deep obsidian ink (`#090a0f`, `5.68:1`).
- Never run continuous canvas animation without a prominent `Pause Motion` toggle (`aria-pressed`), real running/paused state indicator (no fake pulsing dot when paused), and `prefers-reduced-motion: reduce` static render.
- Never rely on a left-only scrim that loses contrast on mobile or light polarities; pair radial and directional protective scrims derived from `{{bg}}`.
- Never ship a single-viewport stub without rhythm contrast or em dashes in UI copy.

## 3. Design Tokens
- **Canvas:** `{{bg}}`
- **Surface:** `{{surface}}`
- **Primary Ink:** `{{ink}}`
- **Muted Ink:** `{{muted}}`
- **Shader & CTA Accent:** `{{accent}}` (text on accent: `{{accentInk}}`, `#090a0f` on dark primary `#e85d2c` for `5.68:1` AA, `#f6f5f0` on inverted light `#b33b12` for `5.42:1` AA)
- **Border:** `{{border}}`
- **Display Font:** `{{displayFont}}`
- **Body Font:** `{{bodyFont}}`
- **Mono Font:** `{{monoFont}}`
- **Corner Radius:** `{{radius}}`

## 4. Layout and Scrim Protection
- **Stage 1 (Full-Bleed Kinetic Hero):** `min-height: 100vh` canvas pinned behind an adaptive dual-layer protective scrim (radial vignette around the text block + directional linear gradient using `{{bg}}`) so headline and paragraph contrast stays well above `7:1` on desktop, mobile, dark, and light themes.
- **Shader Instrument Bar:** Bottom-anchored control strip (`min-height: 44px` controls) exposing Field Mode (`Topographic`, `Interference`, `Meridian`), Density (`Sparse`, `Balanced`, `Dense`), live pointer telemetry, state indicator, and `Pause Motion`.
- **Stage 2 (Field Presets & Token Reactivity Strip):** Contrasting calm solid-surface section below the fold with interactive field presets and a live token reactivity matrix so `RHYTHM 2` is visibly fulfilled.

## 5. Component Contracts
- **Shader Instrument Bar:** Grounded `{{surface}}` bar with `1px solid {{border}}`, `44px` controls, `aria-pressed` mode and density switches, and a real static state indicator (filled dot when active, hollow ring when paused).
- **Primary CTA (`Inspect Canvas Spec`):** Solid `{{accent}}` fill with high-contrast `{{accentInk}}` text (`>= 4.5:1`), opening an expandable **Technical Spec Drawer** displaying live CSS token readouts and a working `Copy Token Spec` button.
- **Secondary Action (`Send Impulse`):** Solid `{{surface}}` fill with `1px solid {{border}}`, dispatching a radial velocity shockwave through the active lightfield.

## 6. Agent Verification Checklist
- Confirm `{{accentInk}}` on `{{accent}}` and `{{accent}}` on both `{{bg}}` and `{{surface}}` exceed `4.5:1` WCAG AA in both dark primary and light inverted polarities.
- Confirm `Pause Motion` halts `requestAnimationFrame`, updates `aria-pressed`, and switches the state indicator to static paused.
- Confirm `prefers-reduced-motion: reduce` renders a single crisp topographic frame on load without looping.
- Confirm `Inspect Canvas Spec` opens/closes the Technical Spec Drawer (including `Escape`) and `Copy Token Spec` announces confirmation via `aria-live`.
- Confirm all 3 field modes (`Topographic`, `Interference`, `Meridian`), 3 density presets, and below-the-fold Field Presets update the canvas live and re-tint dynamically on `TASTEFILE_REMIX`.
- Confirm zero horizontal scroll at `390px` viewport width and `44px` minimum tap targets.
