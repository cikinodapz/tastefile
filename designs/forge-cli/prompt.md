Build the {{brand}} developer tool landing page using the Forge CLI Industrial Precision design system (`Dial: ENERGY 2 / RHYTHM 3 / MOTION 1`).

### Aesthetic
- Matte iron canvas `{{bg}}`, machined panel surface `{{surface}}`, ink `{{ink}}`, muted `{{muted}}`, industrial signal accent `{{accent}}`, `{{radius}}` corners, and hardware craft details (machined hairline headers, spec revision stamp, safety-orange detent notches, tactile press feedback).
- Typography: `{{displayFont}}` headings, `{{bodyFont}}` body copy, `{{monoFont}}` CLI commands, flags, and config snippets.
- Strictly `MOTION 1`: crisp tactile hover/active state snaps only, zero floating loops.

### Sections (Varied `RHYTHM 3` Composition)
1. **Top Bar & Mobile Drawer:** Brand wordmark `{{brand}}`, revision stamp, anchor links (`Install`, `Composer`, `Pipeline`, `Spec`), mobile menu trigger (`44px` target opening a real drawer), and primary action (`Inspect Pipeline`).
2. **Asymmetric Hero + Real Install Switcher:** Clear explanation of deterministic task execution paired with a working `pnpm` / `npm` / `bun` / `brew` `role="tablist"` switcher and functional `Copy` button (`aria-live`). No fake macOS traffic-light dots.
3. **Full-Width Interactive Flag Composer:** Contrasting `{{surface}}` band with toggleable CLI options (`--concurrency 2|4|8`, `--fail-fast`, `--filter apps/web`, `--json`, `--no-cache`) assembling a live copyable `forge run build` command.
4. **Split Visual Task DAG & Pipeline Stage Inspector:** Interactive SVG dependency graph with a `Cold Cache` vs `Warm Cache` dry-run toggle updating node cache hit/miss states and structured CLI output deterministically (zero fabricated speed multipliers), alongside an ARIA `role="tablist"` for the 4 pipeline stages (`01 Graph`, `02 Fingerprint`, `03 Cache`, `04 Fan-Out`).
5. **Dense Asymmetric Technical Spec Table & Footer:** Narrow summary rail left, machined key-value specification table right (distribution, configuration, hashing, cache backend, exit diagnostics, license), followed by a clean `<footer>`.
