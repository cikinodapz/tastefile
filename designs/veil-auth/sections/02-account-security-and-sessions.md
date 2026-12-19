Build only the **Account Security & Active Sessions Panel** for {{brand}}.
- Render a structured `{{surface}}` panel with `1px solid {{border}}` row hairlines listing active signed-in devices (device name, browser, `{{monoFont}}` IP address, last active timestamp, and current-session badge).
- Provide a working `Revoke` action on non-current sessions that updates row status cleanly, announces the change via an `aria-live="polite"` region, and offers a `Revoke all other sessions` bulk control.
- Display a summary bar above the list showing total active sessions, passkey enrollment posture, and two-factor authentication state using polarity-adaptive WCAG AA badges.
