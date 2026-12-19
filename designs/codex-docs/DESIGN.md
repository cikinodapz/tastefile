# DESIGN.md: {{brand}} (Codex Docs Reference System)

## 1. Visual Thesis
Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

{{brand}} establishes a crisp, authoritative technical documentation and knowledge-base visual system grounded in an alabaster paper surface (`{{bg}}`), pure elevated reading and code containers (`{{surface}}`), deep charcoal primary ink (`{{ink}}`), calm slate muted ink (`{{muted}}`), and a disciplined mineral technical accent (`{{accent}}` paired with `{{accentInk}}` text). Readability comes first: clear `1px` architectural hairlines (`{{border}}`), a strict `68ch` prose line measure, unmistakable heading cadence, and zero decorative noise.

### Typography Roles
- **Display (`{{displayFont}}`):** Authoritative Neo-Grotesque technical sans with tight heading tracking (`-0.025em`) for page titles, section anchors, and architectural sidebar headings.
- **Body (`{{bodyFont}}`):** High-clarity technical prose optimized for long-form guides, API parameter descriptions, and callout notes at `1.65` line height inside a `68ch` measure.
- **Mono (`{{monoFont}}`):** Precision code font (`font-variant-numeric: tabular-nums`) reserved for code blocks, HTTP verbs, endpoint paths, CLI flags, parameter types, and version numbers.

## 2. Anti-Patterns
- Never let technical prose span full desktop viewport width; enforce a comfortable `68ch` reading measure in the center documentation column.
- Never use glowing gradients, marketing hero banners, or floating blur cards inside documentation pages.
- Never ship code blocks without a language indicator, horizontal scroll containment, and a working copy-to-clipboard action.
- Never trap documentation navigation on mobile; provide an accessible slide-over sidebar drawer with a `44px` menu trigger, `Escape` dismissal, and focus return.
- Never hide critical API parameter requirements, deprecation warnings, or return schemas inside collapsed accordions by default unless clearly labeled as optional detail.
- Never use em dashes in prose, callouts, parameter descriptions, or UI labels; use commas, periods, or colons.

## 3. Design Tokens
- **Paper Canvas (`--tf-bg`):** `{{bg}}`
- **Reading & Code Surface (`--tf-surface`):** `{{surface}}`
- **Primary Ink (`--tf-ink`):** `{{ink}}`
- **Muted Ink (`--tf-muted`):** `{{muted}}`
- **Technical Accent (`--tf-accent`):** `{{accent}}` (text on accent: `{{accentInk}}`, minimum `4.5:1` WCAG AA)
- **Architectural Hairline (`--tf-border`):** `{{border}}`
- **Semantic Status:** Derive polarity-adaptive `info`, `success`, `warning`, and `danger` callout and HTTP method tones against `{{bg}}` and `{{surface}}` so every callout border, badge, and text pair exceeds `4.5:1` WCAG AA in both light and dark modes.
- **Display Font (`--tf-font-display`):** `{{displayFont}}`
- **Body Font (`--tf-font-body`):** `{{bodyFont}}`
- **Mono Font (`--tf-font-mono`):** `{{monoFont}}`
- **Corner Radius (`--tf-radius`):** `{{radius}}`
- **Container Max Width:** `1380px`
- **Motion Curve:** `160ms cubic-bezier(0.2, 0.8, 0.2, 1)` (quiet, immediate transitions under `MOTION 1`)

## 4. Layout and 3-Column Documentation Grid
- **Desktop 3-Column Architecture (`>= 1120px`):** `256px` sticky left documentation tree (`{{bg}}` with `1px solid {{border}}` right divider) | `minmax(0, 1fr)` center reading canvas hosting a `68ch` article column (`{{surface}}` or clean paper flow) | `216px` sticky right "On this page" table-of-contents rail (`1px solid {{border}}` left indicator). Bound the overall shell to `1380px` max width.
- **Top Documentation Bar (`56px`):** Sticky header with brand wordmark, version badge, live filter/search input (`/` shortcut hint), and a `44px` mobile navigation drawer trigger below `960px`.
- **Spacing Scale:** Apply a structured `4px`/`8px` typographic rhythm (`8px` list gaps, `16px` paragraph spacing, `24px` code/callout block margins, `36px`-`44px` major `<h2>` section dividers with `1px solid {{border}}` top rules).
- **Rhythm (`RHYTHM 2`):** Alternate crisp prose paragraphs, tabbed code specimens, structured API parameter definitions, and scannable callout/accordion blocks so reference pages remain calm and fast to parse.
- **Responsive Breakpoints:** Below `1120px`, hide the right "On this page" rail (or fold into an inline jump bar). Below `960px`, collapse the left sidebar into a slide-over `role="dialog"` drawer with backdrop scrim, `Escape` dismissal, and focus return. Guarantee zero horizontal page overflow at `390px`.

