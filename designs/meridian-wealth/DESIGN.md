# DESIGN.md: {{brand}} (Meridian Architectural Wealth)

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

## 1. Visual Thesis
{{brand}} conveys quiet institutional trust through deep pine slate (`{{bg}}`), elevated ledger panels (`{{surface}}`), crisp warm ivory ink (`{{ink}}`), and brushed brass accents (`{{accent}}`). High-contrast display serif headlines (`{{displayFont}}`) bring architectural gravitas and printed-prospectus poise, paired with clean humanist UI sans (`{{bodyFont}}`) for prose and tabular monospace (`{{monoFont}}`) for allocation percentages, maturity rungs, and fee schedules. Architectural double-hairline framing and brass corner register marks act as the repeated identity motif across ledger panels.

### Typography Rationale
- **Display (`{{displayFont}}`):** Chosen for classical institutional authority and fine stroke contrast that reads like a private annual report rather than a startup landing page.
- **Body (`{{bodyFont}}`):** Neutral geometric-humanist sans that keeps dense custody terms and form labels effortlessly scannable at small sizes.
- **Mono (`{{monoFont}}`):** Tabular figures keep liquidity splits, 30d/90d/180d ladder rungs, and basis-point schedules vertically aligned without horizontal jitter during slider drags.

## 2. Anti-Patterns
- Never display fabricated AUM statistics, unverified APR claims, fake client logos, or stock handshake photos.
- Never use glossy fintech gradients, neon glows, or floating 3D credit card renders.
- Never use capsule badges reading "Bank-Grade Security" or "AI Powered".
- Never omit explicit "Illustrative schedule only" labels on interactive sample calculators and fee tables.
- Never ship stub toast messages on primary CTAs or hide mobile navigation without a working drawer trigger.

## 3. Design Tokens
- **Canvas:** `{{bg}}`
- **Surface:** `{{surface}}`
- **Primary Ink:** `{{ink}}`
- **Muted Ink:** `{{muted}}`
- **Accent:** `{{accent}}` (text on accent: `{{accentInk}}`)
- **Border:** `{{border}}`
- **Display Font:** `{{displayFont}}`
- **Body Font:** `{{bodyFont}}`
- **Mono Font:** `{{monoFont}}`
- **Corner Radius:** `{{radius}}`

## 4. Layout and Hierarchy
- **Asymmetric Hero Split:** Institutional serif headline and primary actions on the left paired with an architectural double-framed Liquidity Sleeve Simulator on the right (mandate presets, custom brass sliders, live segmented bar, and 30d/90d/180d SVG maturity ladder).
- **Contrasting Custody & Settlement Architecture Band:** Full-width surface-contrasted band separating Hero and Fee Ledger, pairing custody rules on the left with an interactive SVG settlement flow diagram on the right (`RHYTHM 2` structural break).
- **Transparent Fee Ledger:** Clean bordered specification table with explicit illustrative-schedule labeling and entity-context toggle (`Operating Company` / `Family Office` / `Foundation`) using `tabular-nums` alignment.
- **Account Brief Dialog:** Accessible modal (`role="dialog"`, `aria-modal="true"`) with entity selector, honest placeholders, inline validation, and confirmation state.

## 5. Component Contracts
- **Mandate Preset Selector:** Three 44px-tall buttons (`Conservative`, `Balanced`, `Reserve-Heavy`) with `aria-pressed` state that smoothly transition allocation sliders, segmented bar widths, and SVG maturity ladder heights.
- **Custom Brass Range Slider:** Styled track and brass thumb (`{{accent}}`) inside a 44px touch wrapper with live numeric readout and explicit "Illustrative schedule only" caption.
- **Interactive SVG Maturity Ladder:** Proportional 30d / 90d / 180d Treasury bill distribution chart tied directly to the Short-Term Treasury slider, animated smoothly under `MOTION 2` and instant under `prefers-reduced-motion`.
- **Custody Architecture Diagram:** Crisp architectural SVG flow with selectable settlement nodes (keyboard + pointer) updating a live custody note below the diagram.
- **Account Brief Dialog & Mobile Drawer:** Both trap/manage focus cleanly, close on `Escape` or backdrop click, and restore focus to their invoking button.

## 6. Agent Verification Checklist
- Confirm `ink/bg`, `ink/surface`, `muted/bg`, `muted/surface`, `accent/bg`, `accent/surface`, and `accentInk/accent` all pass WCAG AA (`>= 4.5:1`) in both dark primary and inverted light polarities.
- Confirm allocation sliders and mandate presets always sum to 100% and smoothly update the segmented bar and SVG maturity ladder via keyboard and pointer.
- Confirm explicit "Illustrative schedule only" captions appear on both the simulator and Fee Ledger, with zero invented AUM/APR claims or fake testimonials.
- Confirm the Account Brief dialog validates empty/invalid inputs, shows clear error/confirmation states, and closes on `Escape`.
- Confirm mobile navigation drawer, 44px minimum tap targets, single `<h1>`, landmarks (`header`, `nav`, `main`, `footer`), `prefers-reduced-motion` support, and zero horizontal overflow at `390px`.
