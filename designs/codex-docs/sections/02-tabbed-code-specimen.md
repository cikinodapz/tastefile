Build only the **Tabbed Code Specimen with Copy Fallback** for {{brand}}.
- Frame the code block in `{{surface}}` with `1px solid {{border}}` and `{{radius}}` corners inside the `68ch` article flow.
- Header bar includes a `role="tablist"` switcher (`TypeScript`, `cURL`, `CLI`) with `aria-selected` and an active `{{accent}}` bottom underline, paired with a right-aligned `Copy` button.
- Clicking `Copy` writes the active snippet via `navigator.clipboard.writeText` with an automatic `document.execCommand("copy")` fallback, updating button text to `Copied` and announcing via `aria-live="polite"`.
- Render code in `{{monoFont}}` with `overflow-x: auto` so long lines never cause viewport overflow at `390px`.
