Build the {{brand}} authentication and account security workspace using the Veil Auth design system.

### Direction
- Dial: ENERGY 1 / RHYTHM 2 / MOTION 1
- Aesthetic: Calm stone-and-slate trust utility (`{{bg}}` warm porcelain canvas, `{{surface}}` crisp cards, `{{ink}}` deep slate typography, `{{accent}}` composed focal accent, `1px solid {{border}}` hairlines, zero decorative gradients or glowing badges).
- Fonts: `{{displayFont}}` and `{{bodyFont}}` for headings, labels, and security copy; `{{monoFont}}` for one-time codes, recovery keys, IP addresses, and timestamps.
- Corner radius: `{{radius}}`.

### Workspace Views & Flows
1. **Top Utility Bar:** Brand wordmark `{{brand}}`, segmented top switcher between **Sign-In & Onboarding** and **Account Security**, plus an accessible mobile menu/view switcher that fits cleanly down to `390px`.
2. **Auth & Onboarding View:** Centered `440px` primary card with a 3-way method switcher (`Passkey`, `Magic Link`, `Password`). Includes visible `<label>` fields, working client-side email and password validation (inline error text, `aria-invalid`, `aria-describedby`), passkey prompt simulation, magic-link sent confirmation, and an onboarding security posture checklist card alongside on desktop.
3. **Account Security & Active Sessions View:** Two-column security console with enrolled authentication methods (Passkey + Authenticator App status), an **Active Sessions** table/list with real one-click `Revoke` / `Restore` state toggles, and a **Recovery Codes** panel with a copyable `{{monoFont}}` recovery code block (`navigator.clipboard` + `execCommand` fallback).
4. **Two-Factor Verification Modal (`role="dialog"`):** Triggered from the Security view (`Enable 2FA` / `Verify 2FA`), featuring a step indicator, a 6-digit mono verification code input with validation, Escape/backdrop close, and focus return.

### Rules
- Keep every form, tab switcher, session revoke toggle, recovery copy button, and 2FA dialog genuinely interactive.
- Maintain WCAG AA (`>= 4.5:1`) contrast across both light and dark polarities, `44px` minimum mobile tap targets, zero horizontal overflow at `390px`, and `prefers-reduced-motion` support.
