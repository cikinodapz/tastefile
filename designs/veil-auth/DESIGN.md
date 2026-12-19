# DESIGN.md: {{brand}} (Veil Auth System)

## 1. Visual Thesis
Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

{{brand}} establishes a calm, high-trust authentication and account security design system built on a warm porcelain-stone canvas (`{{bg}}`), crisp elevated panels (`{{surface}}`), deep slate primary ink (`{{ink}}`), restrained muted ink (`{{muted}}`), and a composed deep indigo-slate focal accent (`{{accent}}` paired with `{{accentInk}}` text). Trust is communicated through architectural clarity, explicit form labeling, unmistakable validation states, and crisp `1px` structural borders (`{{border}}`), never through decorative shields, glowing gradients, or marketing clutter.

### Typography Roles
- **Display (`{{displayFont}}`):** Calm, open humanist-geometric sans with balanced x-height and tight heading tracking (`-0.02em`) for sign-in titles, security view headers, and modal titles.
- **Body (`{{bodyFont}}`):** High-legibility UI and form copy designed for effortless reading of security policies, field hints, error messages, and session audit details.
- **Mono (`{{monoFont}}`):** Fixed-width technical font (`font-variant-numeric: tabular-nums`) reserved for one-time codes, recovery keys, IP addresses, device fingerprints, and timestamps.

## 2. Anti-Patterns
- Never use gradient hero backdrops, frosted glass blur modals, or decorative padlocks and glowing orbs behind sign-in forms.
- Never omit visible `<label>` elements on authentication fields or rely on placeholder text as the sole input label.
- Never communicate validation errors, revoked sessions, or two-factor status using color alone; always pair semantic color with explicit text and icon or structural cues.
- Never hide password visibility controls, recovery actions, or sign-out actions behind cryptic icon-only buttons without accessible labels.
- Never use bouncy animations, slow fades, or jarring modal transitions on security workflows; keep state transitions quiet and immediate (`MOTION 1`).
- Never ship dead tabs, unvalidated submit handlers, or unclosable verification modals.
- Never use em dashes in UI copy, error text, or documentation; use commas, periods, or colons.

