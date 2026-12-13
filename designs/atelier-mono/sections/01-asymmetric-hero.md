Build only the **FOLIO 01 Asymmetric Editorial Hero & Specimen Plate** section for {{brand}}.
- Use an asymmetric 12-column desktop spread: 7 columns left for the large serif `<h1>` (`{{displayFont}}` at `clamp(2.75rem, 6vw, 5.25rem)`), 2-sentence studio thesis, and primary `{{accent}}` CTA + secondary bordered action; 5 columns right for a framed `{{surface}}` **Live Type & Grid Specimen Plate**.
- Inside the Specimen Plate, include a working `12-Col Grid` toggle (`aria-pressed`) that overlays subtle 1px Swiss column guides, an optical-size switcher (`Display`, `Editorial`, `Caption`) updating the live type sample, and live token readouts (`--tf-bg`, `--tf-ink`, `--tf-accent`).
- Separate the hero bottom with a `1px solid {{border}}` hairline rule and a single mono metadata strip.
- Do not include capsule eyebrow pills, blurred orbs, or fake client logo strips.
