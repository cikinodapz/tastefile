# DESIGN.md: {{brand}} (Meridian Architectural Wealth)

## 1. Visual Thesis
{{brand}} conveys quiet institutional trust through deep pine slate (`{{bg}}`), crisp warm ivory typography (`{{ink}}`), and brushed brass accents (`{{accent}}`). Serif editorial headlines (`{{displayFont}}`) are paired with tabular numeric ledgers (`{{monoFont}}`) to emphasize transparency over marketing hype.

## 2. Anti-Patterns
- Never display fabricated AUM statistics, unverified APR claims, or stock handshake photos.
- Never use glossy fintech gradients or floating 3D credit card renders.
- Never use capsule badges reading "Bank-Grade Security" or "AI Powered".
- Never omit clear disclaimer labels on interactive sample calculators.

## 3. Design Tokens
- **Canvas:** `{{bg}}`
- **Surface:** `{{surface}}`
- **Primary Ink:** `{{ink}}`
- **Muted Ink:** `{{muted}}`
- **Accent:** `{{accent}}` (text on accent: `{{accentInk}}`)
- **Border:** `{{border}}`
- **Display Font:** `{{displayFont}}`
- **Body Font:** `{{bodyFont}}`
- **Mono Font:** `{{monoFont}}`
- **Corner Radius:** `{{radius}}`

## 4. Layout and Hierarchy
- Two-column hero placing the institutional serif headline left and a working interactive allocation ledger widget right.
- Generous vertical breathing room separated by hairline `1px solid {{border}}` dividers.
- Transparent fee ledger table using `tabular-nums` for exact alignment.

## 5. Component Contracts
- **Interactive Range Slider:** High-contrast thumb tinted with `{{accent}}`, accompanied by live numeric readout and an explicit "Illustrative allocation only" caption.
- **Primary CTA:** Solid `{{accent}}` fill with `{{accentInk}}` text and `{{radius}}` corners.
- **Fee Ledger:** Clean two-column specification list with zero fine-print hiding.

## 6. Agent Verification Checklist
- Confirm `{{ink}}` on `{{bg}}` and `{{accentInk}}` on `{{accent}}` pass WCAG AA (`>= 4.5:1`).
- Confirm allocation sliders always sum to 100% and update percentages cleanly via keyboard and pointer.
- Confirm tabular numerals are enabled on all percentage and basis-point readouts.
- Confirm zero fake testimonials or invented security certifications.
- Confirm responsive stacking below `820px` with zero horizontal overflow.
