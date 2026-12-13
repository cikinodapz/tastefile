Build only the **Goal Header & Dual KPI Summary Cards** for {{brand}}.
- Goal header row:
  - Left: `Free Trial Activation` (`<h1>`, `1.25rem` bold, tight `-0.02em` tracking) paired inline with a green status capsule (`• activation`), and muted subtitle `Drive activation from signup to first value`.
  - Right: Compact `Edit` white outlined button (`1px solid {{border}}`, pencil icon + label).
- 2-column KPI grid (`grid-template-columns: repeat(2, minmax(0, 1fr))`, `gap: 14px`, collapsing to 1 column below `640px`):
  - **Total card:** Warm coral user-group icon + `Total` label, `15,612` display figure (`2.15rem` bold, `tabular-nums`, `-0.03em` tracking), and sub-caption `Users activated in the last 30 days`.
  - **Impact card:** Emerald circular gauge/trend icon + `Impact` label, `$780K` display figure (`2.15rem` bold, `tabular-nums`, `-0.03em` tracking), and sub-caption `Revenue influenced in the last 30 days`.
- Surface contract: `{{surface}}` background, `1px solid {{border}}` hairline border, `12px` corner radius, zero heavy drop shadows.
