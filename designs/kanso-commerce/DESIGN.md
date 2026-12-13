# DESIGN.md: {{brand}} (Kanso Object Storefront)

## 1. Visual Thesis
{{brand}} feels like a printed Japanese-Scandinavian object catalog brought to the browser: warm raw linen (`{{bg}}`), crisp gallery cards (`{{surface}}`), deep charcoal ink (`{{ink}}`), and kiln-fired terracotta (`{{accent}}`). Product photography placeholders use honest architectural proportions and tactile material swatches rather than noisy promotional sale banners.

## 2. Anti-Patterns
- Never put flashing countdown timers, red "50% OFF" starbursts, or fake "12 people viewing this now" popups.
- Never force identical square grids for both editorial lookbook leads and compact catalog objects.
- Never ship a Bag icon button that does not actually open a working cart drawer with quantity/remove controls.
- Never hide product dimensions or material finishes behind tiny low-contrast text.

## 3. Design Tokens
- **Canvas:** `{{bg}}`
- **Gallery Surface:** `{{surface}}`
- **Primary Ink:** `{{ink}}`
- **Muted Ink:** `{{muted}}`
- **Terracotta Accent:** `{{accent}}` (text on accent: `{{accentInk}}`)
- **Hairline Border:** `{{border}}`
- **Display Font:** `{{displayFont}}`
- **Body Font:** `{{bodyFont}}`
- **Mono Font:** `{{monoFont}}`
- **Corner Radius:** `{{radius}}`

## 4. Layout and Catalog Rhythm
- Editorial split header with brand wordmark, live category filter links (`All`, `Seating`, `Lighting`, `Objects`), and an interactive `Bag (N)` button.
- Asymmetric 2-column feature piece at top followed by a calm responsive catalog grid with finish swatches and direct `Add to Bag` controls.
- Slide-over Bag Drawer on the right (`Escape` to close) with live subtotal calculation and an honest empty state.

## 5. Component Contracts
- **Finish Swatch:** Circular `20px` material sample with crisp active ring and accessible `aria-label` naming the finish.
- **Bag Drawer:** Dialog role with focus management, add/remove item controls, and live tabular subtotal.
- **Primary CTA:** Solid `{{accent}}` fill with `{{accentInk}}` text and `{{radius}}` corners.

## 6. Agent Verification Checklist
- Confirm filtering by `Seating`, `Lighting`, and `Objects` updates the catalog grid immediately.
- Confirm adding and removing items updates both the navbar `Bag (N)` count and the drawer subtotal.
- Confirm pressing `Escape` closes the Bag Drawer cleanly.
- Confirm WCAG AA contrast across all text and swatches.
- Confirm zero horizontal overflow on `390px` mobile screens.
