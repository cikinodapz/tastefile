# DESIGN.md: {{brand}} (Crisp 3-Pane SaaS Activation & AI Agent Workspace)

## 1. Visual Thesis
Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

{{brand}} is a precision light-mode SaaS product-activation and onboarding analytics shell structured as three balanced vertical panes: a quiet off-white left navigation rail (`212px`), a crisp pure-white analytical workspace in the center, and a docked AI copilot drawer (`320px`) on the right. Instead of noisy dark-gradient cards or bloated charts, data is communicated through stark hairline cards, large `tabular-nums` metric figures (`15,612` and `$780K`), a signature cobalt dot-matrix waffle bar chart across a 28-day window, and a dense attribution table with tinted status pills (`Running`, `Active`).

Typography rationale: `Inter` at tight `-0.025em` display tracking gives large metric totals immediate executive clarity while keeping 12px-13px sidebar labels and table cells legible; `IBM Plex Mono` handles uppercase group headers, `⌘K` keycaps, and tabular attribution ratios (`34.7%`, `$12,493`).

## 2. Anti-Patterns
- Never use heavy drop shadows or frosted neon glows; separate surfaces using `1px solid {{border}}` hairlines and subtle tonal contrast between `{{bg}}` (`#f7f8fa`) and `{{surface}}` (`#ffffff`).
- Never replace the signature dot-matrix (waffle) progress chart with a generic smooth gradient area chart or rainbow multi-series spline.
- Never cram the right-hand AI Agent drawer with fake message spam on initial load; open cleanly with the centered coral sparkle emblem, personal greeting, staggered quick-action prompt chips, and docked composer box.
- Never omit polarity-aware semantic colors (`--tf-emerald`, `--tf-coral`, `--tf-indigo`, `--tf-dot-idle`) when switching between light and dark remix modes.
- Never ship dead sidebar items, unclickable filter pills, or static chat chips; every rail group item, legend toggle, table row, and prompt chip must respond cleanly.
- Never use em dashes in UI copy or labels.

## 3. Design Tokens
- **Rail & Subtle Canvas (`--tf-bg`):** `{{bg}}`
- **Primary Workspace & Card Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Primary Cobalt Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`)
- **Hairline Border (`--tf-border`):** `{{border}}`
- **Semantic Role Accents (polarity-adaptive in CSS):**
  - Positive / `Running` / `Impact`: Emerald (`#15803d` text on `#ecfdf5` pill in light; `#34d399` on `rgba(52,211,153,0.14)` in dark)
  - Active / `Active` / Primary Series: Cobalt (`{{accent}}` on `color-mix(in srgb, {{accent}} 10%, transparent)`)
  - Total Icon / Agent Sparkle: Warm Coral (`#e8593c` on `#fff1ee` in light; `#fb7185` on `rgba(251,113,133,0.15)` in dark)
  - Plan Badge (`Pro`): Soft Indigo (`#4f46e5` on `#eef2ff` in light; `#a5b4fc` on `rgba(129,140,248,0.18)` in dark)
- **Display & UI Font:** `{{bodyFont}}` (`font-variant-numeric: tabular-nums`)
- **Micro-Labels & Shortcuts Font:** `{{monoFont}}`
- **Corner Radius:** `{{radius}}` (cards `12px`, pills/buttons `8px`, dot-matrix cells `2px`)

## 4. Layout and 3-Pane Shell Architecture
- **3-Column Desktop Grid (`>= 1120px`):** `212px` left navigation rail | `minmax(0, 1fr)` center analytics workspace | `320px` docked right AI Agent drawer.
- **Left Rail (`212px`):**
  - Brand header with stacked 3-wave logo mark + `{{brand}}` + workspace chevron switcher.
  - Primary ungrouped links (`Home`, `Agent`), followed by three uppercase quiet groups: `REVIEW` (`Goals` active pill, `Reports`, `User activity`, `Flow activity`), `ONBOARDING` (`Flows`, `Checklists`, `Product tours`, `Nudges`, `Message library`), `AUDIENCE` (`Users`, `Segments`).
  - Bottom `Settings /Help` group (`Help Center`, `Setting`) anchored above the workspace switcher card (`Lazulix` green app badge + `Pro` indigo pill).
