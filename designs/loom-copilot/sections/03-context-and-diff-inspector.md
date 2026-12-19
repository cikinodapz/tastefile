Build only the **Toggleable Context & Unified Diff Inspector** for {{brand}}.
- Render a `340px` right-hand inspector pane on `{{surface}}` with `1px solid {{border}}` left hairline, collapsible on desktop via a header toggle button and opening as a slide-over `role="dialog"` sheet below `1120px`.
- Include a `role="tablist"` switcher between **Diff** (showing file header and `+`/`-` unified diff rows with polarity-adaptive WCAG AA tints in `{{monoFont}}`) and **Context** (listing indexed repository files, line ranges, and `tabular-nums` token counts).
- Ensure diff code scrolls horizontally inside its own container without overflowing a `390px` viewport.
