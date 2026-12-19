# DESIGN.md: {{brand}} (Monograph Press Literary Editorial System)

## 1. Visual Thesis
Dial: ENERGY 2 / RHYTHM 3 / MOTION 1

{{brand}} embodies quiet literary publishing and independent portfolio craft through archival paper tones (`{{bg}}` canvas and `{{surface}}` reading plates), deep press ink (`{{ink}}`), warm muted metadata (`{{muted}}`), and a restrained editorial focal accent (`{{accent}}` paired with `{{accentInk}}` text). Authority comes from asymmetric magazine pacing, crisp `1px solid {{border}}` bookplate rules, deliberate typographic contrast, and disciplined reading measure (`60ch` to `68ch`) rather than drop shadows, decorative gradients, or kinetic clutter.

### Typography Roles
- **Display (`{{displayFont}}`):** High-contrast literary serif voice used for masthead titles, lead essay headlines, pull quotes, and long-form article reading copy.
- **Body (`{{bodyFont}}`):** Calm, open humanist sans tailored for navigation links, synopses, project captions, form labels, and UI controls without competing with serif prose.
- **Mono (`{{monoFont}}`):** Compact tabular register (`font-variant-numeric: tabular-nums`) reserved for issue numbers, publication dates, reading durations, and index coordinates.

## 2. Anti-Patterns
- Never fabricate readership numbers, subscriber counts, press quotes, or invented client testimonials.
- Never repeat identical card grids across consecutive sections when `RHYTHM 3` calls for distinct editorial band silhouettes.
- Never apply neon glows, glossy gradients, frosted blur overlays, or rounded bubble badges over literary headlines.
- Never exceed `{{radius}}` corner radius on reading sheets, index controls, inputs, or structural containers.
- Never render non-functional article rows or dead subscription forms; every entry opens a real reading view and every form validates input honestly.
- Never ship long-form reading columns wider than `68ch` or omit adjustable reading size controls inside article drawers.
- Never use em dashes in UI copy, articles, or documentation; use commas, periods, or colons.

## 3. Design Tokens
- **Canvas (`--tf-bg`):** `{{bg}}`
- **Reading Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Metadata (`--tf-muted`):** `{{muted}}`
- **Editorial Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, minimum `4.5:1` WCAG AA)
- **Archival Rule (`--tf-border`):** `{{border}}`
- **Semantic Status:** Compute polarity-adaptive `success`, `warning`, and `danger` tokens against `{{bg}}` and `{{surface}}` so validation messages and subscription states exceed `4.5:1` WCAG AA in both light and dark modes.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}`
- **Mono Font (`--tf-font-mono`):** `{{monoFont}}`
- **Corner Radius (`--tf-radius`):** `{{radius}}`
- **Container Max Width:** `1160px`
- **Motion Curve:** `180ms cubic-bezier(0.22, 1, 0.36, 1)` (restrained, paper-calm transitions with zero bounce under `MOTION 1`)

## 4. Layout and Asymmetric Magazine Rhythm
- **Container & Proportions:** Max content width `1160px`, centered with `clamp(18px, 4vw, 44px)` horizontal margins and asymmetric column splits (such as `1.45fr / 0.85fr` lead spreads and `0.75fr / 1.45fr` dispatch bands).
- **Spacing Scale:** Apply an `8px` editorial spacing scale (`8px`, `16px`, `24px`, `32px`, `48px`, `64px`, `88px`). Separate major editorial bands with `1px solid {{border}}` horizontal rules and generous vertical whitespace rather than heavy card chrome.
- **Surface Hierarchy:** Keep `{{bg}}` as the continuous archival ground, reserve `{{surface}}` for the colophon inset plate, the slide-over article reader sheet, and subscription inputs, and separate entries with `1px solid {{border}}` hairlines.
- **Rhythm Alternation (`RHYTHM 3`):** Alternate an asymmetric lead feature spread with a full-width filterable hairline index ledger, a contrasting borderless two-column monograph showcase, and a quiet framed dispatch subscription band so every section has an unmistakable structural cadence.
- **Responsive Behavior:** Stack multi-column magazine spreads smoothly into single-column reading flow below `840px`, move masthead links into an accessible slide-over drawer via a `44px` trigger, and preserve zero horizontal overflow down to `390px`.

## 5. Component Contracts
- **Buttons (Action Hierarchy):**
  - *Primary:* Solid `{{accent}}` fill with `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` corners, minimum `44px` height, calm `180ms` hover refinement.
  - *Secondary:* Transparent or `{{surface}}` fill, `1px solid {{border}}` darkening to `{{ink}}` on hover, `{{ink}}` text, minimum `44px` height.
  - *Ghost / Text Action:* Borderless editorial link or button with `{{ink}}` label, subtle underline offset, and `{{accent}}` hover shift.
  - *Destructive:* Polarity-adaptive danger border and ink paired with explicit confirmation language.
- **Filterable Essay & Project Index:** Topic filter controls (`All`, `Essays`, `Case Studies`, `Notes`) use `role="tablist"` with `aria-selected` and `44px` minimum height. Index rows render mono issue/date stamps, display serif titles, concise synopses, topic tags, and accessible `<button>` triggers that open the Reader Drawer directly.
- **Full-Article Reader Drawer / Modal:** Uses `role="dialog"` and `aria-modal="true"` on a `{{surface}}` sheet (`max-width: 720px`) with subtle backdrop scrim, `Escape` and backdrop dismissal, active focus management, and deterministic focus return to the invoking trigger on close. Includes an accessible reading font-size switcher (`S` / `M` / `L` with `aria-pressed`) adjusting body prose measure and size live without layout shift.
- **Newsletter / Dispatch Form:** Renders a visible `<label>` linked via `for`/`id`, `{{surface}}` email input (`1px solid {{border}}`, `{{radius}}`, `44px+` height), real client-side email validation with `aria-invalid="true"`, `aria-describedby`, and polarity-adaptive danger text, plus a clear honest confirmation view upon submission.
- **Empty, Loading & Error States:** Empty topic filters display a plain editorial note with a button to view all entries; loading states use hairline skeleton rules in `{{border}}`; error states communicate the exact validation or retrieval issue with a direct recovery action.
- **Focus Rings & Reduced Motion:** Every interactive element renders a `2px solid` `:focus-visible` outline (`outline-offset: 2px`) in `{{accent}}` or `{{ink}}`. Under `@media (prefers-reduced-motion: reduce)`, disable drawer slide transitions and entrance fades while keeping instant state changes.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` against both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}`, all exceed WCAG AA (`>= 4.5:1`) in default and inverted polarities.
- Confirm topic filter controls (`All`, `Essays`, `Case Studies`, `Notes`) filter the index accurately and update visible entry counts via pointer and keyboard.
- Confirm selecting any index entry or lead feature opens the full-article Reader Drawer with working `S / M / L` font-size toggles, `Escape` and backdrop dismissal, and focus return to the invoking button.
- Confirm the newsletter form validates invalid and empty emails inline without fabricated subscriber counts or invented testimonials.
- Confirm every button, filter tab, link, and form control meets `44px x 44px` minimum mobile tap size with zero horizontal overflow at `390px`.
- Confirm zero em dashes appear in any copy or markdown, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`) and a single `<h1>` exist, and `@media (prefers-reduced-motion: reduce)` is supported.
