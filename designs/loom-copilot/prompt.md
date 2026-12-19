Build the {{brand}} dark engineering copilot workspace using the Loom Copilot design system.

### Direction
- Dial: ENERGY 2 / RHYTHM 2 / MOTION 2
- Aesthetic: Focused warm graphite dark workspace (`{{bg}}` obsidian-graphite canvas, `{{surface}}` charcoal panels, `{{ink}}` warm alabaster text, `{{accent}}` restrained warm amber focal accent, `1px solid {{border}}` hairlines). Zero purple-blue gradients, zero glowing orbs, zero sparkle icons.
- Fonts: `{{displayFont}}` and `{{bodyFont}}` for workspace chrome, thread titles, and explanations; `{{monoFont}}` for tool-call traces, file paths, unified code diffs, and copyable code blocks.
- Corner radius: `{{radius}}`.

### Workspace Panes & Interactions
1. **Left Thread Sidebar (`248px`, slide-over drawer below `860px`):** `{{brand}}` header, `New Thread` action, and 3 clickable engineering threads (`Auth middleware race condition`, `Postgres connection pool tuning`, `Design token contrast audit`) that load distinct conversations, code blocks, and context diffs.
2. **Center Conversation Workspace:**
   - Top thread bar with mobile menu trigger, semantic `<h1>` active thread title, branch/model mono tag, and an `Inspector` toggle button showing or hiding the right Context/Diff pane.
   - Scrollable message stream (`72ch` measure) displaying user prompts, expandable mono tool-trace disclosures (`read_file`, `run_tests`, `diff_check`), grounded prose answers, and a copyable code block (`navigator.clipboard` + `execCommand` fallback).
   - Docked bottom **Prompt Composer** with quick engineering follow-up chips and a working form that appends the user's message plus a structured simulated grounded tool-trace response.
3. **Right Context & Diff Inspector (`340px`, toggleable on desktop, slide-over below `1120px`):** Tabbed switcher between **Unified Diff** (syntax-free polarity-adaptive `+`/`-` lines) and **Context Files** (attached file list with line counts and token budget).

### Rules
- Keep every control functional (thread switcher, new thread reset, composer submission appending grounded responses, expandable tool traces, copy code with fallback, and toggleable Context/Diff inspector).
- Maintain WCAG AA (`>= 4.5:1`) contrast across both dark and light polarities, `44px` mobile tap targets, zero horizontal overflow at `390px`, and `prefers-reduced-motion`.
