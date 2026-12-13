# DESIGN.md: {{brand}} (Forge CLI Industrial System)

Dial: ENERGY 2 / RHYTHM 3 / MOTION 1

## 1. Visual Thesis
{{brand}} treats a build and task runner like precision workshop hardware: matte iron surfaces (`{{bg}}` and `{{surface}}`), high-legibility machined ink (`{{ink}}`), and safety signal orange (`{{accent}}`) reserved strictly for primary actions, active detent notches, and live state markers. Instead of decorative fake terminal windows or fabricated benchmark charts, every band gives engineers tactile interactive instruments: a real package-manager install switcher, a live CLI flag composer, a Cold vs Warm Cache visual task DAG inspector, and a dense technical specification ledger.

### Typography Rationale
- **Display (`{{displayFont}}`):** Expressive technical grotesque with chiseled ink-trap character that separates {{brand}} from sterile default SaaS headers.
- **Body (`{{bodyFont}}`):** High-clarity neo-grotesque designed for dense documentation and engineering prose at compact sizes.
- **Mono (`{{monoFont}}`):** Chosen specifically for crisp programming ligatures, unmistakable punctuation (`--`, `^`, `::`), and exact tabular column alignment in CLI flags, TOML snippets, and DAG hashes.

## 2. Anti-Patterns
- Never draw macOS traffic-light dots around fake typed-out terminal screenshots.
- Never invent unverified speed multipliers like "300% faster" or fake GitHub star counters.
- Never cover the entire page with blueprint grids or neon glow borders.
- Never repeat identical 2x2 boxed card grids across sections when `RHYTHM 3` is declared.
- Never hide mobile navigation links without an accessible drawer trigger or ship sub-44px interactive controls.

## 3. Design Tokens
- **Canvas:** `{{bg}}`
- **Surface:** `{{surface}}`
- **Primary Ink:** `{{ink}}`
- **Muted Ink:** `{{muted}}`
- **Signal Accent:** `{{accent}}` (text on accent: `{{accentInk}}`)
- **Border:** `{{border}}`
- **Display Font:** `{{displayFont}}`
- **Body Font:** `{{bodyFont}}`
- **Mono Font:** `{{monoFont}}`
- **Corner Radius:** `{{radius}}`

## 4. Layout and Hierarchy
Each section uses a distinct structural composition to fulfill `RHYTHM 3`:
- **Asymmetric Hero + Install Switcher:** Concise engineering headline left paired with a machined package-manager install block (`pnpm` / `npm` / `bun` / `brew`) right, topped by a hardware spec revision strip.
- **Full-Width Interactive Flag Composer Band:** Surface-contrasted instrument bar where engineers toggle real runner flags (`--concurrency`, `--fail-fast`, `--filter`, `--json`, `--no-cache`) to build and copy a deterministic `forge run` invocation.
- **Split Visual Task DAG & Pipeline Stage Inspector:** Interactive SVG dependency graph with a `Cold Cache` vs `Warm Cache` dry-run simulator paired with an ARIA-compliant 4-stage tablist (`01 Graph`, `02 Fingerprint`, `03 Cache`, `04 Fan-Out`).
- **Dense Asymmetric Technical Specification Table:** Narrow architectural sidebar left paired with a crisp hairline key-value specification ledger right.

## 5. Component Contracts
- **Install Switcher:** Accessible `role="tablist"` switching real install commands with a working `44px` `Copy` button and `aria-live="polite"` confirmation.
- **Interactive Flag Composer:** Tactile hardware toggles (`aria-pressed`, `44px` min-height) with orange detent notches updating a live command output bar.
- **Visual Task DAG + Stage Selector:** Full `role="tablist"` / `role="tab"` / `role="tabpanel"` semantics (`aria-selected`) coupled with a deterministic Cold/Warm cache simulation toggle updating SVG node states and CLI diagnostics without invented timing numbers.
- **Primary Button & Mobile Drawer:** Solid `{{accent}}` with WCAG AA `{{accentInk}}` text, tactile press feedback (`MOTION 1`), and an accessible mobile navigation drawer closable with `Escape`.

## 6. Agent Verification Checklist
- Confirm WCAG AA contrast (`>= 4.5:1`) across `ink`, `muted`, `accent`, and `accentInk` in both dark (`#101113`) and inverted light (`#f2f3f5` with `#ad410a`) modes.
- Confirm install switcher copy and flag composer copy update button labels and announce via `aria-live="polite"`.
- Confirm pipeline stage tabs implement `role="tab"` / `aria-selected` and Cold vs Warm Cache toggles update both the DAG SVG nodes and structured CLI output cleanly.
- Confirm zero fake traffic-light terminal chrome, zero fabricated speed multipliers, and zero em dashes.
- Confirm 44px minimum tap targets, mobile navigation drawer, `prefers-reduced-motion`, and zero horizontal overflow at `390px`.
