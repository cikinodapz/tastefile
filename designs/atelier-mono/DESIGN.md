# DESIGN.md: {{brand}} (Atelier Mono System)

## 1. Visual Thesis
Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

{{brand}} uses a tactile Swiss editorial language built on archival warm paper (`{{bg}}`), deep charcoal ink (`{{ink}}`), and a restrained vermilion accent (`{{accent}}`). Authority comes from typographic scale contrast between display serif headlines, a subtle archival paper grain overlay (`0.035` opacity SVG turbulence), folio numbering (`FOLIO 01` to `FOLIO 04`), and crisp 1px horizontal and vertical column guides, never from floating drop shadows or colorful background blobs.

Typography rationale: `Instrument Serif` carries the sharp vertical contrast of Swiss monograph display titling; `Plus Jakarta Sans` provides open, disciplined geometry for dense body paragraphs without competing with the serif; `IBM Plex Mono` anchors folio coordinates, grid ratios, and deliverable metadata with crisp tabular alignment.

## 2. Anti-Patterns
- Never introduce purple-blue gradients, frosted glass panels, or glowing borders.
- Never place equal 3-column feature cards with circular icons directly beneath the hero.
- Never use capsule eyebrow pills with pulsing status dots above headlines.
- Never apply border radius larger than `{{radius}}` to editorial containers.
- Never ship dead inquiry buttons or meta-toast stubs; every primary CTA opens a real accessible sheet.
- Never hide primary navigation on mobile without a working menu drawer trigger.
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
- **Motion Curve:** `cubic-bezier(0.22, 1, 0.36, 1)` (`280ms` transitions, staggered `90ms` entrance choreography)

## 4. Layout and Rhythm
- Max container width: `1240px` with `clamp(20px, 4vw, 48px)` horizontal padding and faint vertical Swiss column hairlines.
- **FOLIO 01 (Hero Spread):** Asymmetric 12-column spread pairing a 7-column serif headline and studio thesis with a 5-column interactive Type and Grid Specimen Plate (toggleable 12-column grid overlay and live optical-size preview).
- **FOLIO 02 (Practice Index):** Discipline filter tabs above full-width expandable hairline rows using smooth CSS grid-row expansion (`0fr` to `1fr`).
- **FOLIO 03 (Editorial Principles):** Contrasting borderless typographic band with asymmetric left statement and compact numbered rules so consecutive sections never repeat the same layout (earning `RHYTHM 3`).
- **FOLIO 04 (Engagement Formats):** Two-column hairline comparison (`Focused Launch Sprint` vs `Embedded Design Partner`) wired directly to the slide-over Inquiry Sheet.
- Mobile (`<820px`) collapses cleanly to a single column with a working slide-over navigation drawer, minimum `44px` tap targets, and zero horizontal overflow.

## 5. Component Contracts
- **Primary Button:** Solid `{{accent}}` fill with `{{accentInk}}` text, `{{radius}}` corners, minimum `44px` height, crisp hover darkening, visible `2px` focus outline.
- **Secondary Button:** Transparent fill, `1px solid {{border}}` shifting to `{{ink}}` and `{{surface}}` on hover, minimum `44px` height.
- **Specimen Plate:** Framed `{{surface}}` showcase card with `1px solid {{border}}`, live toggle for a 12-column grid overlay (`aria-pressed`), optical-size switcher (`Display`, `Editorial`, `Caption`), and dynamic CSS token readouts.
- **Index Rows:** Full-width interactive `<button>` rows separated by `1px solid {{border}}` with a hover accent hairline sweep, mono index, serif title, and smooth `0fr -> 1fr` CSS grid panel reveal.
- **Inquiry Sheet (`role="dialog"`):** Slide-over form drawer pre-selectable by engagement or practice row, featuring visible labels, honest placeholders (`Your Name`, `name@studio.com`), client-side validation errors, confirmation state, Escape/backdrop close, and focus return.
- **Navigation & Mobile Drawer:** Single-row sticky bar with brand wordmark left, 3 real anchor links center, primary inquiry CTA right, and a `44px` mobile menu button opening an accessible drawer below `820px`.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` on both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}`, meet WCAG AA (`>= 4.5:1`) in original and inverted polarities.
- Confirm the Specimen Plate grid overlay toggle and optical-size buttons update the plate cleanly.
- Confirm Practice Index filter tabs and expandable rows animate smoothly via click and keyboard (`Enter`/`Space`).
- Confirm Inquiry Sheet validates missing inputs, submits into a confirmation state, closes on `Escape` or backdrop click, and returns focus to its trigger.
- Confirm mobile drawer opens/closes cleanly with zero horizontal scroll at `390px` viewport width and `44px` minimum tap targets.
- Confirm only one `<h1>` exists, heading levels do not skip, and `prefers-reduced-motion: reduce` disables entrance animations.
