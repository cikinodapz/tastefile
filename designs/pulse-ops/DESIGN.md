# DESIGN.md: {{brand}} (Pulse Ops App Shell)

## 1. Visual Thesis
{{brand}} is an operator-first SaaS console designed around one urgent decision: spotting failing background jobs and retrying them with confidence. Instead of a generic 4-stat-card template, the primary workspace leads immediately with the actionable queue table, grouped navigation rail, and an inline inspection panel.

## 2. Anti-Patterns
- Never start the dashboard with 4 equal decorative KPI cards containing invented percentage deltas.
- Never render a flat 8-item sidebar with no grouping, no active shape indicator, and no mobile drawer trigger.
- Never ship generic columns like "Name / Status / Date / Actions" with dead three-dot menus.
- Never omit empty states when filters match zero rows.
- Never use glowing neon shadows or pulsing decorative dots.

## 3. Design Tokens
- **Canvas:** `{{bg}}`
- **Surface:** `{{surface}}`
- **Primary Ink:** `{{ink}}`
- **Muted Ink:** `{{muted}}`
- **Action Accent:** `{{accent}}` (text on accent: `{{accentInk}}`)
- **Border:** `{{border}}`
- **Display & Body Font:** `{{bodyFont}}`
- **Telemetry / IDs Font:** `{{monoFont}}`
- **Corner Radius:** `{{radius}}`

## 4. Layout and Shell Architecture
- Left navigation rail (`236px` expanded, `64px` collapsed via accessible `aria-expanded` toggle, mobile slide-over sheet below `860px`).
- Grouped destinations (`Operations`, `Infrastructure`) with both shape/left-notch and weight marking the active route.
- Main column splits into the filterable queue table and a contextual inspector panel showing the selected job payload and retry controls.

## 5. Component Contracts
- **Status Pills:** Non-glowing semantic badges paired with text labels (`Failed`, `Queued`, `Healthy`) so state never relies on color alone.
- **Row Actions:** Explicit single-purpose `<button>` controls (`Retry Job`, `Inspect`) rather than hidden overflow menus.
- **Empty Filter State:** Explains why the table is empty and offers a one-click `Show All Jobs` reset button.
- **Focus & Touch Targets:** Minimum `44px` tap targets on mobile buttons and clear `2px` focus rings on every row control.

## 6. Agent Verification Checklist
- Confirm clicking `Retry Job` updates row status immediately and announces state via `aria-live`.
- Confirm sidebar collapse and mobile drawer work via keyboard (`Tab`, `Escape`).
- Confirm filtering to a state with zero matching rows shows an actionable empty state.
- Confirm contrast of `{{ink}}` and `{{muted}}` against `{{surface}}` meets WCAG AA.
- Confirm tabular numerals (`font-variant-numeric: tabular-nums`) are applied to durations and timestamps.
