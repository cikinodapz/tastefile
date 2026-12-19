Build the {{brand}} technical documentation and API reference portal using the Codex Docs design system.

### Direction
- Dial: ENERGY 1 / RHYTHM 2 / MOTION 1
- Aesthetic: Crisp editorial reference manual (`{{bg}}` alabaster paper canvas, `{{surface}}` reading panels and code blocks, `{{ink}}` authoritative charcoal text, `{{accent}}` mineral technical accent, `1px solid {{border}}` architectural hairlines, strict `68ch` reading measure).
- Fonts: `{{displayFont}}` and `{{bodyFont}}` for headings, navigation, and prose; `{{monoFont}}` for code blocks, endpoints, CLI flags, and parameter types.
- Corner radius: `{{radius}}`.

### Page Architecture
1. **Sticky Documentation Header (`56px`):** Mobile navigation drawer trigger (`44px`), `{{brand}}` wordmark + mono version pill (`v2.4`), and an interactive live documentation search input (`/` keyboard shortcut) that filters sidebar sections in real time.
2. **Left Navigation Sidebar (`256px`, slide-over drawer below `960px`):** Grouped reference tree (`Getting Started`, `Core API`, `Security & Limits`) with live search filtering, active `2px` accent rule, and clickable page switching.
3. **Center Documentation Article (`68ch` measure):**
   - Breadcrumb trail, semantic `<h1>` title, concise overview, and an interactive **Tabbed Code Specimen** (`TypeScript`, `cURL`, `CLI`) with a working `Copy` button (`navigator.clipboard` + `execCommand` fallback).
   - Interactive **API Parameter Reference & Try-It Payload Builder** where toggling optional query/body parameters (`include_trace`, `strict_schema`, `region`) updates the live request preview and simulated response status cleanly.
   - Expandable **Callout Accordions** (`Rate Limit Headers`, `Idempotency Guarantees`, `Webhook Signature Verification`) using native `<button aria-expanded>` controls.
4. **Right "On This Page" Rail (`216px`, hidden below `1120px`):** Anchor outline highlighting the active section with quick scroll jump links.

### Rules
- Keep every control functional (mobile nav drawer, live sidebar search filter, code language tabs, copy code with fallback, parameter try-it toggles, and callout accordions).
- Enforce WCAG AA (`>= 4.5:1`) contrast across both light and dark polarities, `44px` mobile tap targets, zero horizontal page overflow at `390px`, and `prefers-reduced-motion`.
