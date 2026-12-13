# DESIGN.md: {{brand}} (Pulse Ops App Shell)

## 1. Visual Thesis
Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

{{brand}} is an operator-first SaaS console designed around one urgent decision: spotting failing background jobs, verifying root cause, and executing recovery actions with zero friction. Instead of a generic 4-stat-card template, the workspace leads with a question-driven stepped throughput bar, a decision-first queue table, a designed 5-view navigation shell, and a tabbed diagnostic inspector.

Typography rationale: `Figtree` keeps compact 13px to 14px operator labels open and calm under long incident shifts; `JetBrains Mono` renders slashed zeros and distinct `1`/`l`/`I` characters so hexadecimal job IDs, HTTP codes, and stack traces never blur together.

## 2. Anti-Patterns
- Never start the dashboard with 4 equal decorative KPI cards containing invented percentage deltas.
- Never ship stub sidebar destinations that only rewrite the heading without changing the workspace view.
- Never hardcode dark-only danger or warning hues that fail WCAG AA contrast when remixed to light mode.
- Never ship generic columns like "Name / Status / Date / Actions" with dead three-dot menus.
- Never omit empty, loading, or error recovery states.
- Never use glowing neon shadows, pulsing decorative dots, or em dashes in UI copy.

## 3. Design Tokens
- **Canvas:** `{{bg}}`
- **Surface:** `{{surface}}`
- **Primary Ink:** `{{ink}}`
- **Muted Ink:** `{{muted}}`
- **Action Accent:** `{{accent}}` (text on accent: `{{accentInk}}`)
- **Border:** `{{border}}`
- **Dynamic Semantic Tokens:** `--tf-danger` (`#f26c6c` dark / `#b91c1c` light) and `--tf-warn` (`#eab308` dark / `#8a5300` light) computed dynamically from `{{bg}}` relative luminance so every status badge exceeds `5.8:1` WCAG AA contrast in both polarities.
- **Display & Body Font:** `{{bodyFont}}`
- **Telemetry / IDs Font:** `{{monoFont}}` (`font-variant-numeric: tabular-nums slashed-zero`)
- **Corner Radius:** `{{radius}}`

## 4. Layout and Shell Architecture
- Left navigation rail (`236px` expanded, `68px` collapsed via accessible `aria-expanded` toggle, mobile slide-over sheet with backdrop below `860px`).
- Grouped destinations (`Operations`: Job Queue, Workers, Dead Letters; `System`: Webhooks, Audit Log) with custom 16px geometric SVG icons, accessible `aria-label` tooltips in collapsed mode, and both shape/left-notch and weight marking the active route.
- Main column opens with a compact, question-driven **Stepped Throughput Bar SVG** (*"Failed vs recovered jobs, last 12 buckets (illustrative)"*) above the active view workspace and a contextual `<footer>` keyboard shortcut bar.
- Every view implements real state transitions and logs operator mutations live into the Audit Log.

## 5. Component Contracts
- **Status Pills:** Non-glowing semantic badges paired with text labels (`failed`, `retrying`, `healthy`, `draining`, `paused`) using polarity-aware `--tf-danger` and `--tf-warn` so state never relies on color alone.
- **Job Inspector:** Tabbed diagnostic panel (`Payload`, `Stack Trace`, `Attempts`) with working `Copy Payload` clipboard feedback and direct `Retry` trigger.
- **Resilience States:** Explicit empty filter state (`Show All Jobs`), loading skeleton state (`Sync Queue`), and feed error state with `Retry Fetch` recovery.
- **Keyboard & Touch Contracts:** Keyboard shortcuts (`J`/`K` navigate rows, `R` retry selected failed job, `/` focus search, `Esc` close mobile sheet), `44px` minimum mobile tap targets, and visible `2px` focus outlines.

## 6. Agent Verification Checklist
- Confirm switching all 5 rail destinations renders distinct working operational views (`Job Queue`, `Workers`, `Dead Letters`, `Webhooks`, `Audit Log`).
- Confirm `Retry`, `Retry All Failed`, worker `Drain`/`Pause`, DLQ `Replay`/`Purge`, and webhook `Redeliver` mutate state immediately, announce via `aria-live`, and append entries to `Audit Log`.
- Confirm dynamic `--tf-danger` and `--tf-warn` contrast passes WCAG AA (`>= 4.5:1`) in both original dark and inverted light polarities.
- Confirm collapsed sidebar icons keep `aria-label` + tooltips and mobile drawer uses backdrop + Escape + focus return.
- Confirm empty, loading, and error states name the cause and next action.
- Confirm tabular slashed-zero numerals (`tabular-nums slashed-zero`) apply to job IDs, durations, and timestamps.
