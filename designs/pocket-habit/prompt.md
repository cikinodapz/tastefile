Build the {{brand}} mobile-first PWA habit tracker using the Pocket Habit design system.

### Direction
- Dial: ENERGY 2 / RHYTHM 2 / MOTION 2
- Aesthetic: Sun-washed tactile mobile utility (`{{bg}}` warm canvas, `{{surface}}` crisp cards, `{{ink}}` deep espresso typography, `{{accent}}` focal progress accent, `1px solid {{border}}` soft card borders, generous `{{radius}}` geometry).
- Fonts: `{{displayFont}}` for workspace headings and completion readouts, `{{bodyFont}}` for routine items and controls, `{{monoFont}}` with `tabular-nums` for percentages, schedules, and streak counters.
- Layout: Mobile-first shell with sticky bottom tab bar (`Today`, `Streaks`, `Add Routine`) that expands gracefully into a centered multi-pane PWA workspace (`max-width: 1080px`) on desktop.

### Core Views & Interactive Features
1. **Top PWA Workspace Header:** Brand wordmark `{{brand}}`, current day indicator, compact completion summary badge, and quick `Add Routine` shortcut button.
2. **Today View (Daily Progress + Check-In List):**
   - Hero progress card displaying an animated SVG completion ring, synchronized horizontal progress bar (`role="progressbar"`), live `X / Y completed` readout, and a 7-day consistency dot strip where today's marker updates live.
   - Category filter pills (`All`, `Morning`, `Deep Work`, `Movement`) with live item counts.
   - Tactile checkable routine cards (`>= 56px` height) showing routine title, category tag, scheduled time cue, streak counter, and accessible check toggle that recalculates completion ring, bar, and streak totals immediately.
3. **Streaks View (Consistency Breakdown):**
   - Live breakdown derived directly from workspace routine state: per-category completion progress bars, active routine streak ledger, and a 7-day check-in consistency matrix where today's column reflects live toggles.
4. **Add Routine View (Routine Creator Form):**
   - Visible `<label>` inputs for Routine Name, Category (`Morning`, `Deep Work`, `Movement`), Time Cue, and Cadence (`Daily`, `Weekdays`, `3x / week`).
   - Client-side validation with inline `aria-invalid` / `role="alert"` messages; valid submission appends a new checkable routine to live state, recalculates today's totals, and returns to the `Today` view.
5. **Bottom Tab Switcher (`Today`, `Streaks`, `Add Routine`):**
   - Sticky bottom tab bar on mobile (`44px+` touch targets, icons + labels) synced with desktop rail navigation.

### Rules
- Keep every check-in toggle, filter pill, tab switcher, and routine form 100% functional with zero external JS libraries.
- Maintain WCAG AA contrast across light and dark polarities, keyboard operability, `44px` mobile tap targets, zero horizontal overflow at `390px`, and `prefers-reduced-motion` support.
