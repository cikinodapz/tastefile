Build the {{brand}} editorial blog and independent portfolio using the Monograph Press design system.

### Direction
- Dial: ENERGY 2 / RHYTHM 3 / MOTION 1
- Aesthetic: Quiet literary editorial (`{{bg}}` archival cream paper canvas, `{{surface}}` cotton reading plates, `{{ink}}` deep press ink, `{{muted}}` warm umber metadata, `{{accent}}` restrained burgundy focal ink, `1px solid {{border}}` bookplate rules, crisp `{{radius}}` edges).
- Fonts: `{{displayFont}}` for headlines, essay titles, and long-form reading copy; `{{bodyFont}}` for navigation, synopses, and UI controls; `{{monoFont}}` for issue numbers, publication dates, and reading times.

### Page Sections
1. **Masthead Header & Mobile Drawer:** Issue number stamp, publication wordmark `{{brand}}`, section links (`Index`, `Editions`, `Dispatches`), direct `Read Lead` or `Subscribe` action, and a `44px` mobile menu drawer below `840px`.
2. **Asymmetric Lead Feature Spread:** Left wide editorial column presenting the featured essay `<h1>`, concise deck, mono issue/date/read-time stamp, and primary `Read Essay` trigger; right narrower `{{surface}}` Current Issue Plate listing quick-jump entries.
3. **Interactive Essay & Project Index:** Topic filter tabs (`All`, `Essays`, `Case Studies`, `Notes`) with live counts above a hairline editorial ledger where every row opens the corresponding full piece inside the Reader Drawer.
4. **Selected Monograph Editions (Portfolio Band):** Contrasting asymmetric two-column showcase highlighting independent case studies without repeating the index table structure, each opening its full write-up in the Reader Drawer.
5. **Dispatches (Newsletter Subscription Band):** Honest, distraction-free subscription box with visible `<label>`, real email validation (`aria-invalid` and inline error text), and clean confirmation state (zero fake subscriber metrics or invented testimonials).
6. **Full-Article Reader Drawer (`role="dialog"`):** Slide-over reading plate (`max-width: 720px`) displaying full structured essays and case studies, working `S / M / L` reading font-size toggle (`aria-pressed`), previous/next entry links, `Escape` and backdrop close, and focus return.
7. **Colophon Footer:** Semantic `<footer>` with publication mark, anchor links, and quiet archival colophon.

### Rules
- Keep every filter tab, index row, reader drawer, font-size toggle, and newsletter validator 100% interactive with zero external JS dependencies.
- Maintain WCAG AA contrast in both light and dark polarities, `44px` mobile tap targets, zero horizontal overflow at `390px`, zero em dashes, and full `prefers-reduced-motion` compliance.
