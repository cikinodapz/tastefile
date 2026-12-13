# DESIGN.md: {{brand}} (Atelier Mono System)

## 1. Visual Thesis
{{brand}} uses a tactile Swiss editorial language built on archival warm paper (`{{bg}}`), deep charcoal ink (`{{ink}}`), and a restrained vermilion accent (`{{accent}}`). Authority comes from typographic scale contrast between display serif headlines and crisp 1px horizontal rules, never from floating drop shadows or colorful background blobs.

## 2. Anti-Patterns
- Never introduce purple-blue gradients, frosted glass panels, or glowing borders.
- Never place equal 3-column feature cards with circular icons directly beneath the hero.
- Never use capsule eyebrow pills with pulsing status dots above headlines.
- Never apply border radius larger than `{{radius}}` to editorial containers.
- Never use em dashes in UI copy; use commas, periods, or colons.

## 3. Design Tokens
- **Canvas:** `{{bg}}`
- **Surface:** `{{surface}}`
- **Primary Ink:** `{{ink}}`
- **Muted Ink:** `{{muted}}`
- **Accent:** `{{accent}}` (text on accent: `{{accentInk}}`)
- **Hairline Border:** `{{border}}`
- **Display Font:** `{{displayFont}}`
- **Body Font:** `{{bodyFont}}`
- **Mono Font:** `{{monoFont}}`
- **Corner Radius:** `{{radius}}`

## 4. Layout and Rhythm
- Max container width: `1240px` with `clamp(20px, 4vw, 48px)` horizontal padding.
- Hero uses an asymmetric 12-column grid (8 columns headline + 4 columns manifesto note and primary CTA).
- Alternate open whitespace sections with full-width hairline index tables so no two adjacent sections repeat the same composition.
- Mobile (`<768px`) collapses cleanly to a single column with minimum 44px tap targets and zero horizontal overflow.

## 5. Component Contracts
- **Primary Button:** Solid `{{accent}}` fill with `{{accentInk}}` text, `{{radius}}` corners, `12px 22px` padding, sharp hover darkening, visible `2px` focus outline.
- **Secondary Button:** Transparent fill, `1px solid {{ink}}`, shifts to `{{surface}}` on hover.
- **Index Rows:** Full-width interactive `<button>` rows separated by `1px solid {{border}}`, displaying index number in mono, title in serif, and expandable brief on click.
- **Navigation:** Single-row sticky bar with brand wordmark left, 3 real anchor links center, and one direct inquiry button right.

## 6. Agent Verification Checklist
- Confirm `{{ink}}` on `{{bg}}` and `{{accentInk}}` on `{{accent}}` meet WCAG AA (`>= 4.5:1`).
- Confirm all interactive index rows open and close via click and keyboard (`Enter`/`Space`).
- Confirm zero horizontal scroll at `390px` viewport width.
- Confirm only one `<h1>` exists on the page and heading levels do not skip.
- Confirm `prefers-reduced-motion: reduce` disables entrance animations.
