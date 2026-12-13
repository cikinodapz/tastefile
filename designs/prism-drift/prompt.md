Build the {{brand}} interactive hero and procedural canvas background using the Prism Drift design system.

### Direction
- Dial: ENERGY 3 / RHYTHM 2 / MOTION 3
- Fonts: `{{displayFont}}` (`Syne`) for kinetic display typography, `{{bodyFont}}` (`Manrope`) for body copy, `{{monoFont}}` (`Space Mono`) for instrument coordinates and token specs.
- High-contrast accent pairing: `{{accent}}` paired with `{{accentInk}}` (`>= 4.5:1` WCAG AA in both dark and inverted light themes).

### Visual Concept & Sections
1. **Top Navigation Bar:** Brand wordmark `{{brand}}`, anchor link to Field Presets (`#presets`), and prominent `Pause Motion` / `Resume Motion` toggle (`aria-pressed`, `44px` tap target) with a truthful running/paused indicator (zero pulsing animation when paused).
2. **Full-Viewport Multi-Layered Canvas Hero:** Zero-dependency 2D Canvas rendering depth-weighted translucent filled contour ribbons and interference harmonics tinted strictly by `{{accent}}`, `{{ink}}`, and `{{bg}}`, with velocity-damped cursor gravity distortion and an adaptive radial + linear protective scrim.
3. **Expandable Technical Spec Drawer:** Triggered by `Inspect Canvas Spec`, showing live CSS token readouts, canvas mode/density telemetry, and a working `Copy Token Spec` button (closable via Escape).
4. **Bottom Shader Instrument Bar:** `44px` controls for Field Mode (`Topographic` / `Interference` / `Meridian`), Density (`Sparse` / `Balanced` / `Dense`), `Send Impulse`, and live pointer coordinate readout.
5. **Below-the-Fold Field Presets & Token Reactivity Strip:** Contrasting solid-surface section fulfilling `RHYTHM 2` with 3 interactive presets (`Calm Horizon`, `Signal Surge`, `Editorial Meridian`) and a live token-to-shader mapping table, followed by a semantic `<footer>`.

### Rules
- Zero external libraries, zero em dashes, zero decorative emojis, `prefers-reduced-motion: reduce` static frame fallback, and full `TASTEFILE_REMIX` + `TASTEFILE_REPLAY` support.
