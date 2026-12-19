Build only the **Filterable Daily Routine Checklist** section for {{brand}}.
- Place wrap-safe category filter pills (`All`, `Morning`, `Deep Work`, `Movement`) with `44px` minimum height and live item counts above a vertical stack of tactile routine cards (`{{surface}}`, `1px solid {{border}}`, `{{radius}}`).
- Each routine item must be a full-row accessible button (`aria-pressed`) with at least `56px` touch height, a tactile check circle that fills with `{{accent}}` and `{{accentInk}}` checkmark when checked, routine title (`{{bodyFont}}`), category badge, and `{{monoFont}}` time cue and streak indicator.
- Include an honest empty state when a filtered category has zero items, offering a direct button to reset the filter or open the routine creator.
