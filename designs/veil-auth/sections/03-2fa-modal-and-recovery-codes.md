Build only the **Two-Factor Verification Modal & Recovery Codes Panel** for {{brand}}.
- Build an accessible `role="dialog"` (`aria-modal="true"`) 2FA step modal triggered from the Account Security controls, supporting `Escape` key and backdrop click dismissal with deterministic focus return.
- Inside the modal, include a 2-step flow: Step 1 displays a clean geometric authenticator setup key in `{{monoFont}}` with a working copy button (`navigator.clipboard` + `execCommand` fallback); Step 2 validates a 6-digit numeric verification code with inline error feedback.
- Build a companion **Recovery Codes** `{{surface}}` card listing single-use `{{monoFont}}` backup codes in a 2-column grid with a real `Copy all codes` button (`execCommand` fallback) and confirmation state.
