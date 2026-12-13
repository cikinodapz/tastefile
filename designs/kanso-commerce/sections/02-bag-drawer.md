Build only the **Accessible Slide-Over Bag Drawer & Inline Order Summary** for {{brand}}.
- Anchored right (`max-width: 400px`, `100%` width on mobile), `role="dialog"`, `aria-modal="true"`, smooth CSS slide-in transition (`MOTION 2`, instant under `prefers-reduced-motion`), closable via Close button, backdrop click, or `Escape` key with focus return to trigger.
- Deduplicates added items by `(id, finish)` with `44px` `-`/`+` quantity controls, `Remove` button, tabular subtotal, and an honest empty state directing the user back to the catalog.
- Includes a working inline **Order Summary Step** with visible `<label>`s, honest placeholders (`Your Name`, `name@example.com`, `City, Country`), client-side validation, and confirmation view.
