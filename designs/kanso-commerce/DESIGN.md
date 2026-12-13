# DESIGN.md: {{brand}} (Kanso Object Storefront)

Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

## 1. Visual Thesis
{{brand}} feels like a printed Japanese-Scandinavian object catalog brought to the browser: warm raw linen (`{{bg}}`), crisp gallery cards (`{{surface}}`), deep charcoal ink (`{{ink}}`), and kiln-fired terracotta (`{{accent}}`). Product gallery plates use dimensional architectural SVG silhouettes with cast ground shadows, dimension callout ticks, and live surface-finish recoloring rather than generic stock cutouts or noisy promotional banners.

### Typography Rationale
- **Display (`{{displayFont}}`):** Optical-size editorial serif that gives furniture titles and lookbook leads printed-monograph poise without feeling stiff.
- **Body (`{{bodyFont}}`):** Warm neo-grotesque sans with open counters that balances serif headlines and keeps care notes and form labels friendly and legible.
- **Mono (`{{monoFont}}`):** Clean geometric monospace with tabular numerals for centimeter dimensions, edition indices, and bag subtotals.

## 2. Anti-Patterns
- Never put flashing countdown timers, red "50% OFF" starbursts, or fake "12 people viewing this now" popups.
- Never force identical uniform 3-column card grids when `RHYTHM 3` and editorial hierarchy call for mixed proportions.
- Never hide category filter tabs on mobile viewports or ship sub-44px circular finish swatches without 44px touch wrappers.
- Never ship a stub checkout button or duplicate line items in the Bag Drawer instead of grouping `(id, finish)` quantities.
- Never omit a semantic `<footer>` landmark or focus restoration when closing the Bag Drawer.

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
Three distinct structural sections fulfill `RHYTHM 3`:
- **Asymmetric Editorial Lookbook Lead:** Large finish-reactive gallery plate on the left paired with edition metadata, `<h1>` display title, finish selector, and direct `Add to Bag` on the right.
- **Mixed-Proportion Object Index:** Persistent underline category filter bar (`All`, `Seating`, `Lighting`, `Objects`) accessible on both desktop and mobile, followed by a varied gallery grid where the featured edition spans two columns alongside compact object plates.
- **Tactile Materials & Craft Provenance Band:** Full-width surface-contrasted editorial band detailing timber, stoneware, and brushed metal finishes with interactive care notes, followed by a clean `<footer>`.

## 5. Component Contracts
- **Finish-Reactive Gallery Plate:** Layered architectural SVG object illustration with cast shadow and dimension ticks whose material fill dynamically updates when the user selects a finish swatch.
- **Accessible Finish Swatch:** Visual `20px` circular sample centered inside a `44px x 44px` interactive button with active terracotta ring, `aria-pressed`, and descriptive `aria-label`.
- **Slide-Over Bag Drawer & Inline Order Summary:** Smooth `MOTION 2` CSS slide-in drawer (`role="dialog"`, `aria-modal="true"`, `Escape` and backdrop close, focus return) with deduplicated `(id, finish)` rows, `44px` `-`/`+` quantity controls, live tabular subtotal, and a working inline Order Summary reservation step with validation and confirmation.

## 6. Agent Verification Checklist
- Confirm category filter tabs remain visible and usable on `390px` mobile screens with zero horizontal page overflow.
- Confirm clicking finish swatches recolors the object SVG plate immediately and updates the selected finish label.
- Confirm adding the same `(id, finish)` increments quantity cleanly, `-`/`+` buttons update subtotal, and the inline Order Summary validates inputs and confirms cleanly.
- Confirm WCAG AA contrast (`>= 4.5:1`) in both warm light primary and inverted dark remix modes.
- Confirm `<footer>` landmark, single `<h1>`, `44px` minimum touch targets, `prefers-reduced-motion` support, and zero em dashes.
