Build only the **Authentication Card with Passkey, Magic Link & Password Switcher** for {{brand}}.
- Center a `440px` max-width `{{surface}}` card on `{{bg}}` with `1px solid {{border}}` and `{{radius}}` corners.
- Provide a `role="tablist"` method switcher (`Passkey`, `Magic Link`, `Password`) where each tab meets `44px` height on mobile and swaps the active form panel cleanly.
- Render visible `<label>` elements linked via `for`/`id`, `44px` height inputs, and live inline validation errors (`aria-invalid="true"`, `aria-describedby`) for empty/invalid email addresses or short passwords.
- Include a clear primary `{{accent}}` submit action (`{{accentInk}}` text) and real confirmation feedback for Passkey verification and Magic Link delivery without fake loading loops.
