Build only the **Actionable Job Queue Table, Throughput Bar & Tabbed Inspector** for {{brand}}.
- Lead with a compact stepped bar SVG (*"Failed vs recovered jobs, last 12 buckets (illustrative)"*) with `>= 3:1` segment contrast instead of 4 generic stat cards.
- Filter tabs (`All`, `Failed`, `Retrying`, `Healthy`) and search input (`/`) update rows live, paired with `Retry All Failed`, loading skeleton state, error recovery banner, and an actionable empty state (`Show All Jobs`).
- Columns: `Job & Queue`, `Status`, `Diagnostic`, `Duration` (`tabular-nums slashed-zero`), and explicit `Retry` / `Inspect` buttons.
- Inspector provides `Payload`, `Stack Trace`, and `Attempts` tabs with working `Copy Payload` and `Retry Job` actions, plus `J`/`K` and `R` keyboard shortcuts.
