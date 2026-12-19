Build only the **Filterable Essay & Project Index** section for {{brand}}.
- Place a `role="tablist"` topic filter bar (`All`, `Essays`, `Case Studies`, `Notes`) with `44px` minimum height and live entry counts above a full-width hairline ledger (`1px solid {{border}}` horizontal rules, zero stacked card shadows).
- Each row renders a mono issue/date coordinate (`{{monoFont}}`), display serif title (`{{displayFont}}`), short synopsis (`{{muted}}`), topic label, and accessible `<button>` trigger opening the full article in the Reader Drawer.
- Include a clean empty state if a filter yields zero rows, and collapse metadata columns cleanly below `840px` without horizontal overflow at `390px`.
