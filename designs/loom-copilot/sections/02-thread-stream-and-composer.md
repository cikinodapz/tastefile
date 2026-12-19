Build only the **Grounded Message Stream, Tool Traces & Docked Composer** for {{brand}}.
- Constrain message flow to `72ch` inside the center column. Render user messages in crisp `{{surface}}` cards with `1px solid {{border}}` and assistant turns with collapsible `{{monoFont}}` tool-trace blocks (`<button aria-expanded>`), concise technical prose, and a copyable code block (`navigator.clipboard` + `execCommand` fallback).
- Dock the prompt composer at the bottom with a `<textarea>` (`Enter` sends, `Shift+Enter` adds a newline), quick follow-up chips, and a solid `{{accent}}` submit button (`{{accentInk}}` text).
- Submitting a prompt appends the user turn and a structured grounded response with a live tool-trace entry and announces completion via `aria-live="polite"`.
