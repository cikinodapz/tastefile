# DESIGN.md: {{brand}} (Prism Drift Hero & Shader)

## 1. Visual Thesis
{{brand}} pairs a zero-dependency HTML5 Canvas lightfield ribbon shader with bold geometric display type (`{{displayFont}}`). Unlike blurred purple orbs, the field is a crisp topographic contour wave that responds smoothly to cursor coordinates and derives its color directly from `{{accent}}`.

## 2. Anti-Patterns
- Never ship a Three.js bundle just for an ambient wave hero when lightweight 2D Canvas runs at 60fps with zero dependencies.
- Never run continuous canvas animation without a visible `Pause Motion` toggle and `prefers-reduced-motion: reduce` fallback.
- Never place low-contrast white text over bright shader peaks without a protective dark contrast scrim.
- Never use glowing capsule pills above the headline.

## 3. Design Tokens
- **Canvas:** `{{bg}}`
- **Surface:** `{{surface}}`
- **Primary Ink:** `{{ink}}`
- **Muted Ink:** `{{muted}}`
- **Shader & CTA Accent:** `{{accent}}` (text on accent: `{{accentInk}}`)
- **Border:** `{{border}}`
- **Display Font:** `{{displayFont}}`
- **Body Font:** `{{bodyFont}}`
- **Mono Font:** `{{monoFont}}`
- **Corner Radius:** `{{radius}}`

## 4. Layout and Scrim Protection
- Full-bleed viewport stage (`min-height: 100vh`) with canvas pinned behind a subtle radial vignette so headline legibility stays above `10:1` across every frame.
- Bottom control deck lets users adjust wave density (`Sparse` / `Balanced` / `Dense`) and pause/resume animation cleanly.

## 5. Component Contracts
- **Shader Control Bar:** Minimal `1px solid {{border}}` strip anchored cleanly at the bottom of the hero, containing working density switches and an accessible `Pause Motion` button.
- **Primary CTA:** Solid `{{accent}}` fill with `{{accentInk}}` text and `{{radius}}` corners.
- **Secondary Action:** Solid `{{surface}}` fill with `1px solid {{border}}` so it remains legible over moving lines.

## 6. Agent Verification Checklist
- Confirm `Pause Motion` immediately halts `requestAnimationFrame` and updates `aria-pressed`.
- Confirm `prefers-reduced-motion: reduce` renders a single static contour frame on load.
- Confirm accent color remix dynamically re-tints the canvas contour field.
- Confirm headline and buttons maintain `>= 4.5:1` contrast over all areas of the canvas.
- Confirm no horizontal scroll at `390px` viewport width.