- **Center Topbar (`52px`):** Left breadcrumb (`Goals • Free Trial Activation`), centered search bar (`Search...` + `⌘K` keycap), right `Need help?` link and 3 compact square icon buttons (notifications with coral indicator dot, settings, feedback).
- **Center Workspace Stack:**
  1. **Goal Header:** `Free Trial Activation` (`<h1>`) + `• activation` green status pill + subtitle (`Drive activation from signup to first value`) + right `Edit` button.
  2. **2-Column KPI Summary Grid:** `Total` (`15,612`, *Users activated in the last 30 days*) and `Impact` (`$780K`, *Revenue influenced in the last 30 days*).
  3. **Progress Dot-Matrix Card:** Interactive `Total` / `Impact` legend toggles, `Total ⌄` metric dropdown, `Daily ⌄` granularity dropdown, Y-axis labels (`$300K` down to `$0`), 48 columns x 13 rows of crisp `2px`-radius micro-squares filled from bottom up in `{{accent}}` against subtle idle grid cells, and 5 evenly spaced X-axis dates (`Mar 10`, `Mar 16`, `Mar 23`, `Mar 30`, `Apr 6`).
  4. **Attribution Table Card:** Header with `Edit sources` and `Edit settings` buttons, 4-column hairline ledger (`SOURCE`, `COUNT`, `% OF TOTAL`, `IMPACT`) listing `Welcome flow` (`• Running`, `420`, `34.7%`, `$12,493`), `Product tour: Core features` (`• Active`, `288`, `23.8%`, `$6,742`), `Setup checklist` (`• Running`, `356`, `29.4%`, `$9,180`), and `Nudge: Invite team` (`• Active`, `147`, `12.1%`, `$3,908`).
- **Right Agent Drawer (`320px`):** Top bar (`Agent` + history & expand icon buttons), centered coral 4-point sparkle orb, greeting (`Good morning, Yasir`), subtitle (`You can ask me anything about {{brand}}.`), staggered quick-prompt chips (`What are flows?`, `Suggest a flow`, `Activation best practices`, `Build a checklist`, `Create a segment`, `Create a nudge`), and docked multi-line composer (`How can I help you today?` with `+` attach button and cobalt `↑` send button).
- **Responsive Breakpoints:** Below `1120px`, the Agent drawer collapses into a toggleable slide-over sheet via topbar `Agent` button; below `820px`, the left rail collapses into a mobile slide-over drawer with backdrop and Escape focus return.

## 5. Component Contracts
- **Dot-Matrix Progress Grid:** Rendered with crisp SVG or CSS grid micro-squares (`6px`–`7px`, `2px` radius) where every column represents a time bucket and supports hover/keyboard focus inspection showing date, count, and dollar impact. Switching `Total` vs `Impact` or `Daily` vs `Weekly` updates both active dot heights and axis labels cleanly.
- **Status Pills:** Non-glowing inline capsules (`padding: 2px 8px`, `border-radius: 999px`, `11.5px` medium) pairing a `5px` semantic dot with explicit text (`activation`, `Running`, `Active`).
- **AI Agent Composer & Prompt Chips:** Clicking any prompt chip populates and submits a contextual response inside the drawer while preserving a `New chat` reset button to return to the clean welcome state.
- **Keyboard & Accessibility:** `⌘K` / `/` focuses global search, `Escape` closes drawers/modals and returns focus to trigger, `44px` minimum mobile tap targets, and visible `2px` `{{accent}}` focus outlines.

## 6. Agent Verification Checklist
- Confirm the 3-pane layout maintains exact visual balance: `212px` quiet `#f7f8fa` rail, `#ffffff` center workspace, and `320px` right AI Agent drawer separated by crisp `1px` `{{border}}` hairlines.
- Confirm the Progress card renders a true dot-matrix grid (idle gray square matrix behind bottom-up cobalt blue columns), not a standard solid bar or area chart.
- Confirm both `Total` (`15,612`) and `Impact` (`$780K`) KPI cards use `tabular-nums`, tight heading tracking, and coral/green icon accents.
- Confirm all 4 attribution rows (`Welcome flow`, `Product tour: Core features`, `Setup checklist`, `Nudge: Invite team`) align numeric columns right/tabular and match percentages (`34.7%`, `23.8%`, `29.4%`, `12.1%`).
- Confirm all text/background pairs pass WCAG AA (`>= 4.5:1`) in both default light mode and inverted dark mode.
