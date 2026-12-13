Build only the **Actionable Job Queue Table and Inspector** for {{brand}}.
- Filter tabs (`All`, `Failed`, `Retrying`, `Healthy`) update visible rows immediately and compute counts dynamically from state.
- Columns: `Job & Queue`, `Status`, `Diagnostic`, `Duration` (`tabular-nums`), and explicit `Retry` / `Inspect` buttons.
- Clicking `Retry` transitions a failed job to `Retrying` then `Healthy`, updating the filter counts live.
- Include a real empty state with a `Clear Filter` button when no rows match.
