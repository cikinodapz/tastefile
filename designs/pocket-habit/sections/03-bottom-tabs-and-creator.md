Build only the **PWA Bottom Tab Dock & Add Routine Form** for {{brand}}.
- Implement a sticky mobile bottom tab switcher (`Today`, `Streaks`, `Add Routine`) using `role="tablist"`, inline SVG icons, crisp labels, and `>= 44px` tap targets that adapts to a compact left rail above `860px`.
- Inside the `Add Routine` view, render a validated form (`{{surface}}` card, `1px solid {{border}}`) with visible `<label>` fields for Routine Name, Category (`Morning`, `Deep Work`, `Movement`), Time Cue, and Cadence.
- Validate required fields inline with `aria-invalid="true"` and `role="alert"` messages; submitting appends the new routine to live checklist state, updates completion totals, and announces the addition via an `aria-live="polite"` region.
