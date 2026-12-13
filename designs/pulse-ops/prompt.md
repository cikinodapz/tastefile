Build the {{brand}} SaaS observability and worker-queue console using the Pulse Ops design system.

### Core Screen Job
Help an on-call engineer identify failed jobs, inspect the error trace, and trigger a retry in under 5 seconds.

### Layout & Features
1. **Designed Navigation Shell:** Collapsible left sidebar with grouped sections (`Operations`, `System`), active route marker that works when collapsed, and a mobile drawer button.
2. **Actionable Filter Toolbar:** Status filter tabs (`All`, `Failed`, `Retrying`, `Healthy`) with real live counts derived from the table rows, plus search input.
3. **Decision-First Queue Table:** Columns ordered for action: `Job ID & Queue`, `Status`, `Failure Reason`, `Duration`, `Direct Action (Retry / Inspect)`. All numbers use `tabular-nums`.
4. **Inline Job Inspector:** Selecting any row displays its stack summary, payload snippet, and retry action without leaving the screen.
5. **Real Empty State:** Filtering to a query with zero matches shows a clear message and a `Reset Filters` button.

### Rules
- Use tokens: bg `{{bg}}`, surface `{{surface}}`, ink `{{ink}}`, muted `{{muted}}`, accent `{{accent}}`, border `{{border}}`, radius `{{radius}}`.
- Label sample queue data honestly as sample telemetry in preview mode.
