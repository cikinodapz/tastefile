# DESIGN.md: {{brand}} (Forge CLI Industrial System)

## 1. Visual Thesis
{{brand}} treats a developer tool like precision workshop hardware: matte iron surfaces (`{{bg}}` and `{{surface}}`), high-legibility ink (`{{ink}}`), and signal safety orange (`{{accent}}`) reserved strictly for primary actions and active command state. It shows real install commands and pipeline stage diagnostics instead of fake decorative terminals.

## 2. Anti-Patterns
- Never draw macOS traffic-light dots around fake typed-out terminal screenshots.
- Never invent unverified speed multipliers like "300% faster" or fake GitHub star counters.
- Never cover the entire page with blueprint grids or neon glow borders.
- Never use generic sparkle or lightning feature icons.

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
- Single-focus asymmetric hero: concise engineering headline left, working interactive package-manager install block (`pnpm` / `npm` / `bun` / `brew`) right.
- Interactive pipeline stage inspector where clicking `Parse`, `Hash`, `Cache`, or `Execute` displays the exact configuration file excerpt and behavior.
- Specification table for system requirements and flags without marketing fluff.

## 5. Component Contracts
- **Install Switcher:** Accessible `role="tablist"` switching real install commands with a working `Copy` button and visual confirmation.
- **Stage Selector:** Bordered hardware-style tabs with `1px solid {{accent}}` active border and crisp code panel output.
- **Primary Button:** Solid `{{accent}}` with `{{accentInk}}` text and `{{radius}}` corners.

## 6. Agent Verification Checklist
- Confirm install command copy updates button text to `Copied` and handles clipboard fallback gracefully.
- Confirm every pipeline stage button switches visible config content via click and keyboard.
- Confirm contrast of `{{ink}}` and `{{muted}}` on `{{surface}}` passes WCAG AA.
- Confirm zero fake traffic-light terminal chrome or invented benchmarks.
- Confirm clean responsive layout at `390px` width.