## 5. Component Contracts
- **Buttons & Tab Controls (Action Hierarchy):**
  - *Primary:* Solid `{{accent}}` fill, `{{accentInk}}` text (`>= 4.5:1`), `{{radius}}` corners, minimum `44px` mobile tap target.
  - *Secondary:* `{{surface}}` fill, `1px solid {{border}}`, `{{ink}}` text, subtle tonal hover fill; used for copy-code buttons and parameter toggles.
  - *Ghost:* Transparent navigation links and TOC anchors with `{{muted}}` text shifting to `{{ink}}` on hover and `{{accent}}` with a `2px` left rule when active.
  - *Destructive:* Polarity-adaptive danger ink/border for reset or clear actions, paired with explicit text.
- **Search & Filter Inputs:** Provide a visible or explicitly `aria-label`-bound search input on `{{surface}}` with `1px solid {{border}}`, `{{radius}}` corners, `/` keyboard shortcut focus, clear button, and live-filtered results with an informative empty state when zero pages match.
- **Tabbed Code Blocks:** Render `{{surface}}` code panels framed by `1px solid {{border}}` and `{{radius}}` corners. Header bar holds `role="tablist"` language tabs (`TypeScript`, `cURL`, `CLI`, or stack equivalents) on the left and a real `Copy` button (`navigator.clipboard.writeText` with `document.execCommand("copy")` fallback) on the right. Code body uses `{{monoFont}}` inside an `overflow-x: auto` container.
- **API Parameter Tables & Interactive Try-It Toggles:** Render parameters with `{{monoFont}}` property names, type pills, required/optional indicators, descriptions, and optional interactive parameter toggles that update the live request preview cleanly without layout shift.
- **Callouts & Expandable Accordions:** Semantic callouts use a `3px` left accent/status border, subtle polarity-adaptive tint, explicit title, and concise body copy. Expandable note/schema accordions use native `<button>` triggers with `aria-expanded` and smooth visibility transitions.
- **Modals & Mobile Drawers:** Mobile navigation drawers use `role="dialog"`, `aria-modal="true"`, backdrop click and `Escape` close, focus trapping, and deterministic focus return.
- **Empty, Loading & Error States:** Empty search states display the unmatched query and a one-click `Clear search` button; loading states use quiet `{{border}}`-tinted text skeletons; error notices identify the failed request or missing doc route with a direct recovery link.
- **Focus Rings & Reduced Motion:** Every link, tab, toggle, and input displays a clear `2px` `:focus-visible` outline (`outline-offset: 2px`) in `{{accent}}`. Respect `@media (prefers-reduced-motion: reduce)` by disabling drawer and accordion animations.

## 6. Agent Verification Checklist
- Confirm `{{ink}}`, `{{muted}}`, and `{{accent}}` against both `{{bg}}` and `{{surface}}`, plus `{{accentInk}}` on `{{accent}}` and all callout/method badges, meet WCAG AA (`>= 4.5:1`) in both light and dark polarities.
- Confirm article body prose respects `max-width: 68ch` and long code lines scroll horizontally inside the code container rather than overflowing the viewport at `390px`.
- Confirm full keyboard operability: `/` focuses doc search, `Tab` moves logically across sidebar, tabs, accordions, and copy buttons, and `Escape` closes the mobile nav drawer with focus return.
- Confirm copy-code controls implement `navigator.clipboard.writeText` with a `document.execCommand("copy")` fallback and live confirmation.
- Confirm every mobile interactive control meets `44px x 44px` minimum tap target sizing.
- Confirm zero em dashes exist anywhere in documentation prose, UI labels, or comments.
- Confirm semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<article>`), a single `<h1>`, strict token compliance, and `@media (prefers-reduced-motion: reduce)` support.
