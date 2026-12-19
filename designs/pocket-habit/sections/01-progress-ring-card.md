Build only the **Daily Progress Ring & Summary Plate** component for {{brand}}.
- Render a framed `{{surface}}` card (`1px solid {{border}}`, `{{radius}}` corners) on the `{{bg}}` canvas containing an inline SVG completion ring (`stroke-dashoffset` animated over `240ms`), a live `{{displayFont}}` percentage headline, and a `{{monoFont}}` `tabular-nums` completed count (`X / Y done`).
- Include a synchronized linear progress bar (`role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`) filled with `{{accent}}` and a compact 7-day consistency strip whose current-day dot reflects live completion.
- Ensure all text tokens meet WCAG AA (`>= 4.5:1`) in both default and inverted polarities, and disable ring transitions under `@media (prefers-reduced-motion: reduce)`.
