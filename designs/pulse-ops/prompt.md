Build the {{brand}} SaaS observability and worker-queue console using the Pulse Ops design system.

### Direction
- Dial: ENERGY 1 / RHYTHM 2 / MOTION 1
- Fonts: `{{bodyFont}}` (`Figtree`) for UI labels and `{{monoFont}}` (`JetBrains Mono`, `tabular-nums slashed-zero`) for job IDs, durations, and stack traces.
- Polarity-aware semantic tokens: dynamically switch `--tf-danger` (`#f26c6c` dark / `#b91c1c` light) and `--tf-warn` (`#eab308` dark / `#8a5300` light) based on `{{bg}}` luminance.

### Core Screen Job
Help an on-call engineer identify failed jobs, inspect payload and stack trace, manage worker drain/pause states, replay dead letters, and audit every action in seconds.

### Layout & Features
1. **Designed 5-View Navigation Shell:** Collapsible left rail (`236px` / `68px`) with custom 16px geometric SVG icons, tooltips and `aria-label` in collapsed mode, grouped under `Operations` (`Job Queue`, `Workers`, `Dead Letters`) and `System` (`Webhooks`, `Audit Log`), plus a mobile slide-over sheet with backdrop, Escape close, and focus return.
2. **Question-Driven Throughput Bar SVG:** Compact stepped bar SVG titled *"Failed vs recovered jobs, last 12 buckets (illustrative)"* with `>= 3:1` segment contrast, paired with `Retry All Failed` and `Sync Queue` / `Simulate Error` resilience controls.
3. **Decision-First Queue Table & Tabbed Inspector:** Status filter tabs (`All`, `Failed`, `Retrying`, `Healthy`), search input (`/` shortcut), row navigation (`J`/`K`, `R` to retry), and a tabbed inspector (`Payload`, `Stack Trace`, `Attempts`) with working `Copy Payload`.
4. **Four Additional Real Views:** `Workers` (drain/pause/resume toggles), `Dead Letters` (replay to queue or purge), `Webhooks` (status filters and redeliver action), and live `Audit Log` (records every operator action in real time).
5. **Complete UI States:** Actionable empty filter state (`Show All Jobs`), loading skeleton rows, and error banner with `Retry Fetch`.

### Rules
- Use tokens: bg `{{bg}}`, surface `{{surface}}`, ink `{{ink}}`, muted `{{muted}}`, accent `{{accent}}`, border `{{border}}`, radius `{{radius}}`.
- Label illustrative telemetry honestly; zero fabricated KPI cards, zero em dashes, and `44px` minimum mobile tap targets.
