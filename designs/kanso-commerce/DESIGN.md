# DESIGN.md: {{brand}} (Kanso Tactile Commerce System)

## 1. Visual Thesis
Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

{{brand}} brings the calm restraint of a printed object catalog to digital commerce: quiet tactile ground (`{{bg}}`), crisp gallery cards (`{{surface}}`), high-contrast ink (`{{ink}}`), understated muted ink (`{{muted}}`), and a focused accent (`{{accent}}` with `{{accentInk}}` text). Products and editorial photography or illustrations receive generous breathing room, framed cleanly by `1px solid {{border}}` hairlines and `{{radius}}` corners rather than urgent promotional starbursts, floating drop shadows, or cluttered badge stacks.

### Typography Roles
- **Display (`{{displayFont}}`):** Optical-size editorial voice that gives product titles, collection headings, and lookbook leads composed monograph poise.
- **Body (`{{bodyFont}}`):** Calm humanist sans with open counters for product descriptions, specifications, care notes, and checkout forms.
- **Mono (`{{monoFont}}`):** Geometric monospace with `tabular-nums` for prices, physical dimensions, SKU codes, quantities, and cart subtotals.

## 2. Anti-Patterns
- Never add flashing countdown timers, loud discount starbursts, or fake social-proof urgency popups.
- Never force monotonous identical 3-column grids across every band when `RHYTHM 3` calls for asymmetric editorial proportions.
- Never hide category or collection filter tabs on mobile viewports.
- Never ship sub-44px circular variant swatches without `44px x 44px` accessible touch wrappers.
- Never duplicate identical `(product, variant)` line items in a cart drawer instead of incrementing quantity cleanly, and never leave checkout/reservation triggers as dead stubs.
- Never omit a semantic `<footer>` landmark or fail to restore focus when closing a slide-over drawer.
- Never use em dashes in UI copy or product metadata; use commas, periods, or colons.

## 3. Design Tokens
- **Canvas (`--tf-bg`):** `{{bg}}`
- **Gallery Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Focal Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, minimum `4.5:1` WCAG AA)
- **Hairline Border (`--tf-border`):** `{{border}}`
- **Semantic Status:** Derive polarity-adaptive `success` (in-stock/confirmed), `warning` (low-stock), and `danger` (out-of-stock/validation error) colors against `{{bg}}` and `{{surface}}` at `>= 4.5:1` WCAG AA.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}`
- **Mono Font (`--tf-font-mono`):** `{{monoFont}}`
- **Corner Radius (`--tf-radius`):** `{{radius}}`
- **Container Max Width:** `1240px`
- **Motion Curve:** `280ms cubic-bezier(0.22, 1, 0.36, 1)` (smooth, tactile drawer and filter transitions under `MOTION 2`)

## 4. Layout and Catalog Rhythm
- **Container & Gutters:** Max width `1240px` with `clamp(20px, 4vw, 48px)` horizontal padding and a 12-column editorial grid with `24px` desktop gutters.
- **Spacing Scale:** Generous gallery whitespace on an `8px` scale (`8px`, `16px`, `24px`, `32px`, `48px`, `72px`, `96px`). Let product plates and typography breathe rather than packing extra text blocks into tight margins.
- **Surface Hierarchy:** Ground the storefront in `{{bg}}`, present product frames, interactive filter bars, inputs, and cart drawers in `{{surface}}`, and separate regions with `1px solid {{border}}` hairlines.
- **Rhythm Alternation (`RHYTHM 3`):** Combine an asymmetric featured product lead, a persistent underline filter bar over a mixed-proportion catalog grid (for example, a 2-column featured item paired with compact single-column cards), and a surface-contrasted editorial provenance or specifications band above a clean `<footer>`.
- **Responsive Behavior:** Collapse grids smoothly to 2 columns on tablet and 1 column below `768px`, keep category filter controls accessible and scrollable without causing page overflow, and verify zero horizontal page scroll at `390px`.

## 5. Component Contracts
- **Buttons (Action Hierarchy):**
  - *Primary (Add to Cart / Submit):* Solid `{{accent}}` fill with `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` corners, minimum `44px` height, smooth `280ms` hover darkening.
  - *Secondary:* `{{surface}}` or transparent fill with `1px solid {{border}}` and `{{ink}}` text, shifting border to `{{ink}}` on hover, minimum `44px` height.
  - *Ghost:* Borderless utility control (for example, quantity steppers or remove links) with `44px` touch targets and clear hover state.
  - *Destructive:* Polarity-adaptive danger styling paired with clear text (such as "Remove item") rather than an ambiguous icon alone.
- **Variant & Finish Swatches:** Center a crisp visual swatch (`18px`-`22px`) inside a `44px x 44px` `<button>` touch target with `aria-pressed`, a descriptive `aria-label`, and a clear active ring in `{{accent}}`. Selecting a swatch updates both the product visual and active variant label immediately.
- **Form Inputs & Validation:** Every checkout, shipping, or inquiry field pairs a visible `<label>` with a `{{surface}}` input (`1px solid {{border}}`, `{{radius}}`, minimum `44px` height). Validation errors appear inline with `aria-invalid="true"`, `aria-describedby`, and polarity-adaptive danger ink.
- **Cards, Product Plates & Specification Lists:** Product plates use `{{surface}}` framing, `1px solid {{border}}`, consistent aspect ratios, crisp `{{displayFont}}` titles, and `{{monoFont}}` tabular pricing. Specification tables use clean hairline rows with right-aligned tabular figures.
- **Slide-Over Cart Drawer & Modals:** Implement `role="dialog"`, `aria-modal="true"`, backdrop click and `Escape` dismissal, focus trapping while open, and focus return to the invoking trigger. Deduplicate `(id, variant)` items cleanly, provide `44px` `-`/`+` quantity controls, update tabular subtotals live, and announce cart updates via `aria-live="polite"`.
- **Empty, Loading & Error States:** Empty cart or filter states explain the state clearly and link back to the catalog or filter reset; loading states display calm proportional card skeletons; submission or network errors preserve entered form values and offer immediate retry.
- **Focus Rings & Reduced Motion:** Render a visible `2px` `:focus-visible` outline (`outline-offset: 2px`) in `{{accent}}` on every control. Under `@media (prefers-reduced-motion: reduce)`, disable drawer slide motion and image transitions while preserving instant visual updates.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` on both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}`, meet WCAG AA (`>= 4.5:1`) in both default and inverted polarities.
- Confirm category filter controls remain accessible on `390px` viewports with zero horizontal page overflow.
- Confirm variant swatches use `44px x 44px` touch targets, `aria-pressed`, and descriptive `aria-label` attributes, updating selected visuals and labels cleanly.
- Confirm cart/bag drawers deduplicate matching `(id, variant)` items, support keyboard navigation and `Escape` + focus return, and validate checkout/reservation inputs cleanly.
- Confirm zero em dashes exist anywhere in UI copy, product labels, or generated markdown.
- Confirm semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), single `<h1>`, non-skipping heading levels, strict token compliance, and `@media (prefers-reduced-motion: reduce)` support.
