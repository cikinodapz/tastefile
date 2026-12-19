Build only the **Interactive API Parameter Reference & Callout Accordions** for {{brand}}.
- Render a structured parameter list separated by `1px solid {{border}}` hairlines displaying `{{monoFont}}` parameter name, type badge, required/optional pill, and description.
- Add interactive parameter toggle switches (`aria-pressed`) for optional API parameters that dynamically update the live request snippet and simulated JSON response preview.
- Below the parameter reference, provide expandable technical callout accordions (`<button aria-expanded>`) with a `3px` semantic left border and smooth toggle behavior respecting `prefers-reduced-motion`.