## 3. Design Tokens
- **Canvas (`--tf-bg`):** `{{bg}}`
- **Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Primary Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, minimum `4.5:1` WCAG AA)
- **Hairline Border (`--tf-border`):** `{{border}}`
- **Semantic Status:** Derive polarity-adaptive `success`, `warning`, `danger`, and `info` foregrounds and soft tinted badge backgrounds against `{{bg}}` and `{{surface}}` so every security status badge, inline validation error, and audit notice exceeds `4.5:1` WCAG AA in both light and dark modes.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}`
- **Mono Font (`--tf-font-mono`):** `{{monoFont}}`
- **Corner Radius (`--tf-radius`):** `{{radius}}`
- **Container Max Width:** `1120px`
- **Motion Curve:** `160ms cubic-bezier(0.2, 0.8, 0.2, 1)` (calm, immediate transitions under `MOTION 1`)

## 4. Layout and Security Shell
- **Centered Auth & Settings Container:** Constrain main content within `1120px` (`clamp(16px, 4vw, 32px)` horizontal padding). Standalone authentication cards use a focused `440px` max width on `{{bg}}`, while account security workspaces use a 2-column desktop layout (`240px` left settings rail + `minmax(0, 1fr)` main security stream) separated cleanly by `1px solid {{border}}`.
- **Spacing Scale:** Follow a disciplined `4px`/`8px` rhythm (`8px` label-to-input gap, `16px` field stack spacing, `20px`-`24px` card padding, `24px`-`32px` section separation).
- **Surface Hierarchy:** Keep `{{bg}}` as the calm ambient ground, elevate forms, session lists, and security cards on `{{surface}}` with `1px solid {{border}}` and `{{radius}}` corners, and use subtle tonal fills for active tabs and code blocks.
- **Rhythm (`RHYTHM 2`):** Alternate compact summary/method switchers with structured hairline lists (active sessions, registered passkeys, recovery codes) so dense security controls stay scannable without visual monotony.
- **Responsive Behavior:** Below `860px`, stack split panes into a single column with a compact top view switcher or accessible navigation drawer. Guarantee `44px` minimum tap targets for all interactive controls and zero horizontal overflow at `390px`.

## 5. Component Contracts
- **Buttons (Action Hierarchy):**
  - *Primary:* Solid `{{accent}}` fill, `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` corners, minimum `44px` height, clear hover darkening/lightening.
  - *Secondary:* `{{surface}}` fill with `1px solid {{border}}`, `{{ink}}` text, minimum `44px` height, subtle tonal hover fill.
  - *Ghost:* Transparent fill with `{{muted}}` text shifting to `{{ink}}` on hover for inline links, cancel actions, and secondary navigation.
  - *Destructive:* Polarity-adaptive danger border and ink for session revocation, key removal, or account deletion, always paired with explicit text confirmation or reversible state announcement.
- **Form Inputs, Passkey Controls & Inline Validation:** Every input binds a visible `<label>` via `for`/`id`, renders on `{{surface}}` with `1px solid {{border}}`, `{{radius}}` corners, and `44px` minimum height. Invalid fields set `aria-invalid="true"`, link to an inline error via `aria-describedby`, and display polarity-adaptive danger border + concise corrective guidance immediately below the control.
- **Segmented Auth Method Switchers:** Tablists (`role="tablist"`) for switching between Password, Passkey, and Magic Link flows use `role="tab"`, `aria-selected`, keyboard arrow support, and a crisp active `{{surface}}` pill inside a `{{bg}}` track.
- **Session Lists & Security Rows:** Active sessions and enrolled devices render in `{{surface}}` containers with `1px solid {{border}}` row dividers, clear device/browser titles, `{{monoFont}}` IP and timestamp metadata (`tabular-nums`), explicit status badges, and accessible revoke controls.
- **Two-Factor Modals & Recovery Code Panels:** Enrollment and verification modals use `role="dialog"`, `aria-modal="true"`, backdrop scrim, `Escape` dismissal, focus trapping, and focus return to the invoking trigger. Recovery codes display in `{{monoFont}}` grids with explicit copy buttons (including clipboard API with `document.execCommand("copy")` fallback) and live-region confirmation.
- **Empty, Loading & Error States:** Empty device or session states explain the current posture and offer a clear primary enrollment CTA; pending verification states show a calm non-flashing progress indicator with disabled duplicate submission; network or verification errors explain what failed and provide a direct retry path.
- **Focus Rings & Reduced Motion:** All interactive elements display a `2px` `:focus-visible` outline (`outline-offset: 2px`) in `{{accent}}`. Under `@media (prefers-reduced-motion: reduce)`, disable transitions and dialog animations while preserving instant state updates.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` against both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}` and all semantic status badges, meet WCAG AA (`>= 4.5:1`) in both default and inverted polarities.
- Confirm every authentication input has a visible `<label>`, real inline client-side validation with `aria-invalid` and `aria-describedby`, and `44px` minimum height.
- Confirm full keyboard operability: logical `Tab` order, visible `:focus-visible` rings, `Escape` closing modals/drawers, and deterministic focus return.
- Confirm every button, tab, toggle, and link meets `44px x 44px` minimum mobile tap targets and produces zero horizontal overflow (`scrollWidth <= innerWidth`) at `390px`.
- Confirm clipboard copy controls implement `navigator.clipboard.writeText` with an automatic `document.execCommand("copy")` fallback and live confirmation.
- Confirm zero em dashes exist anywhere in UI copy, validation text, or documentation.
- Confirm semantic landmarks (`<header>`, `<nav>`, `<main>`), single `<h1>`, strict token compliance, and `@media (prefers-reduced-motion: reduce)` support.
