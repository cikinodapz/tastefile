Build only the **Multi-Layered Topographic & Interference Canvas Field** for {{brand}}.
- Pure HTML5 `<canvas>` with zero npm dependencies, DPI-scaled (`Math.min(devicePixelRatio, 2)`), supporting three modes: `Topographic` (translucent depth-weighted filled ridge ribbons), `Interference` (dual-source harmonic contour bands), and `Meridian` (longitudinal lightfield sweeps).
- Tint all layers strictly from `--tf-accent`, `--tf-ink`, and `--tf-bg`, adapting ribbon opacity cleanly for both dark and light polarities.
- Apply velocity-damped cursor gravity distortion and a radial impulse wave triggered programmatically.
- Expose a prominent `Pause Motion` toggle (`aria-pressed`) with a truthful non-pulsing state indicator, and render a single static architectural frame when `prefers-reduced-motion: reduce` is active.
