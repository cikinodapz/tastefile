Build the {{brand}} editorial studio landing page using the Atelier Mono design system.

### Direction
- Dial: ENERGY 2 / RHYTHM 3 / MOTION 2
- Aesthetic: Warm archival paper Swiss editorial (`{{bg}}` canvas with subtle `0.035` SVG paper grain, `{{ink}}` typography, `{{accent}}` focal accent, `1px solid {{border}}` hairlines, folio numbering `FOLIO 01` to `FOLIO 04`).
- Fonts: `{{displayFont}}` for display headlines and index titles, `{{bodyFont}}` for body copy, `{{monoFont}}` for folio coordinates, grid ratios, and token labels.
- Corner radius: `{{radius}}`.

### Page Sections
1. **Sticky Header & Mobile Drawer:** Brand wordmark `{{brand}}`, three real section links (`Specimen`, `Practice`, `Engagements`), a `Book Scope Call` CTA opening the Inquiry Sheet, and a `44px` mobile menu trigger opening a slide-over navigation drawer below `820px`.
2. **FOLIO 01 Asymmetric Hero Spread:** Left column serif display headline with italicized accent word, concise studio statement, and two actions; right column interactive Type and Grid Specimen Plate featuring a toggleable 12-column editorial grid overlay, optical-size switcher (`Display` / `Editorial` / `Caption`), and live CSS token readouts.
3. **FOLIO 02 Interactive Practice Index:** Discipline filter tabs (`All`, `Direction`, `Engineering`, `Systems`) above 4 expandable hairline rows using smooth CSS grid-row expansion (`0fr -> 1fr`) and hover hairline sweep. Each expanded panel includes deliverables and a direct button to open the Inquiry Sheet pre-filled with that scope.
4. **FOLIO 03 Editorial Principles:** Contrasting asymmetric typographic band pairing a concise craft statement with 3 numbered studio rules in a borderless register (no uniform card grid).
5. **FOLIO 04 Engagement Formats:** Two-column hairline comparison (`Focused Launch Sprint` vs `Embedded Design Partner`) with buttons that open the slide-over Inquiry Sheet pre-selected to the chosen format.
6. **Slide-Over Inquiry Sheet (`role="dialog"`):** Real accessible form drawer with scope selector, visible labels, honest placeholders (`Your Name`, `name@studio.com`), client-side validation, confirmation state, Escape/backdrop close, and focus return.
7. **Colophon Footer:** Compact semantic `<footer>` with brand wordmark, working `mailto:` link, and direct Inquiry Sheet trigger.

### Rules
- Keep every interactive element functional (specimen controls, filter tabs, accordion rows, inquiry dialog, mobile menu).
- Respect WCAG AA contrast across both light and dark polarities, keyboard navigation, `44px` tap targets, staggered `MOTION 2` reveals, and `prefers-reduced-motion`.
