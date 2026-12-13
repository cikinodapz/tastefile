Build only the **FOLIO 02 Interactive Practice Index** section for {{brand}}.
- Include discipline filter tabs (`All`, `Direction`, `Engineering`, `Systems`) with `role="tablist"`, `aria-selected`, and `44px` minimum height.
- Render 4 full-width expandable rows separated by `1px solid {{border}}` with a subtle accent hover hairline sweep.
- Each row is a native `<button>` with `aria-expanded`: left mono index (`01`..`04`), center display title (`{{displayFont}}`), right duration tag and `+`/`-` indicator.
- Clicking a row reveals a 2-column detail panel (deliverables + scope summary + direct button to open the Inquiry Sheet for that scope) using smooth CSS `grid-template-rows: 0fr -> 1fr` expansion respecting `prefers-reduced-motion`.
