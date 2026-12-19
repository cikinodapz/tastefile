# DESIGN.md: {{brand}} (Loom Copilot Workspace System)

## 1. Visual Thesis
Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

{{brand}} defines a focused, low-glare dark AI engineering workspace built around warm obsidian-graphite ground (`{{bg}}`), charcoal elevated thread and inspector surfaces (`{{surface}}`), warm alabaster primary ink (`{{ink}}`), calm stone muted ink (`{{muted}}`), and a restrained warm amber accent (`{{accent}}` paired with `{{accentInk}}` text). Rather than gimmicky purple-blue gradients or decorative sparkle icons, the interface earns developer trust through crisp `1px` structural borders (`{{border}}`), clear thread-versus-inspector hierarchy, verifiable tool-trace logs, and readable monospace code diffs.

### Typography Roles
- **Display (`{{displayFont}}`):** Sharp geometric-humanist sans with tight tracking (`-0.02em`) for active thread titles, workspace headers, and inspector pane titles.
- **Body (`{{bodyFont}}`):** Calm, open reading font optimized for multi-turn engineering explanations, prompt inputs, and structured synthesis across long working sessions.
- **Mono (`{{monoFont}}`):** Technical monospace (`font-variant-numeric: tabular-nums`) reserved for tool-call traces, file paths, unified code diffs, token metrics, and copyable code blocks.

## 2. Anti-Patterns
- Never use purple-blue AI gradients, neon outer glows, animated aurora backgrounds, floating orbs, or sparkle star icons.
- Never render assistant replies as indistinguishable chat bubbles without separating grounded tool traces, cited files, and code blocks from prose.
- Never hide the prompt composer behind vertical scrolling; keep the composer docked cleanly at the bottom of the active conversation column.
- Never let wide code blocks or unified diff lines push horizontal scroll onto the entire page at `390px`; isolate horizontal scrolling inside code and diff containers.
- Never trap users in a collapsed sidebar or inspector drawer on smaller viewports without accessible `44px` triggers, `Escape` close, and focus return.
- Never use em dashes in UI labels, thread titles, tool traces, or documentation; use commas, periods, or colons.

