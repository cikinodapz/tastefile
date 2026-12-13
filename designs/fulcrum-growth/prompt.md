Build the {{brand}} SaaS product-activation analytics and embedded AI copilot workspace using the Fulcrum design system.

### Direction
- Dial: ENERGY 1 / RHYTHM 2 / MOTION 1
- Fonts: `{{bodyFont}}` (`Inter` with `tabular-nums`) for navigation, KPI totals, and attribution tables; `{{monoFont}}` (`IBM Plex Mono`) for uppercase section labels and keyboard shortcut badges (`⌘K`).
- Surface Hierarchy: Quiet neutral left rail (`{{bg}}` `#f7f8fa`) paired with crisp pure-white analytical cards and docked AI drawer (`{{surface}}` `#ffffff`) separated by `1px solid {{border}}` hairlines.

### Core Screen Job
Enable product and growth teams to monitor a 30-day activation goal (`Free Trial Activation`), read daily user and revenue progress at a glance via a cobalt dot-matrix chart, audit which onboarding flows and checklists drive conversions, and ask an embedded AI Agent to suggest or create flows, checklists, segments, and nudges.

### Layout & Features
1. **3-Pane Workspace Shell:** Left navigation rail (`212px`) with `{{brand}}` workspace header, ungrouped `Home` and `Agent` links, grouped sections (`REVIEW`, `ONBOARDING`, `AUDIENCE`), bottom `Settings /Help` links, and `Lazulix` `Pro` workspace card; center `52px` topbar with breadcrumb (`Goals • Free Trial Activation`), `⌘K` search pill, and utility icon buttons; right docked `Agent` drawer (`320px`).
2. **Goal Header & Dual KPI Cards:** `Free Trial Activation` title with `• activation` green badge, subtitle, and `Edit` action button above a 2-column KPI grid: `Total` (`15,612`, *Users activated in the last 30 days*) with coral user-group badge and `Impact` (`$780K`, *Revenue influenced in the last 30 days*) with green trend badge.
3. **Interactive Dot-Matrix Progress Chart:** Card header with interactive `Total` / `Impact` legend toggles and `Total` / `Daily` dropdown controls; 48-column x 13-row rounded-square dot-matrix chart filled from bottom up in `{{accent}}` against pale neutral grid cells, complete with Y-axis (`$300K` to `$0`), X-axis (`Mar 10` to `Apr 6`), and interactive column hover tooltips.
4. **Attribution Ledger:** 4-column table (`SOURCE`, `COUNT`, `% OF TOTAL`, `IMPACT`) with `Edit sources` and `Edit settings` actions, displaying `Welcome flow`, `Product tour: Core features`, `Setup checklist`, and `Nudge: Invite team` with `• Running` (green) and `• Active` (blue) pills.
5. **Interactive AI Agent Drawer:** Centered coral 4-point sparkle orb, `Good morning, Yasir` greeting, staggered prompt chips (`What are flows?`, `Suggest a flow`, `Activation best practices`, `Build a checklist`, `Create a segment`, `Create a nudge`), and docked composer (`How can I help you today?`) with `+` attach and cobalt `↑` submit button.

### Rules
- Use tokens: bg `{{bg}}`, surface `{{surface}}`, ink `{{ink}}`, muted `{{muted}}`, accent `{{accent}}`, border `{{border}}`, radius `{{radius}}`.
- Keep all card borders crisp `1px` hairlines with zero heavy drop shadows and zero em dashes in UI copy.
- Ensure responsive drawer collapse below `1120px` (Agent sheet) and `820px` (navigation rail) with `Escape` close and `44px` mobile tap targets.