## 3. Design Tokens
- **Workspace Canvas (`--tf-bg`):** `{{bg}}`
- **Panel & Composer Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Focal Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, minimum `4.5:1` WCAG AA)
- **Structural Hairline (`--tf-border`):** `{{border}}`
- **Semantic Status & Diff Tones:** Derive polarity-adaptive `success` (diff additions / passing checks), `warning` (pending tools / caveats), and `danger` (diff deletions / failed checks) foregrounds and soft row tints against `{{bg}}` and `{{surface}}` so every trace pill and diff line exceeds `4.5:1` WCAG AA in both dark and light polarities.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}`
- **Mono Font (`--tf-font-mono`):** `{{monoFont}}`
- **Corner Radius (`--tf-radius`):** `{{radius}}`
- **Container Max Width:** `1440px`
- **Motion Curve:** `220ms cubic-bezier(0.22, 1, 0.36, 1)` (composed drawer slides and subtle message reveal choreography under `MOTION 2`)

## 4. Layout and 3-Pane Copilot Architecture
- **Desktop 3-Pane Workspace (`>= 1120px`):** `248px` left thread rail (`{{bg}}`) | `minmax(0, 1fr)` center conversation stream (`{{surface}}` composer and framed assistant artifacts over `{{bg}}`) | toggleable `340px` right Context and Diff Inspector (`{{surface}}`), cleanly separated by `1px solid {{border}}` hairlines within a `1440px` max frame.
- **Thread Reading Column:** Center message content within a `72ch` max-width column so multi-paragraph technical explanations remain effortless to scan on wide monitors.
- **Spacing Scale:** Apply a steady `4px`/`8px` spatial cadence (`8px` trace chip gaps, `14px`-`16px` message padding, `20px` turn separation, `12px`-`16px` docked composer inset).
- **Rhythm (`RHYTHM 2`):** Alternate crisp user prompt blocks, collapsible mono tool-execution traces, structured assistant prose, and framed copyable code blocks so every turn communicates reasoning state at a glance.
- **Responsive Breakpoints:** Below `1120px`, convert the right Context/Diff Inspector into a slide-over `role="dialog"` sheet triggered from the thread header. Below `860px`, convert the left thread sidebar into a slide-over navigation drawer with backdrop scrim, `Escape` dismissal, and focus return. Guarantee zero horizontal overflow at `390px`.

## 5. Component Contracts
- **Buttons (Action Hierarchy):**
  - *Primary:* Solid `{{accent}}` fill, `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` corners, minimum `36px` desktop / `44px` mobile height; reserved for sending prompts and confirming workspace actions.
  - *Secondary:* `{{surface}}` fill, `1px solid {{border}}`, `{{ink}}` text, subtle hover fill; used for inspector toggle, copy-code controls, and quick-prompt chips.
  - *Ghost:* Transparent button with `{{muted}}` label shifting to `{{ink}}` and subtle tonal fill on hover for thread list rows and utility toggles.
  - *Destructive:* Polarity-adaptive danger border and ink for clearing threads or discarding patches, always paired with explicit text.
- **Prompt Composer & Validation:** Docked `{{surface}}` container with `1px solid {{border}}` transitioning to `{{accent}}` on `:focus-within`, visible or `aria-label`-bound `<textarea>`, keyboard `Enter` submission (`Shift+Enter` newline), character/context indicator in `{{monoFont}}`, and inline empty-prompt feedback rather than silent failure.
- **Tool-Trace Blocks & Code Cards:** Tool traces render as compact expandable `<button aria-expanded>` cards in `{{monoFont}}` summarizing tool name, target path, and latency before revealing execution output. Code blocks include language label, horizontal scroll containment, and a working `Copy` button (`navigator.clipboard.writeText` + `document.execCommand("copy")` fallback).
- **Context & Diff Inspector:** Tabbed right pane (`Context` and `Diff`) displaying attached repository files, token budgets (`tabular-nums`), and unified `+`/`-` diff hunks using polarity-adaptive addition and deletion surface tints.
- **Drawers & Overlays:** Responsive left thread drawers and right inspector sheets implement `role="dialog"`, `aria-modal="true"`, backdrop click and `Escape` dismissal, and deterministic focus return.
- **Empty, Loading & Error States:** New threads display a calm scope prompt and focused engineering starter chips without fabricated conversation transcripts; pending tool traces show a quiet status row without flashing skeletons; failed tool calls identify the error and expose a retry control.
- **Focus Rings & Reduced Motion:** Every interactive element renders a `2px` `:focus-visible` outline (`outline-offset: 2px`) in `{{accent}}`. Under `@media (prefers-reduced-motion: reduce)`, disable message entrance motion and drawer slides while maintaining immediate state updates.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` against both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}` and all diff/trace badges, meet WCAG AA (`>= 4.5:1`) in both dark and light polarities.
- Confirm zero purple-blue gradients, zero glowing orbs, and zero sparkle icons appear anywhere in the UI.
- Confirm full keyboard operability: logical `Tab` order, `Enter` submit in composer, `Escape` closing responsive drawers with focus return, and visible `:focus-visible` rings.
- Confirm copy-code buttons use `navigator.clipboard.writeText` with an automatic `document.execCommand("copy")` fallback and live confirmation.
- Confirm all mobile interactive controls meet `44px x 44px` minimum tap targets and zero horizontal page overflow occurs at `390px`.
- Confirm zero em dashes exist anywhere in UI copy, thread titles, tool traces, or documentation.
- Confirm semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`), single `<h1>`, strict token compliance, and `@media (prefers-reduced-motion: reduce)` support.
